# PVMIS: Quản lý bảo dưỡng phương tiện cá nhân

> Personal vehicle maintenance system built with Flask and SQLite, using a layered architecture.

Ứng dụng web giúp chủ xe theo dõi phương tiện, lịch bảo dưỡng và chi phí; quản trị viên quản lý khách hàng và dịch vụ.

**Phạm Minh Tâm** · Dự án nhóm · 11–12/2026

## Chức năng
- Đăng ký, đăng nhập, phân quyền **chủ xe** và **quản trị viên**
- Quản lý xe, tải ảnh xe, cập nhật số km
- Lập lịch bảo dưỡng, ghi lịch sử, báo cáo chi phí
- Quản trị khách hàng: tìm, lọc, khóa tài khoản, xuất CSV
- Giao diện song ngữ, chế độ sáng/tối

## Công nghệ
Python, Flask, SQLite, JavaScript · kiến trúc phân tầng: `presentation → services → repositories → infrastructure`

## Chạy thử
```bash
pip install -r requirements.txt
python app.py                             # http://127.0.0.1:5000
python -m unittest discover -s tests      # 18 test
```

Tài khoản mẫu (mật khẩu `123456`, chỉ dùng để chạy thử): quản trị viên `admin@pvmis.edu.vn`, chủ xe `nguyenvanan@example.com`.

Kiến trúc và danh sách API: [docs/CHI_TIET.md](docs/CHI_TIET.md)
