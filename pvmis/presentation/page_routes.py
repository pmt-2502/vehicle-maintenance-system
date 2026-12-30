"""Trang chủ, ảnh phương tiện, kiểm tra trạng thái và dữ liệu khởi động giao diện."""
from __future__ import annotations

from flask import Blueprint, g, jsonify, render_template, send_from_directory

from . import serializers as s
from .security import container, login_required

blueprint = Blueprint("pages", __name__)


@blueprint.get("/")
def home():
    return render_template("index.html")


@blueprint.get("/api/health")
def health():
    return jsonify({"status": "success", "message": "PVMIS Backend is running!"})


@blueprint.get("/api/bootstrap")
def bootstrap():
    """Dữ liệu người đang đăng nhập được phép thấy."""
    if g.user is None:
        return jsonify({"user": None})
    services = container()
    return jsonify({
        "user": s.user(g.user),
        "vehicles": [s.vehicle(x) for x in services.vehicle_service.list_for(g.user)],
        "schedules": [s.schedule(x) for x in services.maintenance_service.list_schedules(g.user)],
        "history": [s.history(x) for x in services.maintenance_service.list_history(g.user)],
        "services": [s.service(x) for x in services.catalog_service.list_all()],
        "users": [s.user(x) for x in services.user_service.list_all()] if g.user.is_admin else [],
    })


@blueprint.get("/uploads/vehicles/<name>")
@login_required
def vehicle_image(name):
    services = container()
    services.vehicle_service.authorize_image(g.user, name)
    response = send_from_directory(services.config.upload_dir, name)
    response.headers["Cache-Control"] = "private, max-age=86400"
    return response
