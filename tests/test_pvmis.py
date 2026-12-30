"""Chạy: python -m unittest discover -s tests"""
import io
import json
import sqlite3
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from pvmis import create_app
from pvmis.config import Config
from pvmis.domain import validators
from pvmis.domain.errors import ValidationError

HEADERS = {"X-Requested-With": "PVMIS"}
JPEG = b"\xff\xd8\xff\xe0" + b"0" * 64


class BaseCase(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.config = Config(instance_dir=Path(folder.name), password_iterations=1000,
                             max_image_bytes=1024, secret_key="test")
        self.prepare()
        self.app = create_app(self.config)
        self.admin = self.login("admin@pvmis.edu.vn")

    def prepare(self):
        pass

    def login(self, email, password="123456", expect=200):
        client = self.app.test_client()
        response = client.post("/api/auth/login", json={"email": email, "password": password}, headers=HEADERS)
        self.assertEqual(response.status_code, expect, response.json)
        return client

    def add_vehicle(self, client, image=None, name="xe.jpg"):
        data = {"name": "Xe thử", "plate": "29A-1", "type": "Xe máy", "odo": "100", "year": "2024"}
        if image is not None:
            data["image"] = (io.BytesIO(image), name)
        return client.post("/api/vehicles", data=data, headers=HEADERS)

    def images(self):
        return list(self.config.upload_dir.glob("*")) if self.config.upload_dir.exists() else []


class PhoneRuleTest(unittest.TestCase):
    def test_normalizes(self):
        for raw in ("0912345678", "0912 345 678", "+84 912.345.678", "84912345678", "+84 (0)912 345 678"):
            self.assertEqual(validators.phone(raw), "0912345678")

    def test_rejects(self):
        for raw in ("", "123", "0112345678", "09123456789", "abc", "０９１２３４５６７８"):
            with self.assertRaises(ValidationError):
                validators.phone(raw)


class AuthTest(BaseCase):
    def register(self, **changes):
        data = {"name": "Khách Mới", "email": "moi@example.com", "phone": "0912345678", "password": "matkhau123"}
        client = self.app.test_client()
        return client, client.post("/api/auth/register", json={**data, **changes}, headers=HEADERS)

    def test_register_requires_phone_and_ignores_role(self):
        self.assertEqual(self.register(phone="")[1].status_code, 400)
        client, response = self.register(role="admin")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json["role"], "owner")
        self.assertEqual(client.get("/api/customers").status_code, 403)

    def test_duplicate_phone_and_email(self):
        self.register()
        self.assertEqual(self.register(email="khac@example.com")[1].status_code, 409)
        self.assertEqual(self.register(phone="0987654321", email="MOI@example.com")[1].status_code, 409)

    def test_no_secrets_leave_the_server(self):
        self.assertNotIn("pass", json.dumps(self.admin.get("/api/bootstrap").json).lower())

    def test_mutation_without_header_is_blocked(self):
        self.assertEqual(self.admin.delete("/api/users/1").status_code, 403)

    def test_password_change_ends_other_sessions(self):
        first, second = self.login("nguyenvanan@example.com"), self.login("nguyenvanan@example.com")
        response = first.put("/api/auth/password", headers=HEADERS,
                             json={"currentPassword": "123456", "newPassword": "matkhaumoi"})
        self.assertEqual(response.status_code, 200)
        self.assertIsNotNone(first.get("/api/bootstrap").json["user"])
        self.assertIsNone(second.get("/api/bootstrap").json["user"])


