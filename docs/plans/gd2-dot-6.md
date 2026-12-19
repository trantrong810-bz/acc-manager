# GĐ 2 đợt 6: Tải file

Chủ dự án duyệt 2026-12-19, **chỉ làm phần tải file**: thông báo Windows, số tin chưa đọc và hỏi quyền theo tài khoản hoãn (`docs/to-do.md`). Quyết định: `docs/quyet-dinh.md` (2026-12-19).

## Đã làm

- **Tự lưu, không hỏi** (`src/main/downloads.ts`): mỗi session tài khoản (`persist:acc-<uid>`, gồm cả popup) gắn `will-download` một lần; lưu vào `Downloads\Tabby\` (`app.getPath('downloads')`), tên `ID_tên gốc` (ID tài khoản). Tên được làm sạch cho Windows (ký tự cấm, dấu chấm/khoảng trắng cuối, `CON`/`NUL`…, tối đa 180 ký tự); trùng với file có sẵn hoặc lượt đang tải thì thêm ` (1)`, ` (2)`.
- **Danh sách chung** (bảng `downloads`, migration 7): tài khoản (ID + tên hiển thị lúc tải), tên file, đường dẫn, **chỉ tên miền** trang tải (link tải hay chứa token nên không lưu), trạng thái, số byte, thời gian, cờ file chạy được. Giữ 200 dòng mới nhất (không xóa dòng đang tải). Tiến độ gửi giao diện tối đa 2 lần/giây (`downloads:changed`).
- **Thao tác**: tạm dừng, tiếp tục, hủy (Chromium xóa file dở), mở file, mở thư mục chứa file (file mất thì mở thư mục Tabby), bỏ khỏi danh sách (file giữ nguyên; đang tải thì hủy), bỏ các mục đã xong. Lượt đang tải lúc tắt app → "Lỗi" khi mở lại.
- **File chạy được** (`.exe`, `.msi`, `.bat`, `.cmd`, `.ps1`, `.vbs`, `.js`, `.lnk`, `.reg`, `.hta`, `.jar`, `.iso`…, theo danh sách của Chromium): dòng có nhãn "File chạy được"; mở phải xác nhận ở giao diện, và main cũng từ chối nếu không có `confirmed` (`ConfirmRequiredError`).
- **Giao diện**: nút Tải về ở chân thanh bên (số file đang tải ở góc), lệnh "Tải về" trong Ctrl+K, hộp modal như Thùng rác (`DownloadsDialog`). Không có mục Cài đặt.
- IPC mới (kiểm tra đầu vào bằng `validateId`/`validateBoolean`, bị chặn khi app khóa; tải vẫn chạy khi khóa): `downloads:list|pause|resume|cancel|open|showInFolder|remove|clear`.

## Kiểm tra

- Unit test: `downloads.test.ts` (tên file, trùng tên, file chạy được, tiến độ, tạm dừng/tiếp/hủy, xác nhận mở, file mất, 200 dòng, lượt dở sau khi tắt app), migration 7, IPC, `DownloadsDialog.test.tsx`, `useDownloads.test.ts`, `formatBytes`.
- E2E `scripts/e2e/gd2-dot6-downloads.mjs` (vi và en, thư mục tải tạm qua `TABBY_E2E_DOWNLOADS_DIR`, chỉ khi chạy từ mã nguồn): lưu đúng `ID_tên` không hiện hộp thoại, lần hai thành ` (1)`, số ở nút thanh bên, tạm dừng thì không tăng byte, tiếp tục, hủy xóa file dở, `.exe` phải xác nhận, tắt app giữa chừng thì thành "Lỗi". Ảnh: `docs/screenshots/gd2-dot6/`.

## Còn chờ

- Thử trên Windows thật: tải từ Facebook/muse.ai, mở file và mở thư mục bằng Explorer.
