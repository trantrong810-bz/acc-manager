# GĐ 2 đợt 3: Thùng rác, chọn nhiều, kéo thả, 1000 tài khoản

Chủ dự án duyệt 2026-12-19 (thêm: tìm rồi chọn hết kết quả). Quyết định: `docs/quyet-dinh.md` (2026-12-19).

## Đã làm
- **Dữ liệu** (`src/main/repository.ts`): `removeAccounts`, `listTrash`, `restoreAccounts`, `restoreAccountType`, `purgeAccounts`, `purgeAccountType`, `emptyTrash`, `reorderAccounts`, `reorderAccountTypes`. Tìm theo ghi chú, nhãn qua `accountMatches` (`src/shared/text.ts`, dùng chung cho thanh bên).
- **Xóa vĩnh viễn**: IPC trả số đã xóa (giao diện không nhận uid); main xóa dữ liệu trang (`createPartitionCleaner` trong `src/main/partitions.ts`), thư mục sót dọn lúc mở app (`orphanPartitionDirs`).
- **Thanh bên** (`Sidebar.tsx`): ô lọc, "Chọn tất cả" kết quả, Ctrl/Shift+bấm, Ctrl+A, Esc, kéo thả, Alt+↑/↓, danh sách ảo (chỉ vẽ ~35 hàng của 1000).
- **Thùng rác** (`TrashDialog.tsx`): lọc, ô tick, Shift+bấm, chọn tất cả kết quả lọc, Khôi phục, Xóa vĩnh viễn, Dọn sạch.
- **Ctrl+K**: dòng "Chọn tất cả N kết quả trong thanh bên", lệnh "Thùng rác".

## Kiểm tra
- Unit/component test (repository, IPC, partitions, validation, Sidebar, TrashDialog, CommandPalette).
- E2E `scripts/e2e/gd2-dot3-trash.mjs`: 1000 tài khoản, cuộn hết danh sách khung hình ~16,6 ms (60 hình/giây), lọc + chọn 20 kết quả, xóa hàng loạt, khôi phục 3, xóa vĩnh viễn tài khoản đã mở tab và kiểm tra thư mục dữ liệu trang đã mất. Ảnh: `docs/screenshots/gd2-dot3/`.

## Chưa làm (cố ý)
- Kéo nhiều tài khoản cùng lúc, kéo sang loại khác.
- Thùng rác tự dọn sau N ngày.
