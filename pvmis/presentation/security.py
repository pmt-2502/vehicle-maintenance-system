"""Phiên đăng nhập, phân quyền theo vai trò và chống CSRF."""
from __future__ import annotations

from functools import wraps

from flask import Flask, current_app, g, request, session

from ..container import Container
from ..domain.errors import AuthenticationError, PermissionDenied, ValidationError
from ..domain.models import User


def container() -> Container:
    return current_app.extensions["pvmis"]


def register_security(app: Flask) -> None:
    @app.before_request
    def protect_and_load_user():
        # Trang web khác không thể tự gắn header này nếu không được CORS cho phép.
        if request.method not in ("GET", "HEAD", "OPTIONS"):
            if request.headers.get("X-Requested-With") != "PVMIS":
                raise PermissionDenied("Yêu cầu không hợp lệ.")
        if request.endpoint != "static":
            g.user = container().auth_service.resume(session.get("uid"), session.get("fp"))

    @app.after_request
    def security_headers(response):
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
        if request.path.startswith("/api/"):
            response.headers["Cache-Control"] = "no-store"
        return response


def start_session(user: User, *, remember: bool | None = None) -> None:
    session["uid"] = user.id
    session["fp"] = container().auth_service.fingerprint(user)
    if remember is not None:
        session.permanent = remember


def login_required(view):
    @wraps(view)
    def wrapper(*args, **kwargs):
        if g.user is None:
            raise AuthenticationError("Vui lòng đăng nhập để tiếp tục.")
        return view(*args, **kwargs)
    return wrapper


def admin_required(view):
    @wraps(view)
    @login_required
    def wrapper(*args, **kwargs):
        if not g.user.is_admin:
            raise PermissionDenied("Chức năng này chỉ dành cho quản trị viên.")
        return view(*args, **kwargs)
    return wrapper


def json_body() -> dict:
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        raise ValidationError("Dữ liệu gửi lên không hợp lệ.")
    return data
