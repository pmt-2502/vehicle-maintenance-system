from __future__ import annotations

from ..domain.models import HistoryRecord, Schedule
from .base import Repository


class _OwnedByVehicle(Repository):
    order: str

    def list_by_user(self, user_id: int) -> list:
        rows = self.db.fetch_all(
            f"""SELECT t.* FROM {self.table} t JOIN vehicles v ON v.id = t.vehicle_id
                 WHERE v.user_id = ? ORDER BY {self.order}""",
            (user_id,),
        )
        return [self._map(row) for row in rows]

    def get_owned(self, record_id: int, user_id: int):
        return self._map(self.db.fetch_one(
            f"""SELECT t.* FROM {self.table} t JOIN vehicles v ON v.id = t.vehicle_id
                 WHERE t.id = ? AND v.user_id = ?""",
            (record_id, user_id),
        ))


class ScheduleRepository(_OwnedByVehicle):
    table = "schedules"
    model = Schedule
    order = "t.id"


class HistoryRepository(_OwnedByVehicle):
    table = "history"
    model = HistoryRecord
    order = "t.date DESC, t.id DESC"
