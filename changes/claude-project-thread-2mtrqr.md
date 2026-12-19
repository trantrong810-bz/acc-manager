---
bump: patch
---

## User

- Cài đặt giờ là một trang riêng, chia mục ở bên trái: Chung (ngôn ngữ), Bảo mật, MCP cho AI, Đo RAM; bấm "Quay lại tab" để về
- Các hộp thoại thêm loại, thêm tài khoản, xác nhận xóa và màn khóa có giao diện mới, gọn và đồng bộ với thanh bên tối

## Developer

- Add SettingsScreen with left section nav; App view state 'tabs' | 'settings' replaces the temporary settings popover; palette commands open settings sections
- Restyle dialogs, forms, lock screen, Security, MCP and Metrics screens with Graphite tokens and shared classes; drop legacy CSS blocks
- i18n: settings.title, settings.general, settings.nav; remove sidebar.settings
- Screenshots in docs/screenshots/ui-4b/ (UI-4b)
