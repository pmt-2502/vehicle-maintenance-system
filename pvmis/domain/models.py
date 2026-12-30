"""Thực thể nghiệp vụ."""
from __future__ import annotations

from dataclasses import dataclass

ROLE_OWNER = "owner"
ROLE_ADMIN = "admin"
STATUS_ACTIVE = "active"
STATUS_LOCKED = "locked"
SCHEDULE_PENDING = "pending"
SCHEDULE_COMPLETED = "completed"


@dataclass
class User:
    id: int | None
    name: str
    email: str
    role: str
    phone: str | None = None
    address: str = ""
    note: str = ""  # ghi chú nội bộ, chỉ admin xem được
    status: str = STATUS_ACTIVE
    avatar: str = ""
    pass_hash: str = ""
    pass_salt: str = ""
    pass_iterations: int = 0
    created_at: str | None = None

    @property
    def is_admin(self) -> bool:
        return self.role == ROLE_ADMIN

    @property
    def is_locked(self) -> bool:
        return self.status == STATUS_LOCKED


@dataclass
class Vehicle:
    id: int | None
    user_id: int
    name: str
    plate: str
    type: str
    odo: int = 0
    year: int | None = None
    color: str = ""
    image_file: str | None = None  # tên file đã tải lên
    image_url: str | None = None   # URL của dữ liệu cũ, không tạo mới nữa


@dataclass
class Schedule:
    id: int | None
    vehicle_id: int
    service_name: str
    date: str
    cost: int = 0
    location: str = ""
    notes: str = ""
    status: str = SCHEDULE_PENDING


@dataclass
class HistoryRecord:
    id: int | None
    vehicle_id: int
    service_name: str
    date: str
    cost: int = 0
    provider: str = ""
    notes: str = ""
    odo: int | None = None


@dataclass
class ServiceItem:
    id: int | None
    name: str
    category: str
    base_price: int = 0
    interval_km: int = 5000
