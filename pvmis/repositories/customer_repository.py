"""Truy vấn tổng hợp cho màn hình quản trị khách hàng."""
from __future__ import annotations

from ..domain.validators import fold
from ..infrastructure.database import Database

CUSTOMER_VIEW = """
    SELECT u.id, u.name, u.email, u.phone, u.address, u.note, u.status, u.avatar, u.created_at,
           (SELECT COUNT(*) FROM vehicles v WHERE v.user_id = u.id) AS vehicle_count,
           (SELECT COUNT(*) FROM schedules s JOIN vehicles v ON v.id = s.vehicle_id
             WHERE v.user_id = u.id AND s.status = 'pending') AS pending_count,
           (SELECT COALESCE(SUM(h.cost), 0) FROM history h JOIN vehicles v ON v.id = h.vehicle_id
             WHERE v.user_id = u.id) AS total_spent,
           (SELECT MAX(h.date) FROM history h JOIN vehicles v ON v.id = h.vehicle_id
             WHERE v.user_id = u.id) AS last_service
      FROM users u
     WHERE u.role = 'owner'
"""

SORTS = {
    "newest": "u.id DESC",
    "name": "fold(u.name), u.id",
    "spent": "total_spent DESC, u.id",
    "vehicles": "vehicle_count DESC, u.id",
    "last_service": "last_service IS NULL, last_service DESC, u.id",
}


def _like(value: str) -> str:
    escaped = value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    return f"%{escaped}%"


class CustomerRepository:
    def __init__(self, database: Database) -> None:
        self.db = database

    def search(self, *, query: str, status: str, phone: str, sort: str,
               limit: int | None, offset: int) -> tuple[list[dict], int]:
        where, params = "", []
        if query:
            term = _like(fold(query))
            where += r""" AND (fold(u.name) LIKE ? ESCAPE '\' OR fold(u.email) LIKE ? ESCAPE '\'
                OR fold(u.address) LIKE ? ESCAPE '\'
                OR EXISTS (SELECT 1 FROM vehicles v WHERE v.user_id = u.id
                           AND (fold(v.plate) LIKE ? ESCAPE '\' OR fold(v.name) LIKE ? ESCAPE '\'))"""
            params += [term] * 5
            digits = "".join(char for char in query if char.isdigit())
            if len(digits) >= 3:
                if digits.startswith("84"):
                    digits = "0" + digits[2:]
                where += " OR u.phone LIKE ?"
                params.append(f"%{digits}%")
            where += ")"
        if status:
            where += " AND u.status = ?"
            params.append(status)
        if phone == "missing":
            where += " AND u.phone IS NULL"
        elif phone == "present":
            where += " AND u.phone IS NOT NULL"

        total = self.db.fetch_one(
            f"SELECT COUNT(*) FROM users u WHERE u.role = 'owner' {where}", params
        )[0]
        sql = f"{CUSTOMER_VIEW} {where} ORDER BY {SORTS[sort]}"
        if limit is not None:
            sql += " LIMIT ? OFFSET ?"
            params += [limit, offset]
        return [dict(row) for row in self.db.fetch_all(sql, params)], total

    def get(self, customer_id: int) -> dict | None:
        row = self.db.fetch_one(f"{CUSTOMER_VIEW} AND u.id = ?", (customer_id,))
        return dict(row) if row else None

    def summary(self) -> dict:
        return dict(self.db.fetch_one("""
            SELECT COUNT(*) AS total,
                   COALESCE(SUM(status = 'active'), 0) AS active,
                   COALESCE(SUM(status = 'locked'), 0) AS locked,
                   COALESCE(SUM(phone IS NULL), 0) AS missing_phone
              FROM users WHERE role = 'owner'
        """))
