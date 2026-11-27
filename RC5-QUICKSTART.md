# H2T Retro Arcade 5.0 RC5 — Premium Pixel UI

## Cài mới trên MacBook (Node 22+ và Docker Desktop)

1. Giải nén vào thư mục mới, ví dụ `h2t-rc5/h2t-retro`.
2. Nếu RC4 đang dùng cổng 8091, vào thư mục RC4 và chạy `docker compose stop arcade`. Không xóa volume. Hoặc đổi `ARCADE_PORT=8092` trong `.env` RC5 để chạy song song.
3. Trong thư mục RC5, chạy:

```sh
npm run setup
npm run doctor
docker compose -p h2t-retro-rc5 up -d --build
```

4. Mở `http://localhost:8091`. Tài khoản `admin@example.com`; xem mật khẩu **trên máy của bạn** bằng `grep '^ADMIN_PASSWORD=' .env`. Không gửi mật khẩu hoặc file `.env` cho người khác.
5. Khi PostgreSQL mới được khởi tạo, server tự tạo admin với thông tin trong `.env`. Tài khoản đã tồn tại không bị ghi đè, kể cả mật khẩu. Không dùng lại mật khẩu đã từng chia sẻ.

```sh
TEST_URL=http://localhost:8091 npm run test:smoke
TEST_URL=http://localhost:8091 npm run test:admin
```

Để kiểm tra đầy đủ Docker và HTTP bằng runtime checker với project RC5 riêng:

```sh
COMPOSE_PROJECT_NAME=h2t-retro-rc5 TEST_URL=http://localhost:8091 npm run test:runtime
```

Nếu dùng cổng 8092, thay 8091 trong URL. Compose internal port luôn là 8080. Trình kiểm tra admin tạo session ngắn để xác nhận quyền, đăng xuất và kiểm tra session hết hiệu lực; không in mật khẩu/token.

## UI
- H2T Pixel Arcade là font bitmap vector tự tạo, nhúng WOFF2 trực tiếp vào CSS, dùng offline, hỗ trợ chữ hoa, số và ký tự tiếng Việt dạng dựng sẵn. Nội dung và nút vẫn dùng system font.
- Header public và menu Tiện ích/Quản trị giữ riêng; admin chỉ hiển thị sau khi server xác nhận role.
- Hero dùng tên, cover và mô tả thực từ thư viện. Khi thiếu ảnh bìa vẫn dùng placeholder cũ, không kèm artwork thương mại.
- Font và giao diện mới được đưa vào PWA shell cache RC5.

## Giới hạn
Không kèm ROM thương mại hoặc bộ WASM đầy đủ. Cần kiểm thử Docker và đăng nhập thực tế RC5 trên MacBook, cùng game/thiết bị thực. Dữ liệu mới của RC5 nằm trong project volume riêng. Để quay lại RC4: dừng RC5 bằng `docker compose -p h2t-retro-rc5 stop arcade` rồi khởi động lại RC4 trong thư mục cũ. Không dùng `down -v`.
