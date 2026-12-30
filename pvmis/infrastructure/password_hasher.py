"""PBKDF2-SHA256, cùng định dạng với mật khẩu đã lưu ở phiên bản trước."""
from __future__ import annotations

import base64
import hashlib
import hmac
import os


class PasswordHasher:
    def __init__(self, iterations: int) -> None:
        self.iterations = iterations

    @staticmethod
    def _derive(password: str, salt: bytes, iterations: int) -> bytes:
        return hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, iterations)

    def hash(self, password: str) -> tuple[str, str, int]:
        salt = os.urandom(16)
        digest = self._derive(password, salt, self.iterations)
        return (
            base64.b64encode(digest).decode("ascii"),
            base64.b64encode(salt).decode("ascii"),
            self.iterations,
        )

    def verify(self, password: str, pass_hash: str, pass_salt: str, iterations: int) -> bool:
        if not (pass_hash and pass_salt and iterations):
            return False
        digest = self._derive(password, base64.b64decode(pass_salt), iterations)
        return hmac.compare_digest(digest, base64.b64decode(pass_hash))
