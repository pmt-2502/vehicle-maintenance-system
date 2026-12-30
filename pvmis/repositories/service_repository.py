from __future__ import annotations

from ..domain.models import ServiceItem
from .base import Repository


class ServiceRepository(Repository):
    table = "services"
    model = ServiceItem
