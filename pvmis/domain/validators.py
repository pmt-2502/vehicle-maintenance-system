"""Quy tắc kiểm tra và chuẩn hóa dữ liệu, dùng chung cho mọi service."""
from __future__ import annotations

import re
import unicodedata
from datetime import date

from .errors import ValidationError

EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
# Di động: 10 số, đầu 03/05/07/08/09. Cố định: 11 số, đầu 02.
PHONE_PATTERN = re.compile(r"^(0[35789][0-9]{8}|02[0-9]{9})$")
MAX_NUMBER = 2**53 - 1  # số nguyên lớn nhất JavaScript giữ chính xác; mã cũ dạng mốc thời gian ~1.8e12


def text(value, label: str, *, required: bool = False, max_length: int = 120) -> str:
    result = "" if value is None else str(value).strip()
    if required and not result:
        raise ValidationError(f"Vui lòng nhập {label}.")
    if len(result) > max_length:
        raise ValidationError(f"{label[:1].upper()}{label[1:]} tối đa {max_length} ký tự.")
    return result


def email(value) -> str:
    result = text(value, "email", required=True, max_length=160)
    if not EMAIL_PATTERN.match(result):
        raise ValidationError("Email không hợp lệ.")
    return result


def phone(value, *, required: bool = True) -> str | None:
    """Đưa số điện thoại Việt Nam về dạng 0xxxxxxxxx."""
    raw = "" if value is None else str(value).strip()
    if not raw:
        if required:
            raise ValidationError("Vui lòng nhập số điện thoại.")
        return None
    digits = re.sub(r"[\s.\-()]", "", raw)
    if digits.startswith("+84"):
        digits = "0" + digits[3:].lstrip("0")
    elif digits.startswith("84") and len(digits) >= 11:
        digits = "0" + digits[2:]
    if not PHONE_PATTERN.match(digits):
        raise ValidationError("Số điện thoại không hợp lệ. Ví dụ đúng: 0912 345 678.")
    return digits


def password(value) -> str:
    result = value if isinstance(value, str) else ""
    if len(result) < 8:
        raise ValidationError("Mật khẩu phải từ 8 ký tự trở lên.")
    if len(result) > 128:
        raise ValidationError("Mật khẩu tối đa 128 ký tự.")
    return result


def integer(value, label: str, *, minimum: int = 0, maximum: int = MAX_NUMBER,
            default: int | None = None) -> int:
    if value is None or (isinstance(value, str) and not value.strip()):
        if default is None:
            raise ValidationError(f"Vui lòng nhập {label}.")
        return default
    try:
        number = float(value)
        result = int(number)
    except (TypeError, ValueError, OverflowError):
        raise ValidationError(f"{label[:1].upper()}{label[1:]} phải là số.") from None
    if number != result:
        raise ValidationError(f"{label[:1].upper()}{label[1:]} phải là số nguyên.")
    if result < minimum or result > maximum:
        raise ValidationError(f"{label[:1].upper()}{label[1:]} không hợp lệ.")
    return result


def iso_date(value, label: str) -> str:
    raw = text(value, label, required=True, max_length=10)
    try:
        return date.fromisoformat(raw).isoformat()
    except ValueError:
        raise ValidationError(f"{label[:1].upper()}{label[1:]} không hợp lệ.") from None


def fold(value) -> str:
    """Bỏ dấu tiếng Việt và viết thường, để tìm "quyet" ra "Quyết"."""
    decomposed = unicodedata.normalize("NFD", "" if value is None else str(value))
    stripped = "".join(char for char in decomposed if unicodedata.category(char) != "Mn")
    return stripped.replace("đ", "d").replace("Đ", "D").casefold()
