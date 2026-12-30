# PVMIS – Quản lý bảo dưỡng phương tiện cá nhân

## Chạy trên Windows

```
venv\Scripts\python -m pip install -r requirements.txt
venv\Scripts\python app.py
```

Mở http://127.0.0.1:5000. Chạy test: `venv\Scripts\python -m unittest discover -s tests`

## Kiến trúc phân tầng (Layered Architecture)

```
Trình duyệt (templates/, static/js)
        │  HTTP/JSON
        ▼
pvmis/presentation     Route, phiên đăng nhập, phân quyền, đổi lỗi thành mã HTTP
        ▼
pvmis/services         Nghiệp vụ: khách hàng, tài khoản, phương tiện, bảo dưỡng
        ▼
pvmis/repositories     Câu lệnh SQL
        ▼
pvmis/infrastructure   SQLite, lưu file ảnh, băm mật khẩu, chuyển dữ liệu cũ

pvmis/domain           Thực thể, quy tắc kiểm tra dữ liệu, lỗi nghiệp vụ (dùng chung)
```

Quy ước:

- Mỗi tầng chỉ gọi tầng ngay dưới nó. Route không chứa SQL, service không biết HTTP.
- `domain` không phụ thuộc Flask hay SQLite.
- `pvmis/container.py` là nơi duy nhất tạo và nối các đối tượng của từng tầng.

Ví dụ khi thêm phương tiện: `vehicle_routes.create` đọc form và file → `VehicleService.create`
kiểm tra dữ liệu → `ImageStorage.save` lưu ảnh → `VehicleRepository.add` ghi SQLite.

Phía giao diện cũng tách lớp: `static/js/data` (gọi API, trạng thái), `core` (tiện ích, song ngữ),
`views` (từng màn hình).

## API chính

| Phương thức | Đường dẫn | Quyền |
|---|---|---|
| POST | `/api/auth/register`, `/login`, `/logout` | Mọi người |
| PUT | `/api/auth/profile`, `/api/auth/password` | Đã đăng nhập |
| POST, PUT, DELETE | `/api/vehicles` (multipart, trường `image`) | Chủ xe |
| PATCH | `/api/vehicles/<id>/odo` | Chủ xe |
| POST, PUT, DELETE | `/api/schedules`, `/api/schedules/<id>/complete`, `/api/history` | Chủ xe |
| GET, POST, PUT, DELETE | `/api/customers` (tìm, lọc, sắp xếp, phân trang) | Admin |
| PATCH, POST | `/api/customers/<id>/status`, `/api/customers/<id>/password` | Admin |
| GET | `/api/customers/export.csv` | Admin |
| POST, PUT, DELETE | `/api/users`, `/api/services` | Admin |

Mọi yêu cầu thay đổi dữ liệu phải có header `X-Requested-With: PVMIS`.

## Dữ liệu

- `instance/pvmis.db`: cơ sở dữ liệu. Lần chạy đầu sau nâng cấp, dữ liệu cũ (bảng `app_records`)
  tự chuyển sang các bảng `users`, `vehicles`, `schedules`, `history`, `services`.
- `instance/backups/`: bản sao cơ sở dữ liệu trước khi chuyển.
- `instance/uploads/vehicles/`: ảnh xe đã tải lên.
- `instance/secret_key`: khóa ký phiên đăng nhập. Không chia sẻ file này.

## Biến môi trường (không bắt buộc)

| Biến | Ý nghĩa |
|---|---|
| `PORT` | Cổng chạy, mặc định 5000 |
| `PVMIS_DEBUG=1` | Bật chế độ debug khi lập trình |
| `PVMIS_SECRET_KEY` | Khóa ký phiên khi triển khai |
| `PVMIS_SECURE_COOKIE=1` | Bật khi chạy qua HTTPS |
| `PVMIS_INSTANCE_DIR` | Thư mục chứa dữ liệu |
