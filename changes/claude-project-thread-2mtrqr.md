---
bump: patch
---

## User

- Màn chính mới: thanh bên tối, các tài khoản đang mở xếp dọc ở mục "Đang mở" nên trang web cao hơn.
- Bấm Ctrl+K (kể cả khi đang gõ trong trang web) để tìm nhanh tài khoản theo ID, tên hoặc tên đăng nhập, và chạy lệnh như Khóa app, Bảo mật.
- Thanh trên cùng hiện tên tài khoản đang xem cạnh địa chỉ trang, kèm nút chép tên đăng nhập, mật khẩu, mã 2FA.
- MCP, Đo RAM, Bảo mật và Ngôn ngữ nằm trong nút Cài đặt ở góc dưới thanh bên.

## Developer

- UI wave UI-4a: Sidebar (dark .theme-sidebar, tree with nav-row, hover actions, outside-click/Esc closes menus), TabBar now a vertical tablist in the sidebar, AddressBar + CredentialBar in one toolbar, sidebar footer (RAM via formatMemory, lock, settings popover with MCP/RAM/Security/language), empty state
- New CommandPalette (Ctrl+K): combobox + listbox, open tabs and commands when empty, debounced searchAccounts, accent-insensitive command filter, arrow keys/Enter/Esc
- Ctrl+K from inside a tab page: before-input-event in src/main/index.ts (isPaletteShortcut in src/main/shortcuts.ts) sends IPC_EVENTS.shortcut; AppApi.onShortcut in preload/ipc-contract
- Inline sidebar search removed (replaced by the palette); app.title is now "Tabby"; old sidebar/tab/address CSS removed
- Tests updated (App, Sidebar, TabBar) and added (CommandPalette, shortcuts, formatMemory); e2e scripts open Settings before MCP/RAM/Security; ui-audit adds the settings menu state; screenshots in docs/screenshots/ui-4a/
