---
bump: patch
---

## User

- Cài đặt giờ mở thành một hộp nổi ở giữa màn hình, không chiếm chỗ vùng tab nữa; đóng bằng nút X, phím Esc hoặc bấm ra ngoài
- Viền các ô nhập rõ hơn, dễ thấy ô cần điền
- Chữ "Xóa" trong menu thanh bên dễ đọc hơn trên nền tối
- Câu hỏi khi xóa loại tài khoản nói đúng theo số tài khoản (không còn "cả 0 tài khoản")
- Ô tên đăng nhập, mã 2FA và địa chỉ trang không còn gạch đỏ kiểm tra chính tả

## Developer

- SettingsScreen is now a modal `<dialog class="settings-dialog">` (header with close button, Esc and backdrop click close); App drops the 'settings' view and hides the tab page while it is open
- Input borders use --color-border-strong (>= 3:1); add --sidebar-danger and --radius-xs tokens (DESIGN.md updated)
- i18n: settings.close, confirm.deleteType plural forms (_zero/_one/_other), curly quotes
- spellCheck/autoComplete off on username, 2FA, tags, URL and address inputs; overscroll-behavior contain on dialogs; text-wrap balance on headings
- Record decision "settings as modal" in docs/quyet-dinh.md; update tabby-ui skill and docs/screenshots/ui-audit (UI-5)
