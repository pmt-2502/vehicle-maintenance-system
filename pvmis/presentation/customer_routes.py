"""Quản trị khách hàng, chỉ dành cho admin."""
from __future__ import annotations

from flask import Blueprint, Response, g, jsonify, request

from . import serializers as s
from .security import admin_required, container, json_body

blueprint = Blueprint("customers", __name__, url_prefix="/api/customers")


@blueprint.get("")
@admin_required
def search():
    result = container().customer_service.search(request.args)
    summary = result["summary"]
    return jsonify({
        "items": [s.customer(item) for item in result["items"]],
        "total": result["total"], "page": result["page"], "pages": result["pages"],
        "pageSize": result["page_size"],
        "summary": {"total": summary["total"], "active": summary["active"],
                    "locked": summary["locked"], "missingPhone": summary["missing_phone"]},
    })


@blueprint.get("/export.csv")
@admin_required
def export():
    return Response(
        container().customer_service.export_csv(request.args),
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=khach-hang-pvmis.csv"},
    )


@blueprint.get("/<int:customer_id>")
@admin_required
def detail(customer_id):
    result = container().customer_service.detail(customer_id)
    return jsonify({
        "customer": s.customer(result["customer"]),
        "vehicles": [s.vehicle(item) for item in result["vehicles"]],
        "schedules": [s.schedule(item) for item in result["schedules"]],
        "history": [s.history(item) for item in result["history"]],
    })


@blueprint.post("")
@admin_required
def create():
    return jsonify(s.user(container().customer_service.create(json_body()))), 201


@blueprint.put("/<int:customer_id>")
@admin_required
def update(customer_id):
    return jsonify(s.user(container().customer_service.update(customer_id, json_body())))


@blueprint.patch("/<int:customer_id>/status")
@admin_required
def set_status(customer_id):
    return jsonify(s.user(
        container().customer_service.set_status(g.user, customer_id, json_body().get("status"))
    ))


@blueprint.post("/<int:customer_id>/password")
@admin_required
def reset_password(customer_id):
    container().customer_service.reset_password(customer_id, json_body().get("password"))
    return jsonify({"status": "success"})


@blueprint.delete("/<int:customer_id>")
@admin_required
def delete(customer_id):
    container().customer_service.delete(g.user, customer_id)
    return jsonify({"status": "success"})
