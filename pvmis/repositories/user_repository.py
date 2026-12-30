from __future__ import annotations

from ..domain.models import User
from .base import Repository


class UserRepository(Repository):
    table = "users"
    model = User

    def find_by_email(self, email: str) -> User | None:
        return self._map(self.db.fetch_one("SELECT * FROM users WHERE email = ?", (email,)))

    def find_by_phone(self, phone: str) -> User | None:
        return self._map(self.db.fetch_one("SELECT * FROM users WHERE phone = ?", (phone,)))

    def count_active_admins(self) -> int:
        return self.db.fetch_one(
            "SELECT COUNT(*) FROM users WHERE role = 'admin' AND status = 'active'"
        )[0]

    def count(self) -> int:
        return self.db.fetch_one("SELECT COUNT(*) FROM users")[0]
