from __future__ import annotations

from flask import Blueprint, g, jsonify, request

from . import serializers as s
from .security import container, json_body, login_required

blueprint = Blueprint("vehicles", __name__, url_prefix="/api/vehicles")


def _uploaded_image() -> bytes | None:
    file = request.files.get("image")
    return file.read() if file and file.filename else None


@blueprint.post("")
@login_required
def create():
    vehicle = container().vehicle_service.create(g.user, request.form, _uploaded_image())
    return jsonify(s.vehicle(vehicle)), 201


@blueprint.put("/<int:vehicle_id>")
@login_required
def update(vehicle_id):
    vehicle = container().vehicle_service.update(
        g.user, vehicle_id, request.form, _uploaded_image(),
        remove_image=request.form.get("removeImage") == "1",
    )
    return jsonify(s.vehicle(vehicle))


@blueprint.patch("/<int:vehicle_id>/odo")
@login_required
def update_odo(vehicle_id):
    vehicle = container().vehicle_service.update_odo(g.user, vehicle_id, json_body().get("odo"))
    return jsonify(s.vehicle(vehicle))


@blueprint.delete("/<int:vehicle_id>")
@login_required
def delete(vehicle_id):
    container().vehicle_service.delete(g.user, vehicle_id)
    return jsonify({"status": "success"})
