# Đợt UI-2: ba hướng thiết kế mới

Bản mẫu tĩnh (dữ liệu giả, tiếng Việt, 1280×860; hộp thoại 520×520) cho 3 màn: màn chính, Cài đặt, hộp thoại thêm tài khoản. Mỗi hướng xử lý các vấn đề trong `docs/ra-soat-ui.md` (nhất là mục 8: chỗ đặt Cài đặt, nút khóa).

- Bản mẫu HTML: `mockups/` (mở trực tiếp bằng trình duyệt).
- Ảnh chụp: `screenshots/`.
- Bản xem trên canvas (riêng tư của chủ dự án): https://claude.ai/artifact/Tz4p1K5Ru7cGqTQ6hoAYo9

**Đã chọn (2026-12-19): hướng B "Than chì" (tab dọc) + tìm nhanh Ctrl+K của hướng C.** Ghi ở `docs/quyet-dinh.md`; tiếp theo đợt UI-3 dựng design system mới và cập nhật skill `tabby-ui`. Bản tiếng Anh và cỡ 900×600 sẽ kiểm tra trên giao diện thật ở UI-4/UI-5 (chữ lấy từ i18n).

## Bản chốt
`mockups/Chot-Main.html` (màn chính) và `mockups/Chot-CtrlK.html` (bảng tìm nhanh khi bấm Ctrl+K), chủ dự án xác nhận bằng ảnh 2026-12-19. Bảng Ctrl+K tìm tài khoản (`ID (tên) - tên đăng nhập`), lệnh và mục cài đặt; Enter mở, Esc đóng. Phím Ctrl N/Ctrl L trong bảng chỉ là đề xuất, chốt ở UI-3.

## A · Fluent sáng
Giống app Windows 11. Nền xám rất nhạt `#F3F3F3`, nội dung trắng, màu nhấn xanh `#0F6CBD`. Chữ Segoe UI Variable 14 px.
- Thanh bên trái: tìm (Ctrl F), nhóm theo loại (gập được, có số lượng), chấm trạng thái đang chạy/ngủ.
- Tab ngang phía trên trang web; thanh địa chỉ + nút chép tên đăng nhập/mật khẩu.
- Chân thanh bên: số tab đang chạy/ngủ, nút khóa và Cài đặt dạng biểu tượng.
- Cài đặt là trang riêng, menu mục bên trái.

## B · Than chì
Thanh bên tối `#1E2126`, nội dung sáng, màu nhấn xanh mòng két `#2F6F69`. Mật độ cao.
- Tab đang mở nằm dọc trong thanh bên (mục "Đang mở"), không có thanh tab ngang: trang web cao tối đa.
- Danh sách tài khoản bên dưới; khóa và Cài đặt ở chân thanh bên.
- Cài đặt có bảng cho MCP và phân quyền.

## C · Giấy và mực
Đen trắng `#1A1A1A` trên nền giấy `#FBFAF8`, một màu nhấn duy nhất cho hành động chính. Ít khung viền, nhiều khoảng trắng.
- Tìm nhanh mọi thứ bằng Ctrl+K (tài khoản, lệnh, cài đặt).
- Tab ngang phía trên; Cài đặt dùng thanh mục ngang ("Chung", "Tab và bộ nhớ", "Bảo mật", ...).

## Ghi chú
- Đã có design system "Lumen" trong tài khoản Claude nhưng không dùng: đó là nhận diện khác, không phải của Tabby.
- Dữ liệu trong mẫu là giả (tên tài khoản, số lượng).
