"""Thao tác chung cho các bảng ánh xạ một-một với dataclass."""
from __future__ import annotations

from dataclasses import asdict

from ..infrastructure.database import Database


class Repository:
    table: str
    model: type

    def __init__(self, database: Database) -> None:
        self.db = database

    def _map(self, row):
        return self.model(**dict(row)) if row else None

    def get(self, record_id: int):
        return self._map(self.db.fetch_one(f"SELECT * FROM {self.table} WHERE id = ?", (record_id,)))

    def list_all(self) -> list:
        return [self._map(row) for row in self.db.fetch_all(f"SELECT * FROM {self.table} ORDER BY id")]

    def add(self, entity):
        values = asdict(entity)
        if values["id"] is None:
            del values["id"]
        columns = ", ".join(values)
        marks = ", ".join("?" for _ in values)
        entity.id = self.db.execute(
            f"INSERT INTO {self.table} ({columns}) VALUES ({marks})", tuple(values.values())
        )
        return entity

    def update(self, entity) -> None:
        values = asdict(entity)
        record_id = values.pop("id")
        assignments = ", ".join(f"{column} = ?" for column in values)
        self.db.execute(
            f"UPDATE {self.table} SET {assignments} WHERE id = ?", (*values.values(), record_id)
        )

    def delete(self, record_id: int) -> None:
        self.db.execute(f"DELETE FROM {self.table} WHERE id = ?", (record_id,))
