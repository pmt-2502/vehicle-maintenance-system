"""Quản lý tài khoản. Mọi thay đổi trên bảng users đều đi qua đây."""
from __future__ import annotations

from datetime import datetime, timezone
from urllib.parse import quote

from ..domain import validators as v
from ..domain.errors import Conflict, NotFound, ValidationError
from ..domain.models import (
    ROLE_ADMIN, ROLE_OWNER, STATUS_ACTIVE, STATUS_LOCKED, User,
)


def avatar_for(name: str) -> str:
    return ("https://api.dicebear.com/7.x/adventurer/svg"
            f"?seed={quote(name)}&backgroundColor=b6e3f4")


class UserService:
    def __init__(self, database, users, vehicles, storage, hasher) -> None:
        self.db = database
        self.users = users
        self.vehicles = vehicles
        self.storage = storage
        self.hasher = hasher

    def list_all(self) -> list[User]:
        return self.users.list_all()

    def get(self, user_id: int) -> User:
        user = self.users.get(user_id)
        if user is None:
            raise NotFound("Không tìm thấy tài khoản.")
        return user

    def create(self, data: dict, *, role: str) -> User:
        role = self._role(role)
        user = User(
            id=None,
            name=v.text(data.get("name"), "họ và tên", required=True, max_length=80),
            email=v.email(data.get("email")),
            phone=v.phone(data.get("phone"), required=role == ROLE_OWNER),
            address=v.text(data.get("address"), "địa chỉ", max_length=200),
            note=v.text(data.get("note"), "ghi chú", max_length=500),
            role=role,
            created_at=datetime.now(timezone.utc).isoformat(timespec="seconds"),
        )
        user.avatar = avatar_for(user.name)
        password = v.password(data.get("password"))
        user.pass_hash, user.pass_salt, user.pass_iterations = self.hasher.hash(password)
        with self.db.transaction():
            self._ensure_unique(user)
            return self.users.add(user)

    def update(self, user_id: int, data: dict) -> User:
        """Chỉ sửa những trường có trong data."""
        with self.db.transaction():
            user = self.get(user_id)
            if "role" in data:
                role = self._role(data["role"])
                if user.is_admin and role != ROLE_ADMIN:
                    self._ensure_not_last_admin(user)
                user.role = role
            if "name" in data:
                name = v.text(data["name"], "họ và tên", required=True, max_length=80)
                if name != user.name:
                    user.name, user.avatar = name, avatar_for(name)
            if "email" in data:
                user.email = v.email(data["email"])
            if "phone" in data:
                user.phone = v.phone(data["phone"], required=user.role == ROLE_OWNER)
            if "address" in data:
                user.address = v.text(data["address"], "địa chỉ", max_length=200)
            if "note" in data:
                user.note = v.text(data["note"], "ghi chú", max_length=500)
            self._ensure_unique(user)
            self.users.update(user)
            return user

    def set_status(self, actor: User, user_id: int, status: str) -> User:
        if status not in (STATUS_ACTIVE, STATUS_LOCKED):
            raise ValidationError("Trạng thái tài khoản không hợp lệ.")
        with self.db.transaction():
            user = self.get(user_id)
            if status == STATUS_LOCKED:
                if user.id == actor.id:
                    raise Conflict("Không thể khóa tài khoản đang đăng nhập.")
                if user.is_admin:
                    self._ensure_not_last_admin(user)
            user.status = status
            self.users.update(user)
            return user

    def set_password(self, user_id: int, password: str) -> User:
        secret = self.hasher.hash(v.password(password))
        with self.db.transaction():
            user = self.get(user_id)
            user.pass_hash, user.pass_salt, user.pass_iterations = secret
            self.users.update(user)
            return user

    def delete(self, actor: User, user_id: int) -> None:
        with self.db.transaction():
            user = self.get(user_id)
            if user.id == actor.id:
                raise Conflict("Không thể xóa tài khoản đang đăng nhập.")
            if user.is_admin:
                self._ensure_not_last_admin(user)
            images = [vehicle.image_file for vehicle in self.vehicles.list_by_user(user_id)]
            self.users.delete(user_id)  # xe, lịch, lịch sử bị xóa theo khóa ngoại
        for image in images:
            self.storage.delete(image)

    # ----- Quy tắc nội bộ -----
    @staticmethod
    def _role(role) -> str:
        if role not in (ROLE_OWNER, ROLE_ADMIN):
            raise ValidationError("Vai trò không hợp lệ.")
        return role

    def _ensure_unique(self, user: User) -> None:
        same_email = self.users.find_by_email(user.email)
        if same_email and same_email.id != user.id:
            raise Conflict("Email này đã được sử dụng.")
        if user.phone:
            same_phone = self.users.find_by_phone(user.phone)
            if same_phone and same_phone.id != user.id:
                raise Conflict("Số điện thoại này đã được sử dụng.")

    def _ensure_not_last_admin(self, user: User) -> None:
        if not user.is_locked and self.users.count_active_admins() <= 1:
            raise Conflict("Hệ thống cần giữ lại ít nhất một tài khoản Admin.")
