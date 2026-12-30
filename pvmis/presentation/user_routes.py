"""Quản lý mọi tài khoản và vai trò, chỉ dành cho admin."""
from __future__ import annotations

from flask import Blueprint, g, jsonify

from . import serializers as s
from .security import admin_required, container, json_body

blueprint = Blueprint("users", __name__, url_prefix="/api/users")
EDITABLE = ("name", "email", "phone", "role")


@blueprint.post("")
@admin_required
def create():
    data = json_body()
    return jsonify(s.user(container().user_service.create(data, role=data.get("role")))), 201


@blueprint.put("/<int:user_id>")
@admin_required
def update(user_id):
    data = json_body()
    allowed = {key: data[key] for key in EDITABLE if key in data}
    return jsonify(s.user(container().user_service.update(user_id, allowed)))


@blueprint.delete("/<int:user_id>")
@admin_required
def delete(user_id):
    container().user_service.delete(g.user, user_id)
    return jsonify({"status": "success"})
