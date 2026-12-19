---
bump: minor
---

## User

- File tải từ mọi tab tự lưu vào thư mục Downloads\Tabby, không cần chọn nơi lưu; tên file bắt đầu bằng ID tài khoản (ví dụ 12_hoadon.pdf), trùng tên thì thêm (1), (2)
- Nút Tải về ở chân thanh bên mở một danh sách chung cho mọi tab: xem tài khoản và trang đã tải, tạm dừng, tiếp tục, hủy, mở file hoặc mở thư mục chứa file
- File chạy được (.exe, .msi, .bat…) được đánh dấu và phải xác nhận trước khi mở
- Bỏ một dòng khỏi danh sách tải không xóa file trên máy

## Developer

- Add `src/main/downloads.ts` (DownloadManager): `will-download` per account session, save path `Downloads\Tabby\<accountId>_<sanitized name>` with ` (n)` suffix, dangerous-extension flag, progress publish throttled to 500 ms
- Migration 7: `downloads` table (keeps newest 200 rows, stores only the host of the download URL); downloads left running at quit become `interrupted`
- IPC `downloads:list|pause|resume|cancel|open|showInFolder|remove|clear` + event `downloads:changed`; `open` requires `confirmed` for executables (`ConfirmRequiredError`)
- Renderer: `DownloadsDialog`, `useDownloads`, `formatBytes`, sidebar footer button with active count, Ctrl+K command
- E2E `scripts/e2e/gd2-dot6-downloads.mjs` (`TABBY_E2E_DOWNLOADS_DIR` only when not packaged)
- Batch 6 scope reduced by owner to downloads only; notifications, unread counts and per-account permission prompts deferred (`docs/to-do.md`)
