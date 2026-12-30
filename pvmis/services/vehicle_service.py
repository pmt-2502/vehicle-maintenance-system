"""Quản lý phương tiện và ảnh của phương tiện."""
from __future__ import annotations

from ..domain import validators as v
from ..domain.errors import Conflict, NotFound, PermissionDenied
from ..domain.models import User, Vehicle

DEFAULT_YEAR = 2023


class VehicleService:
    def __init__(self, database, vehicles, storage) -> None:
        self.db = database
        self.vehicles = vehicles
        self.storage = storage

    def list_for(self, user: User) -> list[Vehicle]:
        return self.vehicles.list_by_user(user.id)

    def create(self, user: User, data: dict, image: bytes | None) -> Vehicle:
        _require_owner(user)
        vehicle = Vehicle(id=None, user_id=user.id, **self._fields(data, DEFAULT_YEAR))
        vehicle.image_file = self.storage.save(image) if image is not None else None
        try:
            return self.vehicles.add(vehicle)
        except Exception:
            self.storage.delete(vehicle.image_file)
            raise

    def update(self, user: User, vehicle_id: int, data: dict, image: bytes | None,
               remove_image: bool) -> Vehicle:
        _require_owner(user)
        new_file = None
        try:
            with self.db.transaction():
                vehicle = self._owned(user, vehicle_id)
                fields = self._fields(data, vehicle.year or DEFAULT_YEAR)
                self._ensure_odo_not_lower(vehicle, fields["odo"])
                old_file = vehicle.image_file
                for name, value in fields.items():
                    setattr(vehicle, name, value)
                if image is not None:
                    new_file = self.storage.save(image)
                if image is not None or remove_image:
                    vehicle.image_file, vehicle.image_url = new_file, None
                self.vehicles.update(vehicle)
        except Exception:
            self.storage.delete(new_file)
            raise
        if old_file != vehicle.image_file:
            self.storage.delete(old_file)
        return vehicle

    def update_odo(self, user: User, vehicle_id: int, odo) -> Vehicle:
        _require_owner(user)
        with self.db.transaction():
            vehicle = self._owned(user, vehicle_id)
            value = v.integer(odo, "ODO")
            self._ensure_odo_not_lower(vehicle, value)
            vehicle.odo = value
            self.vehicles.update(vehicle)
            return vehicle

    def delete(self, user: User, vehicle_id: int) -> None:
        _require_owner(user)
        vehicle = self._owned(user, vehicle_id)
        self.vehicles.delete(vehicle_id)
        self.storage.delete(vehicle.image_file)

    def authorize_image(self, user: User, image_file: str) -> None:
        """Ảnh xe chỉ chủ xe và admin được xem."""
        vehicle = self.vehicles.find_by_image(image_file)
        if vehicle is None or not (user.is_admin or vehicle.user_id == user.id):
            raise NotFound("Không tìm thấy ảnh.")

    # ----- Quy tắc nội bộ -----
    def _owned(self, user: User, vehicle_id: int) -> Vehicle:
        vehicle = self.vehicles.get_owned(vehicle_id, user.id)
        if vehicle is None:
            raise NotFound("Không tìm thấy phương tiện.")
        return vehicle

    @staticmethod
    def _ensure_odo_not_lower(vehicle: Vehicle, odo: int) -> None:
        if odo < vehicle.odo:
            raise Conflict("ODO mới không thể thấp hơn chỉ số hiện tại.")

    @staticmethod
    def _fields(data: dict, default_year: int) -> dict:
        return {
            "name": v.text(data.get("name"), "tên xe", required=True, max_length=80),
            "plate": v.text(data.get("plate"), "biển kiểm soát", required=True, max_length=30),
            "type": v.text(data.get("type"), "loại phương tiện", required=True, max_length=40),
            "odo": v.integer(data.get("odo"), "ODO", default=0),
            "year": v.integer(data.get("year"), "năm sản xuất", minimum=1900, maximum=2100,
                              default=default_year),
        }


def _require_owner(user: User) -> None:
    if user.is_admin:
        raise PermissionDenied("Chức năng này dành cho chủ phương tiện.")
