"""Danh mục dịch vụ quy chuẩn, admin quản lý."""
from __future__ import annotations

from ..domain import validators as v
from ..domain.errors import NotFound
from ..domain.models import ServiceItem


class CatalogService:
    def __init__(self, services) -> None:
        self.services = services

    def list_all(self) -> list[ServiceItem]:
        return self.services.list_all()

    def create(self, data: dict) -> ServiceItem:
        return self.services.add(ServiceItem(id=None, **self._fields(data)))

    def update(self, service_id: int, data: dict) -> ServiceItem:
        self._require(service_id)
        item = ServiceItem(id=service_id, **self._fields(data))
        self.services.update(item)
        return item

    def delete(self, service_id: int) -> None:
        self._require(service_id)
        self.services.delete(service_id)

    def _require(self, service_id: int) -> None:
        if self.services.get(service_id) is None:
            raise NotFound("Không tìm thấy dịch vụ.")

    @staticmethod
    def _fields(data: dict) -> dict:
        return {
            "name": v.text(data.get("name"), "tên dịch vụ", required=True),
            "category": v.text(data.get("category"), "loại xe", required=True, max_length=40),
            "base_price": v.integer(data.get("basePrice"), "giá tham khảo", default=0),
            "interval_km": v.integer(data.get("intervalKm"), "chu kỳ khuyến nghị", minimum=1, default=5000),
        }
