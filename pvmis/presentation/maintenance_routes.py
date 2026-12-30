from __future__ import annotations

from flask import Blueprint, g, jsonify

from . import serializers as s
from .security import admin_required, container, json_body, login_required

blueprint = Blueprint("maintenance", __name__, url_prefix="/api")


@blueprint.post("/schedules")
@login_required
def create_schedule():
    return jsonify(s.schedule(container().maintenance_service.create_schedule(g.user, json_body()))), 201


@blueprint.put("/schedules/<int:schedule_id>")
@login_required
def update_schedule(schedule_id):
    return jsonify(s.schedule(
        container().maintenance_service.update_schedule(g.user, schedule_id, json_body())
    ))


@blueprint.delete("/schedules/<int:schedule_id>")
@login_required
def delete_schedule(schedule_id):
    container().maintenance_service.delete_schedule(g.user, schedule_id)
    return jsonify({"status": "success"})


@blueprint.post("/schedules/<int:schedule_id>/complete")
@login_required
def complete_schedule(schedule_id):
    return jsonify(s.history(
        container().maintenance_service.complete_schedule(g.user, schedule_id, json_body())
    )), 201


@blueprint.post("/history")
@login_required
def create_history():
    return jsonify(s.history(container().maintenance_service.create_history(g.user, json_body()))), 201


# ----- Danh mục dịch vụ quy chuẩn (admin) -----
@blueprint.post("/services")
@admin_required
def create_service():
    return jsonify(s.service(container().catalog_service.create(json_body()))), 201


@blueprint.put("/services/<int:service_id>")
@admin_required
def update_service(service_id):
    return jsonify(s.service(container().catalog_service.update(service_id, json_body())))


@blueprint.delete("/services/<int:service_id>")
@admin_required
def delete_service(service_id):
    container().catalog_service.delete(service_id)
    return jsonify({"status": "success"})
