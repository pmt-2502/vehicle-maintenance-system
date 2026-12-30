"""Quản trị khách hàng (tài khoản có vai trò owner), dành cho admin."""
from __future__ import annotations

import csv
import io

from ..domain import validators as v
from ..domain.errors import NotFound, ValidationError
from ..domain.models import ROLE_OWNER, STATUS_ACTIVE, STATUS_LOCKED, User
from ..repositories.customer_repository import SORTS

EDITABLE = ("name", "email", "phone", "address", "note")
MAX_PAGE_SIZE = 100


class CustomerService:
    def __init__(self, customers, vehicles, schedules, history, user_service) -> None:
        self.customers = customers
        self.vehicles = vehicles
        self.schedules = schedules
        self.history = history
        self.user_service = user_service

    @staticmethod
    def _filters(args) -> dict:
        filters = {
            "query": v.text(args.get("q"), "từ khóa", max_length=100),
            "status": args.get("status") or "",
            "phone": args.get("phone") or "",
            "sort": args.get("sort") or "newest",
        }
        if (filters["status"] not in ("", STATUS_ACTIVE, STATUS_LOCKED)
                or filters["phone"] not in ("", "missing", "present")
                or filters["sort"] not in SORTS):
            raise ValidationError("Bộ lọc khách hàng không hợp lệ.")
        return filters

    def search(self, args) -> dict:
        filters = self._filters(args)
        size = v.integer(args.get("pageSize"), "số dòng", minimum=1, maximum=MAX_PAGE_SIZE, default=10)
        page = v.integer(args.get("page"), "trang", minimum=1, default=1)
        items, total = self.customers.search(**filters, limit=size, offset=(page - 1) * size)
        pages = max(1, -(-total // size))
        if page > pages:  # vd: vừa xóa khách cuối cùng của trang cuối
            page = pages
            items, total = self.customers.search(**filters, limit=size, offset=(page - 1) * size)
        return {"items": items, "total": total, "page": page, "pages": pages,
                "page_size": size, "summary": self.customers.summary()}

    def detail(self, customer_id: int) -> dict:
        customer = self.customers.get(customer_id)
        if customer is None:
            raise NotFound("Không tìm thấy khách hàng.")
        return {
            "customer": customer,
            "vehicles": self.vehicles.list_by_user(customer_id),
            "schedules": self.schedules.list_by_user(customer_id),
            "history": self.history.list_by_user(customer_id),
        }

    def create(self, data: dict) -> User:
        return self.user_service.create(data, role=ROLE_OWNER)

    def update(self, customer_id: int, data: dict) -> User:
        self._require_customer(customer_id)
        return self.user_service.update(
            customer_id, {key: data[key] for key in EDITABLE if key in data}
        )

    def set_status(self, actor: User, customer_id: int, status: str) -> User:
        self._require_customer(customer_id)
        return self.user_service.set_status(actor, customer_id, status)

    def reset_password(self, customer_id: int, password: str) -> None:
        self._require_customer(customer_id)
        self.user_service.set_password(customer_id, password)

    def delete(self, actor: User, customer_id: int) -> None:
        self._require_customer(customer_id)
        self.user_service.delete(actor, customer_id)

    def export_csv(self, args) -> str:
        items, _ = self.customers.search(**self._filters(args), limit=None, offset=0)
        output = io.StringIO()
        writer = csv.writer(output, quoting=csv.QUOTE_ALL)
        writer.writerow(["Mã", "Họ và tên", "Số điện thoại", "Email", "Địa chỉ", "Trạng thái",
                         "Số xe", "Lịch đang chờ", "Tổng chi phí (VNĐ)", "Bảo dưỡng gần nhất", "Ghi chú"])
        for item in items:
            # ="0912..." giữ số 0 đầu khi mở bằng Excel; số đã được chuẩn hóa nên chỉ gồm chữ số.
            phone = f'="{item["phone"]}"' if item["phone"] else ""
            writer.writerow([
                item["id"], _csv_safe(item["name"]), phone, _csv_safe(item["email"]),
                _csv_safe(item["address"]),
                "Bị khóa" if item["status"] == STATUS_LOCKED else "Hoạt động",
                item["vehicle_count"], item["pending_count"], item["total_spent"],
                item["last_service"] or "", _csv_safe(item["note"]),
            ])
        return "\ufeff" + output.getvalue()

    def _require_customer(self, customer_id: int) -> None:
        if self.customers.get(customer_id) is None:
            raise NotFound("Không tìm thấy khách hàng.")


def _csv_safe(value: str) -> str:
    """Chặn Excel hiểu nội dung người dùng nhập thành công thức."""
    return f"'{value}" if value.lstrip().startswith(("=", "+", "-", "@")) else value
