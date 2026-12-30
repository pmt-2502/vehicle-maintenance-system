from __future__ import annotations

from flask import Blueprint, g, jsonify, session

from . import serializers as s
from .security import container, json_body, login_required, start_session

blueprint = Blueprint("auth", __name__, url_prefix="/api/auth")


@blueprint.post("/register")
def register():
    user = container().auth_service.register(json_body())
    session.clear()
    start_session(user, remember=False)
    return jsonify(s.user(user)), 201


@blueprint.post("/login")
def login():
    data = json_body()
    user = container().auth_service.login(data.get("email"), data.get("password"))
    session.clear()
    start_session(user, remember=bool(data.get("remember")))
    return jsonify(s.user(user))


@blueprint.post("/logout")
def logout():
    session.clear()
    return jsonify({"status": "success"})


@blueprint.put("/profile")
@login_required
def update_profile():
    return jsonify(s.user(container().auth_service.update_profile(g.user, json_body())))


@blueprint.put("/password")
@login_required
def change_password():
    data = json_body()
    user = container().auth_service.change_password(
        g.user, data.get("currentPassword"), data.get("newPassword")
    )
    start_session(user)
    return jsonify({"status": "success"})
