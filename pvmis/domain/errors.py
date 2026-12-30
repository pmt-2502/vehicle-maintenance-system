"""Lỗi nghiệp vụ. Tầng presentation quyết định đổi chúng thành mã HTTP nào."""


class DomainError(Exception):
    """Gốc của mọi lỗi nghiệp vụ; nội dung được hiển thị cho người dùng."""


class ValidationError(DomainError):
    """Dữ liệu nhập không hợp lệ."""


class AuthenticationError(DomainError):
    """Chưa đăng nhập hoặc sai thông tin đăng nhập."""


class PermissionDenied(DomainError):
    """Đã đăng nhập nhưng không có quyền."""


class NotFound(DomainError):
    """Không tìm thấy bản ghi (hoặc bản ghi không thuộc về người dùng)."""


class Conflict(DomainError):
    """Trùng dữ liệu hoặc trái với trạng thái hiện tại."""
