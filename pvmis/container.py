"""Khởi tạo và nối các đối tượng của từng tầng."""
from __future__ import annotations

from .config import Config
from .infrastructure.database import Database
from .infrastructure.image_storage import ImageStorage
from .infrastructure.password_hasher import PasswordHasher
from .repositories.customer_repository import CustomerRepository
from .repositories.maintenance_repository import HistoryRepository, ScheduleRepository
from .repositories.service_repository import ServiceRepository
from .repositories.user_repository import UserRepository
from .repositories.vehicle_repository import VehicleRepository
from .services.auth_service import AuthService
from .services.catalog_service import CatalogService
from .services.customer_service import CustomerService
from .services.maintenance_service import MaintenanceService
from .services.seed_service import SeedService
from .services.user_service import UserService
from .services.vehicle_service import VehicleService


class Container:
    def __init__(self, config: Config) -> None:
        self.config = config

        # Infrastructure
        hasher = PasswordHasher(config.password_iterations)
        self.database = Database(config.database_path, config.backup_dir, hasher)
        storage = ImageStorage(config.upload_dir, config.max_image_bytes)

        # Repositories
        users = UserRepository(self.database)
        customers = CustomerRepository(self.database)
        vehicles = VehicleRepository(self.database)
        schedules = ScheduleRepository(self.database)
        history = HistoryRepository(self.database)
        services = ServiceRepository(self.database)

        # Services
        self.user_service = UserService(self.database, users, vehicles, storage, hasher)
        self.auth_service = AuthService(users, self.user_service, hasher)
        self.vehicle_service = VehicleService(self.database, vehicles, storage)
        self.maintenance_service = MaintenanceService(
            self.database, vehicles, schedules, history
        )
        self.catalog_service = CatalogService(services)
        self.customer_service = CustomerService(
            customers, vehicles, schedules, history, self.user_service
        )
        self.seed_service = SeedService(
            self.database, users, vehicles, schedules, history, services, hasher
        )
