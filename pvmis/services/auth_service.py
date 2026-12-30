"""Đăng ký, đăng nhập và tự quản lý tài khoản."""
from __future__ import annotations

import hashlib

from ..domain.errors import AuthenticationError, PermissionDenied, ValidationError
from ..domain.models import ROLE_OWNER, User


class AuthService:
    def __init__(self, users, user_service, hasher) -> None:
        self.users = users
        self.user_service = user_service
        self.hasher = hasher

    def register(self, data: dict) -> User:
        allowed = {key: data.get(key) for key in ("name", "email", "phone", "password")}
        return self.user_service.create(allowed, role=ROLE_OWNER)

    def login(self, email: str, password: str) -> User:
        user = self.users.find_by_email(str(email or "").strip())
        if user is None or not self._matches(user, password):
            raise AuthenticationError("Email hoặc mật khẩu không chính xác!")
        if user.is_locked:
            raise PermissionDenied("Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.")
        return user

    def resume(self, user_id, fingerprint) -> User | None:
        """Khôi phục người dùng từ phiên; phiên hết hiệu lực khi đổi mật khẩu hoặc bị khóa."""
        user = self.users.get(user_id) if isinstance(user_id, int) else None
        if user is None or user.is_locked or fingerprint != self.fingerprint(user):
            return None
        return user

    @staticmethod
    def fingerprint(user: User) -> str:
        return hashlib.sha256(user.pass_hash.encode("ascii")).hexdigest()[:20]

    def update_profile(self, user: User, data: dict) -> User:
        allowed = {key: data[key] for key in ("name", "email", "phone", "address") if key in data}
        return self.user_service.update(user.id, allowed)

    def change_password(self, user: User, current: str, new: str) -> User:
        if not self._matches(user, current):
            raise ValidationError("Mật khẩu hiện tại không chính xác.")
        if current == new:
            raise ValidationError("Mật khẩu mới phải khác mật khẩu hiện tại.")
        return self.user_service.set_password(user.id, new)

    def _matches(self, user: User, password) -> bool:
        return isinstance(password, str) and self.hasher.verify(
            password, user.pass_hash, user.pass_salt, user.pass_iterations
        )
