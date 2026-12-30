"""Tầng presentation: nhận request, gọi service, trả JSON/HTML. Không chứa nghiệp vụ hay SQL."""
from __future__ import annotations

from flask import Flask

from . import auth_routes, customer_routes, maintenance_routes, page_routes, user_routes, vehicle_routes
from .errors import register_error_handlers
from .security import register_security


def register_presentation(app: Flask) -> None:
    register_security(app)
    register_error_handlers(app)
    for module in (page_routes, auth_routes, vehicle_routes, maintenance_routes,
                   customer_routes, user_routes):
        app.register_blueprint(module.blueprint)
