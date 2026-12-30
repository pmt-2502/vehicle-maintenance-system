"""Lưu ảnh phương tiện xuống ổ đĩa."""
from __future__ import annotations

import logging
import re
import uuid
from pathlib import Path

from ..domain.errors import ValidationError

logger = logging.getLogger(__name__)
FILE_NAME = re.compile(r"^[0-9a-f]{32}\.(jpg|png|webp)$")


def detect_extension(data: bytes) -> str | None:
    """Nhận dạng theo nội dung file, không tin vào tên hay Content-Type gửi lên."""
    if data.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp"
    return None


class ImageStorage:
    def __init__(self, directory: Path, max_bytes: int) -> None:
        self.directory = directory
        self.max_bytes = max_bytes

    def save(self, data: bytes) -> str:
        if not data:
            raise ValidationError("File ảnh đang trống.")
        if len(data) > self.max_bytes:
            raise ValidationError(f"Ảnh tối đa {self.max_bytes // (1024 * 1024)} MB.")
        extension = detect_extension(data)
        if extension is None:
            raise ValidationError("Chỉ nhận ảnh JPG, PNG hoặc WEBP.")
        self.directory.mkdir(parents=True, exist_ok=True)
        name = f"{uuid.uuid4().hex}.{extension}"
        (self.directory / name).write_bytes(data)
        return name

    def delete(self, name: str | None) -> None:
        if not name or not FILE_NAME.match(name):
            return
        try:
            (self.directory / name).unlink(missing_ok=True)
        except OSError:
            # File thừa không ảnh hưởng dữ liệu, không nên làm hỏng thao tác chính.
            logger.warning("Không xóa được ảnh %s", name, exc_info=True)
