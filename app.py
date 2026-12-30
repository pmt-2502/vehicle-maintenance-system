"""Điểm khởi chạy PVMIS.

    python app.py            -> chạy trên máy (http://127.0.0.1:5000)
    gunicorn app:app         -> chạy trên máy chủ
"""
import os

from pvmis import create_app

app = create_app()

if __name__ == "__main__":
    app.run(
        port=int(os.environ.get("PORT", "5000")),
        debug=os.environ.get("PVMIS_DEBUG") == "1",
    )
