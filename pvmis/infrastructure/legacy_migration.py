"""Chuyển dữ liệu JSON của phiên bản cũ (bảng app_records) sang các bảng quan hệ.

Bảng app_records được giữ nguyên để có thể đối chiếu.
"""
from __future__ import annotations

import json
import logging
import sqlite3

from ..domain.errors import ValidationError
from ..domain.validators import phone as normalize_phone
from .password_hasher import PasswordHasher

logger = logging.getLogger(__name__)


def has_legacy_data(connection: sqlite3.Connection) -> bool:
    exists = connection.execute(
        "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'app_records'"
    ).fetchone()
    return bool(exists and connection.execute("SELECT 1 FROM app_records LIMIT 1").fetchone())


def _number(value, default=0):
    try:
        return max(0, int(float(value)))
    except (TypeError, ValueError, OverflowError):
        return default


def _records(connection, collection):
    rows = connection.execute(
        "SELECT data_json FROM app_records WHERE collection = ? ORDER BY rowid", (collection,)
    )
    return [json.loads(row[0]) for row in rows]


def migrate_legacy_records(connection: sqlite3.Connection, hasher: PasswordHasher) -> None:
    def insert(table: str, values: dict) -> bool:
        columns = ", ".join(values)
        marks = ", ".join("?" for _ in values)
        try:
            connection.execute(
                f"INSERT INTO {table} ({columns}) VALUES ({marks})", tuple(values.values())
            )
            return True
        except sqlite3.IntegrityError as error:
            # Bản ghi mồ côi hoặc trùng: bỏ qua, vẫn còn trong app_records.
            logger.warning("Bỏ qua bản ghi %s #%s: %s", table, values.get("id"), error)
            return False

    for item in _records(connection, "users"):
        if item.get("passHash") and item.get("passSalt"):
            secret = (item["passHash"], item["passSalt"], _number(item.get("passIterations"), 600_000))
        else:
            secret = hasher.hash(str(item.get("pass") or ""))
        try:
            phone = normalize_phone(item.get("phone"), required=False)
        except ValidationError:
            phone = None
        insert("users", {
            "id": item["id"], "name": item.get("name") or "", "email": item.get("email") or "",
            "phone": phone, "role": "admin" if item.get("role") == "admin" else "owner",
            "avatar": item.get("avatar") or "", "pass_hash": secret[0], "pass_salt": secret[1],
            "pass_iterations": secret[2], "created_at": item.get("createdAt"),
        })
    for item in _records(connection, "vehicles"):
        insert("vehicles", {
            "id": item["id"], "user_id": item.get("userId"), "name": item.get("name") or "",
            "plate": item.get("plate") or "", "type": item.get("type") or "Xe máy",
            "odo": _number(item.get("odo")), "year": _number(item.get("year"), None),
            "color": item.get("color") or "", "image_url": item.get("image") or None,
        })
    for item in _records(connection, "schedules"):
        insert("schedules", {
            "id": item["id"], "vehicle_id": item.get("vehicleId"),
            "service_name": item.get("serviceName") or "", "date": item.get("date") or "",
            "cost": _number(item.get("cost")), "location": item.get("location") or "",
            "notes": item.get("notes") or "",
            "status": "completed" if item.get("status") == "completed" else "pending",
        })
    for item in _records(connection, "history"):
        insert("history", {
            "id": item["id"], "vehicle_id": item.get("vehicleId"),
            "service_name": item.get("serviceName") or "", "date": item.get("date") or "",
            "cost": _number(item.get("cost")), "provider": item.get("provider") or "",
            "notes": item.get("notes") or "", "odo": _number(item.get("odo"), None),
        })
    for item in _records(connection, "services"):
        insert("services", {
            "id": item["id"], "name": item.get("name") or "", "category": item.get("category") or "",
            "base_price": _number(item.get("basePrice")),
            "interval_km": _number(item.get("intervalKm"), 5000),
        })
