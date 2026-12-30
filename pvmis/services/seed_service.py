"""Dữ liệu mẫu, chỉ tạo khi cơ sở dữ liệu chưa có tài khoản nào."""
from __future__ import annotations

from datetime import date, timedelta

from ..domain.models import HistoryRecord, Schedule, ServiceItem, User, Vehicle

DEMO_PASSWORD = "123456"
AVATAR = "https://api.dicebear.com/7.x/{}&backgroundColor={}"


class SeedService:
    def __init__(self, database, users, vehicles, schedules, history, services, hasher) -> None:
        self.db = database
        self.users = users
        self.vehicles = vehicles
        self.schedules = schedules
        self.history = history
        self.services = services
        self.hasher = hasher

    def seed_if_empty(self) -> None:
        if self.users.count():
            return
        secrets = [self.hasher.hash(DEMO_PASSWORD) for _ in range(4)]
        with self.db.transaction():
            if not self.users.count():
                self._seed(secrets)

    def _seed(self, secrets) -> None:
        users = [
            (1, "Nguyễn Văn An", "nguyenvanan@example.com", "owner", "adventurer/svg?seed=AnNguyen", "ffd5dc"),
            (2, "Trần Thị Bình", "tranthibinh@example.com", "owner", "adventurer/svg?seed=BinhTran", "c0aede"),
            (3, "Phạm Minh Tâm", "phamminhtam@example.com", "owner", "adventurer/svg?seed=TamPham", "b6e3f4"),
            (4, "Quản trị viên Hệ thống", "admin@pvmis.edu.vn", "admin", "bottts/svg?seed=AdminBot", "d1d4f9"),
        ]
        for (user_id, name, email, role, avatar, color), secret in zip(users, secrets):
            self.users.add(User(
                id=user_id, name=name, email=email, role=role, avatar=AVATAR.format(avatar, color),
                pass_hash=secret[0], pass_salt=secret[1], pass_iterations=secret[2],
            ))
        for values in [
            (101, 1, "Honda SH 150i ABS", "29-G1 888.88", "Xe máy", 12500, 2022, "Trắng Ngọc Trai"),
            (102, 1, "Mazda 3 Luxury Sedan", "30H-689.79", "Ô tô", 38400, 2021, "Đỏ Soul Red"),
            (103, 2, "VinFast VF8 Plus", "51K-999.28", "Ô tô điện", 21000, 2023, "Xanh Deep Ocean"),
            (104, 2, "Yamaha Exciter 155 VVA", "29-F2 345.67", "Xe côn tay", 8600, 2022, "Xanh GP"),
            (105, 3, "Honda CR-V L-Turbo", "30A-777.66", "Ô tô SUV", 54000, 2020, "Đen Titan"),
            (106, 3, "Vespa Sprint S 150", "29-D1 567.89", "Xe máy", 6200, 2023, "Vàng Nắng"),
        ]:
            self.vehicles.add(Vehicle(*values))
        today = date.today()
        for schedule_id, vehicle_id, name, days, cost, location, notes in [
            (201, 101, "Thay dầu nhớt máy tổng hợp & Dầu láp", 7, 320000, "Honda Head Kường Ngân", "Yêu cầu thay nhớt Motul Scooter Expert"),
            (202, 102, "Bảo dưỡng định kỳ cấp lớn 40.000 KM", 14, 4500000, "Mazda Lê Văn Lương", "Kiểm tra má phanh, lọc gió động cơ, bugi"),
            (203, 103, "Bảo dưỡng hệ thống làm mát Pin & Điều hòa", 30, 1200000, "VinFast Smart City", "Cập nhật phần mềm ECU phiên bản mới"),
            (204, 105, "Thay bộ lốp Michelin Primacy 4", 45, 9800000, "Michelin Car Service", "Cân bằng động và chỉnh chụm bánh lái"),
        ]:
            due = (today + timedelta(days=days)).isoformat()
            self.schedules.add(Schedule(schedule_id, vehicle_id, name, due, cost, location, notes))
        for values in [
            (301, 101, "Bảo dưỡng định kỳ mốc 10.000 km", "2025-01-10", 650000, "Honda Head", "Thay nhớt máy, vệ sinh nồi xe, lọc gió"),
            (302, 101, "Thay cặp lốp Michelin City Grip Pro", "2025-02-18", 1850000, "Đại lý Michelin", "Bao gồm van vòi và công lắp đặt cân vành"),
            (303, 102, "Thay dầu động cơ & Lọc nhớt chính hãng", "2025-02-05", 1250000, "Mazda Service", "Dầu động cơ Castrol Magnatec 5W-30"),
            (304, 103, "Bảo dưỡng 15.000 KM & Vệ sinh phanh tái sinh", "2025-01-28", 780000, "VinFast Service", "Xe hoạt động ổn định, pin SOH 99%"),
            (305, 105, "Thay ắc quy Varta Silver Dynamic AGM", "2025-03-01", 3200000, "Ắc quy 24/7", "Bảo hành 24 tháng chính hãng"),
        ]:
            self.history.add(HistoryRecord(*values))
        for values in [
            (1, "Thay dầu động cơ xe máy", "Xe máy", 150000, 2000),
            (2, "Bảo dưỡng toàn bộ nồi xe tay ga", "Xe máy", 250000, 8000),
            (3, "Thay dầu máy ô tô cao cấp", "Ô tô", 950000, 5000),
            (4, "Bảo dưỡng hệ thống điều hòa ô tô", "Ô tô", 1500000, 20000),
            (5, "Cân chỉnh góc đặt bánh xe điện tử", "Ô tô", 600000, 10000),
            (6, "Kiểm tra tổng quát hệ thống pin xe điện", "Ô tô điện", 800000, 12000),
        ]:
            self.services.add(ServiceItem(*values))
