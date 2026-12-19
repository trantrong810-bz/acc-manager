---
bump: minor
---

## User

- Thêm Thùng rác: tài khoản và loại bị xóa nằm ở đây, khôi phục được, hoặc xóa vĩnh viễn (xóa luôn mật khẩu, mã 2FA và dữ liệu đăng nhập của trang)
- Chọn nhiều tài khoản bằng Ctrl+bấm, Shift+bấm hoặc Ctrl+A rồi xóa cùng lúc; trong Thùng rác cũng chọn nhiều để khôi phục hoặc xóa vĩnh viễn
- Ô lọc trong thanh bên tìm được theo ghi chú và nhãn, có nút "Chọn tất cả" kết quả; Ctrl+K cũng tìm theo ghi chú, nhãn và chọn được hết kết quả
- Kéo thả (hoặc Alt+↑/↓) để sắp xếp tài khoản trong một loại và sắp xếp các loại
- Danh sách 1000 tài khoản cuộn mượt

## Developer

- Repository: trash listing, bulk soft delete, restore (type comes back with the accounts deleted together), purge and empty trash returning uids, reorder accounts/types; shared `accountMatches` (id, label, username, notes, tags)
- IPC: new channels validated with `validateIdList`; purge channels wipe partition data via `createPartitionCleaner` and return only a count; startup sweep removes orphan `Partitions/acc-<uid>` folders
- Sidebar: flat windowed list (fixed 30 px rows), filter input, multi-select, HTML5 drag-and-drop and Alt+arrow reordering; selection bar in App
- TrashDialog modal; CommandPalette "select all results" item and Trash command; ConfirmDialog takes `confirmLabel`
- E2E `scripts/e2e/gd2-dot3-trash.mjs` (1000 accounts, scroll frame timing, purge removes partition folder)
