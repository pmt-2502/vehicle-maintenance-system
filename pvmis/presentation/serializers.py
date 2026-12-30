"""Đổi thực thể thành JSON cho giao diện. Không bao giờ trả về thông tin mật khẩu."""
from __future__ import annotations

from flask import url_for

from ..domain.models import HistoryRecord, Schedule, ServiceItem, User, Vehicle


def user(item: User) -> dict:
    return {"id": item.id, "name": item.name, "email": item.email, "phone": item.phone,
            "address": item.address, "role": item.role, "status": item.status,
            "avatar": item.avatar, "createdAt": item.created_at}


def vehicle(item: Vehicle) -> dict:
    image = item.image_url
    if item.image_file:
        image = url_for("pages.vehicle_image", name=item.image_file)
    return {"id": item.id, "userId": item.user_id, "name": item.name, "plate": item.plate,
            "type": item.type, "odo": item.odo, "year": item.year, "color": item.color,
            "image": image}


def schedule(item: Schedule) -> dict:
    return {"id": item.id, "vehicleId": item.vehicle_id, "serviceName": item.service_name,
            "date": item.date, "cost": item.cost, "location": item.location,
            "notes": item.notes, "status": item.status}


def history(item: HistoryRecord) -> dict:
    return {"id": item.id, "vehicleId": item.vehicle_id, "serviceName": item.service_name,
            "date": item.date, "cost": item.cost, "provider": item.provider,
            "notes": item.notes, "odo": item.odo}


def service(item: ServiceItem) -> dict:
    return {"id": item.id, "name": item.name, "category": item.category,
            "basePrice": item.base_price, "intervalKm": item.interval_km}


def customer(item: dict) -> dict:
    return {"id": item["id"], "name": item["name"], "email": item["email"], "phone": item["phone"],
            "address": item["address"], "note": item["note"], "status": item["status"],
            "avatar": item["avatar"], "createdAt": item["created_at"],
            "vehicleCount": item["vehicle_count"], "pendingCount": item["pending_count"],
            "totalSpent": item["total_spent"], "lastService": item["last_service"]}