class VehicleTest(BaseCase):
    def test_upload_replace_and_delete_image(self):
        client = self.login("nguyenvanan@example.com")
        vehicle = self.add_vehicle(client, JPEG).json
        self.assertTrue(vehicle["image"].startswith("/uploads/vehicles/"))
        with client.get(vehicle["image"]) as response:
            self.assertEqual(response.data, JPEG)
        with self.admin.get(vehicle["image"]) as response:
            self.assertEqual(response.status_code, 200)
        self.assertEqual(self.login("tranthibinh@example.com").get(vehicle["image"]).status_code, 404)
        self.assertEqual(self.app.test_client().get(vehicle["image"]).status_code, 401)

        form = {"name": "Xe", "plate": "1", "type": "Ô tô", "odo": "100"}
        url = f"/api/vehicles/{vehicle['id']}"
        kept = client.put(url, data=form, headers=HEADERS).json
        self.assertEqual(kept["image"], vehicle["image"])
        changed = client.put(url, data={**form, "image": (io.BytesIO(JPEG), "b.jpg")}, headers=HEADERS).json
        self.assertNotEqual(changed["image"], vehicle["image"])
        self.assertEqual(len(self.images()), 1)
        self.assertIsNone(client.put(url, data={**form, "removeImage": "1"}, headers=HEADERS).json["image"])
        self.assertEqual(self.images(), [])

    def test_rejects_fake_and_large_files(self):
        client = self.login("nguyenvanan@example.com")
        self.assertEqual(self.add_vehicle(client, b"<script>").status_code, 400)
        self.assertEqual(self.add_vehicle(client, JPEG * 30).status_code, 400)
        self.assertEqual(self.images(), [])

    def test_url_is_no_longer_accepted(self):
        client = self.login("nguyenvanan@example.com")
        response = client.post("/api/vehicles", headers=HEADERS, data={
            "name": "A", "plate": "B", "type": "Xe máy", "image": "https://example.com/a.jpg"})
        self.assertIsNone(response.json["image"])

    def test_owner_cannot_touch_others(self):
        client = self.login("tranthibinh@example.com")
        self.assertEqual(client.delete("/api/vehicles/101", headers=HEADERS).status_code, 404)
        self.assertEqual(client.delete("/api/schedules/201", headers=HEADERS).status_code, 404)

    def test_complete_schedule_is_atomic(self):
        client = self.login("nguyenvanan@example.com")
        body = {"date": "2026-12-24", "cost": "300000", "odo": "1"}
        self.assertEqual(client.post("/api/schedules/201/complete", json=body, headers=HEADERS).status_code, 409)
        before = client.get("/api/bootstrap").json
        self.assertEqual(before["schedules"][0]["status"], "pending")
        body["odo"] = "13000"
        self.assertEqual(client.post("/api/schedules/201/complete", json=body, headers=HEADERS).status_code, 201)
        after = client.get("/api/bootstrap").json
        self.assertEqual(after["schedules"][0]["status"], "completed")
        self.assertEqual(after["vehicles"][0]["odo"], 13000)
        self.assertEqual(len(after["history"]), len(before["history"]) + 1)
        self.assertEqual(client.post("/api/schedules/201/complete", json=body, headers=HEADERS).status_code, 409)


