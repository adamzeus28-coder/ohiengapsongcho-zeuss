# Baccarat Worker + Trycloudflare (Full)

## Cấu trúc
- `wrangler.toml`: Cấu hình Worker, `[assets]` `./public`, biến môi trường `ADMIN_USER`, `ADMIN_PASS`, `MASTER_KEY_SECRET`.
- `package.json`: Scripts `dev`, `tunnel`, `deploy`.
- `src/worker.js`: Thuật toán dự đoán, đối soát, AES-256-GCM, HMAC helper, quản lý key/token, reset thiết bị, gia hạn key, xóa lịch sử đối soát.
- `public/index.html`: Key Gate, bảng cầu Big Road, bộ lọc (`Tất cả`, `01–15`, `C01–C10`, `C11–C22`, `Cầu mạnh / Lót Hoà`), tìm kiếm, PiP nổi, modal đối soát, xuất CSV, thoát key.
- `public/taokey.html`: Đăng nhập `zeuss` / `cskhzeuss9`, tạo key theo tên miền/thời hạn/giới hạn thiết bị, gia hạn `+1 ngày`, `Reset TB`, khóa key, xóa lịch sử đối soát.

## Chạy với Trycloudflare
```bash
npm install
npm run dev
# Terminal 2:
npm run tunnel
```
