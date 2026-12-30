"""Kết nối SQLite, giao dịch và khởi tạo cấu trúc bảng."""
from __future__ import annotations

import sqlite3
from contextlib import contextmanager
from contextvars import ContextVar
from datetime import datetime
from pathlib import Path

from ..domain.validators import fold
from .legacy_migration import has_legacy_data, migrate_legacy_records
from .password_hasher import PasswordHasher

SCHEMA_VERSION = 1


class Database:
    def __init__(self, path: Path, backup_dir: Path, hasher: PasswordHasher) -> None:
        self.path = path
        self.backup_dir = backup_dir
        self._hasher = hasher
        self._current: ContextVar[sqlite3.Connection | None] = ContextVar(
            f"pvmis_connection_{id(self)}", default=None
        )

    def _connect(self) -> sqlite3.Connection:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        # isolation_level=None: giao dịch do transaction() điều khiển rõ ràng.
        connection = sqlite3.connect(self.path, timeout=15, isolation_level=None)
        connection.row_factory = sqlite3.Row
        connection.execute("PRAGMA foreign_keys = ON")
        connection.create_function("fold", 1, fold, deterministic=True)
        return connection

    @contextmanager
    def connection(self):
        """Dùng lại kết nối của giao dịch đang mở, nếu không thì mở kết nối ngắn hạn."""
        current = self._current.get()
        if current is not None:
            yield current
            return
        connection = self._connect()
        try:
            yield connection
        finally:
            connection.close()

    @contextmanager
    def transaction(self):
        """Mọi thao tác bên trong cùng thành công hoặc cùng bị hủy."""
        if self._current.get() is not None:
            yield
            return
        connection = self._connect()
        token = self._current.set(connection)
        try:
            connection.execute("BEGIN IMMEDIATE")
            yield
            connection.execute("COMMIT")
        except BaseException:
            if connection.in_transaction:
                connection.execute("ROLLBACK")
            raise
        finally:
            self._current.reset(token)
            connection.close()

    # ----- Tiện ích cho repository -----
    def fetch_all(self, sql: str, params=()) -> list[sqlite3.Row]:
        with self.connection() as connection:
            return connection.execute(sql, params).fetchall()

    def fetch_one(self, sql: str, params=()) -> sqlite3.Row | None:
        with self.connection() as connection:
            return connection.execute(sql, params).fetchone()

    def execute(self, sql: str, params=()) -> int:
        """Chạy lệnh ghi, trả về id vừa thêm."""
        with self.connection() as connection:
            return connection.execute(sql, params).lastrowid

    # ----- Khởi tạo -----
    def initialize(self) -> None:
        with self.connection() as connection:
            if connection.execute("PRAGMA user_version").fetchone()[0] >= SCHEMA_VERSION:
                return
            if has_legacy_data(connection):
                self._backup(connection)

        schema = (Path(__file__).parent / "schema.sql").read_text(encoding="utf-8")
        with self.transaction():
            with self.connection() as connection:
                # Kiểm tra lại sau khi giữ khóa: tiến trình khác có thể đã làm xong.
                if connection.execute("PRAGMA user_version").fetchone()[0] >= SCHEMA_VERSION:
                    return
                for statement in schema.split(";"):
                    if statement.strip():
                        connection.execute(statement)
                if has_legacy_data(connection):
                    migrate_legacy_records(connection, self._hasher)
                connection.execute(f"PRAGMA user_version = {SCHEMA_VERSION}")

    def _backup(self, connection: sqlite3.Connection) -> None:
        self.backup_dir.mkdir(parents=True, exist_ok=True)
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
        target = sqlite3.connect(self.backup_dir / f"pvmis-truoc-nang-cap-{stamp}.db")
        try:
            connection.backup(target)
        finally:
            target.close()
