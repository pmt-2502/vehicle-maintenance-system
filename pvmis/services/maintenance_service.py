"""Lịch bảo dưỡng, hoàn tất lịch và lịch sử bảo dưỡng."""
from __future__ import annotations

from ..domain import validators as v
from ..domain.errors import Conflict, NotFound, PermissionDenied
from ..domain.models import SCHEDULE_COMPLETED, HistoryRecord, Schedule, User, Vehicle


class MaintenanceService:
    def __init__(self, database, vehicles, schedules, history) -> None:
        self.db = database
        self.vehicles = vehicles
        self.schedules = schedules
        self.history = history

    def list_schedules(self, user: User) -> list[Schedule]:
        return self.schedules.list_by_user(user.id)

    def list_history(self, user: User) -> list[HistoryRecord]:
        return self.history.list_by_user(user.id)

    def create_schedule(self, user: User, data: dict) -> Schedule:
        fields = self._schedule_fields(data)
        with self.db.transaction():
            self._vehicle(user, fields["vehicle_id"])
            return self.schedules.add(Schedule(id=None, **fields))

    def update_schedule(self, user: User, schedule_id: int, data: dict) -> Schedule:
        fields = self._schedule_fields(data)
        with self.db.transaction():
            schedule = self._pending_schedule(user, schedule_id)
            self._vehicle(user, fields["vehicle_id"])
            for name, value in fields.items():
                setattr(schedule, name, value)
            self.schedules.update(schedule)
            return schedule

    def delete_schedule(self, user: User, schedule_id: int) -> None:
        with self.db.transaction():
            self._schedule(user, schedule_id)
            self.schedules.delete(schedule_id)

    def complete_schedule(self, user: User, schedule_id: int, data: dict) -> HistoryRecord:
        """Đóng lịch, cập nhật ODO và ghi lịch sử trong cùng một giao dịch."""
        cost = v.integer(data.get("cost"), "chi phí", default=0)
        done_on = v.iso_date(data.get("date"), "ngày hoàn thành")
        provider = v.text(data.get("provider"), "đơn vị thực hiện")
        notes = v.text(data.get("notes"), "ghi chú", max_length=500)
        odo = self._optional_odo(data)
        with self.db.transaction():
            schedule = self._pending_schedule(user, schedule_id)
            if odo is not None:
                vehicle = self._vehicle(user, schedule.vehicle_id)
                if odo < vehicle.odo:
                    raise Conflict("ODO không được nhỏ hơn chỉ số hiện tại.")
                vehicle.odo = odo
                self.vehicles.update(vehicle)
            schedule.status = SCHEDULE_COMPLETED
            self.schedules.update(schedule)
            return self.history.add(HistoryRecord(
                id=None, vehicle_id=schedule.vehicle_id, service_name=schedule.service_name,
                date=done_on, cost=cost, provider=provider, notes=notes, odo=odo,
            ))

    def create_history(self, user: User, data: dict) -> HistoryRecord:
        record = HistoryRecord(
            id=None,
            vehicle_id=v.integer(data.get("vehicleId"), "phương tiện"),
            service_name=v.text(data.get("serviceName"), "hạng mục", required=True),
            date=v.iso_date(data.get("date"), "ngày thực hiện"),
            cost=v.integer(data.get("cost"), "chi phí", default=0),
            provider=v.text(data.get("provider"), "đơn vị thực hiện"),
            notes=v.text(data.get("notes"), "ghi chú", max_length=500),
            odo=self._optional_odo(data),
        )
        with self.db.transaction():
            self._vehicle(user, record.vehicle_id)
            return self.history.add(record)

    # ----- Quy tắc nội bộ -----
    @staticmethod
    def _optional_odo(data: dict) -> int | None:
        return None if data.get("odo") in (None, "") else v.integer(data["odo"], "ODO")

    @staticmethod
    def _schedule_fields(data: dict) -> dict:
        return {
            "vehicle_id": v.integer(data.get("vehicleId"), "phương tiện"),
            "service_name": v.text(data.get("serviceName"), "hạng mục", required=True),
            "date": v.iso_date(data.get("date"), "ngày dự kiến"),
            "cost": v.integer(data.get("cost"), "chi phí", default=0),
            "location": v.text(data.get("location"), "địa điểm"),
            "notes": v.text(data.get("notes"), "ghi chú", max_length=500),
        }

    def _vehicle(self, user: User, vehicle_id: int) -> Vehicle:
        if user.is_admin:
            raise PermissionDenied("Chức năng này dành cho chủ phương tiện.")
        vehicle = self.vehicles.get_owned(vehicle_id, user.id)
        if vehicle is None:
            raise NotFound("Không tìm thấy phương tiện.")
        return vehicle

    def _schedule(self, user: User, schedule_id: int) -> Schedule:
        if user.is_admin:
            raise PermissionDenied("Chức năng này dành cho chủ phương tiện.")
        schedule = self.schedules.get_owned(schedule_id, user.id)
        if schedule is None:
            raise NotFound("Không tìm thấy lịch bảo dưỡng.")
        return schedule

    def _pending_schedule(self, user: User, schedule_id: int) -> Schedule:
        schedule = self._schedule(user, schedule_id)
        if schedule.status == SCHEDULE_COMPLETED:
            raise Conflict("Lịch này đã được hoàn tất trước đó.")
        return schedule
