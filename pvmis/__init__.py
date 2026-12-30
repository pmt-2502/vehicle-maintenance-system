"""PVMIS - ứng dụng quản lý bảo dưỡng phương tiện theo kiến trúc phân tầng.

presentation  ->  services  ->  repositories  ->  infrastructure
                      \\______ domain ______/

create_app() là nơi duy nhất ráp các tầng lại với nhau (composition root).
"""
from __future__ import annotations

from datetime import timedelta
from pathlib import Path

from flask import Flask

from .config import Config
from .container import Container


def create_app(config: Config | None = None) -> Flask:
    config = config or Config.from_env()
    root = Path(__file__).resolve().parent.parent
    app = Flask(
        __name__,
        template_folder=str(root / "templates"),
        static_folder=str(root / "static"),
    )

    container = Container(config)
    container.database.initialize()
    container.seed_service.seed_if_empty()

    app.config.update(
        SECRET_KEY=config.load_secret_key(),
        SESSION_COOKIE_NAME="pvmis_session",
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE="Lax",
        SESSION_COOKIE_SECURE=config.secure_cookie,
        PERMANENT_SESSION_LIFETIME=timedelta(days=7),
        MAX_CONTENT_LENGTH=config.max_image_bytes + 256 * 1024,
    )
    app.extensions["pvmis"] = container

    from .presentation import register_presentation

    register_presentation(app)
    return app
