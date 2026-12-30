"""Đổi lỗi nghiệp vụ thành phản hồi HTTP."""
from __future__ import annotations

from flask import Flask, jsonify, request
from werkzeug.exceptions import HTTPException, RequestEntityTooLarge

from ..domain import errors as e

STATUS_CODES = {
    e.ValidationError: 400,
    e.AuthenticationError: 401,
    e.PermissionDenied: 403,
    e.NotFound: 404,
    e.Conflict: 409,
}


def register_error_handlers(app: Flask) -> None:
    @app.errorhandler(e.DomainError)
    def handle_domain_error(error):
        return jsonify({"error": str(error)}), STATUS_CODES.get(type(error), 400)

    @app.errorhandler(RequestEntityTooLarge)
    def handle_too_large(_error):
        limit = app.extensions["pvmis"].config.max_image_bytes // (1024 * 1024)
        return jsonify({"error": f"Ảnh tối đa {limit} MB."}), 413

    @app.errorhandler(HTTPException)
    def handle_http_error(error):
        if request.path.startswith("/api/"):
            return jsonify({"error": error.description}), error.code
        return error

    @app.errorhandler(Exception)
    def handle_unexpected(error):
        app.logger.exception("Lỗi không mong muốn tại %s", request.path)
        return jsonify({"error": "Máy chủ gặp lỗi. Vui lòng thử lại."}), 500
