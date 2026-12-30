from __future__ import annotations

from ..domain.models import Vehicle
from .base import Repository


class VehicleRepository(Repository):
    table = "vehicles"
    model = Vehicle

    def list_by_user(self, user_id: int) -> list[Vehicle]:
        rows = self.db.fetch_all("SELECT * FROM vehicles WHERE user_id = ? ORDER BY id", (user_id,))
        return [self._map(row) for row in rows]

    def get_owned(self, vehicle_id: int, user_id: int) -> Vehicle | None:
        return self._map(self.db.fetch_one(
            "SELECT * FROM vehicles WHERE id = ? AND user_id = ?", (vehicle_id, user_id)
        ))

    def find_by_image(self, image_file: str) -> Vehicle | None:
        return self._map(self.db.fetch_one(
            "SELECT * FROM vehicles WHERE image_file = ?", (image_file,)
        ))