class CustomerTest(BaseCase):
    def create(self, **changes):
        data = {"name": "Đỗ Văn Ánh", "email": "anh@example.com", "phone": "0987 654 321",
                "address": "Hà Nội", "note": "=1+1", "password": "matkhau123"}
        return self.admin.post("/api/customers", json={**data, **changes}, headers=HEADERS)

    def test_search_filter_and_pagination(self):
        self.create()
        def names(query):
            return [item["name"] for item in self.admin.get(f"/api/customers?{query}").json["items"]]
        self.assertEqual(names("q=do van anh"), ["Đỗ Văn Ánh"])
        self.assertEqual(names("q=654 321"), ["Đỗ Văn Ánh"])
        self.assertEqual(names("q=%2B84987"), ["Đỗ Văn Ánh"])
        self.assertEqual(names("q=mazda"), ["Nguyễn Văn An"])
        self.assertEqual(names("q=100%25"), [])
        self.assertEqual(len(names("phone=missing")), 3)
        self.assertEqual(names("sort=spent&pageSize=1"), ["Nguyễn Văn An"])
        self.assertEqual(self.admin.get("/api/customers?page=99&pageSize=2").json["page"], 2)
        self.assertEqual(self.admin.get("/api/customers?sort=x").status_code, 400)

    def test_edit_lock_reset_delete(self):
        customer = self.create().json["id"]
        url = f"/api/customers/{customer}"
        client = self.login("anh@example.com", "matkhau123")
        self.assertNotIn("note", client.get("/api/bootstrap").json["user"])
        self.assertEqual(self.admin.put(url, json={"phone": ""}, headers=HEADERS).status_code, 400)
        self.assertEqual(self.admin.put(url, json={"phone": "0911111111"}, headers=HEADERS).json["phone"], "0911111111")
        self.admin.patch(f"{url}/status", json={"status": "locked"}, headers=HEADERS)
        self.assertIsNone(client.get("/api/bootstrap").json["user"])
        self.login("anh@example.com", "matkhau123", expect=403)
        self.admin.patch(f"{url}/status", json={"status": "active"}, headers=HEADERS)
        self.admin.post(f"{url}/password", json={"password": "matkhaumoi"}, headers=HEADERS)
        client = self.login("anh@example.com", "matkhaumoi")
        self.add_vehicle(client, JPEG)
        self.assertEqual(self.admin.get(url).json["customer"]["vehicleCount"], 1)
        self.assertEqual(self.admin.delete(url, headers=HEADERS).status_code, 200)
        self.assertEqual(self.images(), [])
        self.assertEqual(self.admin.get(url).status_code, 404)

    def test_customer_api_cannot_change_admins(self):
        self.assertEqual(self.admin.put("/api/customers/4", json={"name": "x"}, headers=HEADERS).status_code, 404)

    def test_last_admin_is_protected(self):
        self.assertEqual(self.admin.put("/api/users/4", json={"role": "owner"}, headers=HEADERS).status_code, 409)
        self.assertEqual(self.admin.delete("/api/users/4", headers=HEADERS).status_code, 409)

    def test_csv(self):
        self.create()
        text = self.admin.get("/api/customers/export.csv?q=anh").data.decode("utf-8-sig")
        self.assertIn("0987654321", text)
        self.assertIn("\"'=1+1\"", text)


class LegacyMigrationTest(BaseCase):
    def prepare(self):
        connection = sqlite3.connect(self.config.database_path)
        connection.execute("CREATE TABLE app_records (collection TEXT, record_id TEXT, data_json TEXT)")
        for collection, item in [
            ("users", {"id": 4, "name": "Admin", "email": "admin@pvmis.edu.vn", "role": "admin", "pass": "123456"}),
            ("users", {"id": 9, "name": "Cũ", "email": "cu@example.com", "role": "owner", "pass": "123456"}),
            ("vehicles", {"id": 1794907376675, "userId": 9, "name": "A", "plate": "B", "type": "Xe máy", "odo": "5", "image": "https://x/y.jpg"}),
            ("vehicles", {"id": 2, "userId": 77, "name": "Mồ côi", "plate": "B", "type": "Xe máy"}),
            ("schedules", {"id": 3, "vehicleId": 1794907376675, "serviceName": "S", "date": "2026-01-01", "status": "pending"}),
        ]:
            connection.execute("INSERT INTO app_records VALUES (?, ?, ?)", (collection, str(item["id"]), json.dumps(item)))
        connection.commit()
        connection.close()

    def test_moves_data_once_and_keeps_backup(self):
        data = self.login("cu@example.com").get("/api/bootstrap").json
        self.assertEqual([v["image"] for v in data["vehicles"]], ["https://x/y.jpg"])
        self.assertEqual(len(data["schedules"]), 1)
        response = self.login("cu@example.com").post("/api/schedules", headers=HEADERS, json={
            "vehicleId": "1794907376675", "serviceName": "Thay dầu", "date": "2026-12-30"})
        self.assertEqual(response.status_code, 201)  # mã cũ dạng mốc thời gian vẫn dùng được
        create_app(self.config)
        self.assertEqual(len(list(self.config.backup_dir.glob("*.db"))), 1)
        self.assertEqual(self.admin.get("/api/customers").json["total"], 1)


if __name__ == "__main__":
    unittest.main()
