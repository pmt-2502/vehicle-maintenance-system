"""Cấu hình ứng dụng, đọc từ biến môi trường khi có."""
from __future__ import annotations

import os
import secrets
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Config:
    instance_dir: Path
    secure_cookie: bool = False
    max_image_bytes: int = 5 * 1024 * 1024
    password_iterations: int = 600_000
    secret_key: str | None = None

    @property
    def database_path(self) -> Path:
        return self.instance_dir / "pvmis.db"

    @property
    def upload_dir(self) -> Path:
        return self.instance_dir / "uploads" / "vehicles"

    @property
    def backup_dir(self) -> Path:
        return self.instance_dir / "backups"

    @classmethod
    def from_env(cls) -> "Config":
        root = Path(__file__).resolve().parent.parent
        return cls(
            instance_dir=Path(os.environ.get("PVMIS_INSTANCE_DIR", root / "instance")),
            secure_cookie=os.environ.get("PVMIS_SECURE_COOKIE") == "1",
            secret_key=os.environ.get("PVMIS_SECRET_KEY"),
        )

    def load_secret_key(self) -> str:
        """Khóa ký phiên đăng nhập; tự sinh một lần và lưu trong instance/."""
        if self.secret_key:
            return self.secret_key
        self.instance_dir.mkdir(parents=True, exist_ok=True)
        path = self.instance_dir / "secret_key"
        try:
            with open(path, "x", encoding="ascii") as file:
                file.write(secrets.token_hex(32))
        except FileExistsError:
            pass
        return path.read_text(encoding="ascii").strip()
