# Giai đoạn 1 · Đợt 2: Lưu dữ liệu, thêm/sửa/xóa loại và tài khoản

> **Dành cho agent thực hiện:** dùng `superpowers:subagent-driven-development` (hoặc `superpowers:executing-plans`) và `superpowers:test-driven-development`. Mỗi task một commit theo `docs/quy-dinh-git.md`, cuối commit có dòng `Co-Authored-By: DeepSeek V4 Pro <noreply@deepseek.com>`. Lệnh kiểm tra chuẩn phải xanh trước mỗi commit.
>
> **Không được sửa** (Claude đã viết, là hợp đồng): `src/shared/*`, `src/main/ipc.ts`, `src/main/app-url.ts`, `src/preload/index.ts`, `src/main/window-options.ts`, `src/renderer/src/env.d.ts`. Nếu thấy cần đổi, ghi vào báo cáo cuối, không tự sửa.

**Mục tiêu:** thêm, sửa, xóa (mềm) loại tài khoản và tài khoản; thanh bên dạng cây Loại → Tài khoản; tìm theo tên; dữ liệu còn sau khi tắt app.

**Đã có sẵn (đọc trước khi làm):**
- `src/shared/types.ts`: kiểu `AccountType`, `Account`, `NewAccountType`, `NewAccount`, patch.
- `src/shared/ipc-contract.ts`: interface `Repository` (main hiện thực), `AccApi` (renderer gọi qua `window.api`), `NotFoundError`, tên kênh `IPC`.
- `src/shared/validation.ts`: dữ liệu đã được kiểm tra và làm sạch **trước khi** tới `Repository` (trim, URL chuẩn hóa, màu chữ thường, username rỗng → null).
- `src/main/ipc.ts`: `registerIpc(ipcMain, repo, isTrustedUrl)`.
- `src/preload/index.ts`: đã expose `window.api`.

**Quyết định kỹ thuật:** dùng **`node:sqlite`** (`DatabaseSync`, có sẵn trong Electron 45 / Node 24 và Node 22) thay cho better-sqlite3, để không phải build module native cho Windows. Không cài better-sqlite3.

---

## Task 1: Mở database và migration (test trước)

File `src/main/db.ts`, test `src/main/db.test.ts` (môi trường node, dùng `':memory:'`).

- `openDatabase(file: string): DatabaseSync`: mở file, `PRAGMA foreign_keys = ON`, `PRAGMA journal_mode = WAL` (bỏ qua với `:memory:`), rồi `migrate(db)`.
- `migrate(db)`: dùng `PRAGMA user_version`. Mảng `MIGRATIONS` (mỗi phần tử là chuỗi SQL); chạy các migration có chỉ số ≥ user_version trong một transaction, cập nhật user_version. Migration 1 tạo đúng schema trong `docs/giai-doan-1.md` mục 5, **gồm cả** cột `mcp_enabled INTEGER NOT NULL DEFAULT 0` ở `account_types` và `accounts`, bảng `mcp_audit`, và index `accounts(type_id)`, `accounts(deleted_at)`.
- Test: sau `openDatabase(':memory:')` có 3 bảng và `user_version = 1`; gọi `migrate` lần nữa không lỗi, không đổi version; `foreign_keys` = 1.
- Commit: `feat(db): open sqlite database with versioned migrations`.

## Task 2: Repository cho loại tài khoản (test trước)

`createRepository(db: DatabaseSync): Repository` trong `src/main/db.ts` (hoặc `src/main/repository.ts` nếu dài hơn ~200 dòng).

- Ánh xạ cột snake_case ↔ thuộc tính camelCase; `mcp_enabled` → boolean.
- `updated_at` = `new Date().toISOString()` mỗi lần tạo/sửa/xóa.
- `createAccountType`: `sort_order` = max hiện có + 1.
- `listAccountTypes`: chỉ bản chưa xóa, sắp `sort_order, id`.
- `updateAccountType`: chỉ cập nhật trường có trong patch; ném `NotFoundError` nếu không có hoặc đã xóa.
- `removeAccountType`: trong một transaction, đặt `deleted_at` cho loại **và mọi tài khoản của nó**; ném `NotFoundError` nếu không có.
- Luôn dùng câu lệnh có tham số (`db.prepare(...).run(...)`), **không ghép chuỗi SQL** với dữ liệu.
- Test: tạo/list/sửa/xóa; xóa loại ẩn cả tài khoản của nó; sửa/xóa id không có ném `NotFoundError`.
- Commit: `feat(db): add account type repository with soft delete`.

## Task 3: Repository cho tài khoản + tìm kiếm (test trước)

- `createAccount`: kiểm tra loại tồn tại và chưa xóa (không thì `NotFoundError`); `uid = crypto.randomUUID()`; `sort_order` = max trong loại + 1.
- `listAccounts(typeId?)`, `updateAccount`, `removeAccount` (xóa mềm) giống quy tắc ở Task 2.
- `searchAccounts(query)`: query rỗng → `[]`. So khớp **không phân biệt hoa thường và dấu tiếng Việt** (chuẩn hóa NFD, bỏ dấu kết hợp, `đ/Đ` → `d`) trên `label` và `username`; chỉ bản chưa xóa và loại chưa xóa. Làm trong JS trên kết quả `listAccounts()` (tổng < 1000 bản ghi, không cần FTS). Đặt hàm chuẩn hóa ở `src/main/text.ts` + test riêng.
- Test: uid khác nhau và dạng UUID; tìm `"tai khoan"` ra `"Tài Khoản 1"`; tìm `"dung"` ra `"Dũng"`; tìm theo username; không ra bản đã xóa.
- Commit: `feat(db): add account repository with accent-insensitive search`.

## Task 4: Nối vào main

- `src/main/index.ts`: khi `app.whenReady()`: `const db = openDatabase(join(app.getPath('userData'), 'data.db'))`, `registerIpc(ipcMain, createRepository(db), (url) => isAppUrl(url, rendererUrl, rendererFile))` **trước** khi tạo cửa sổ. Đóng db ở `app.on('will-quit')`.
- Kiểm tra: `npm run build` xanh. Commit: `feat(main): persist data in sqlite and register ipc handlers`.

## Task 5: Dữ liệu ở renderer + thanh bên dạng cây (test trước)

- `src/renderer/src/hooks/useAccountData.ts`: nạp `listAccountTypes()` và `listAccounts()` từ `window.api`; trả `{ types, accounts, loading, error, reload }`. Gọi `reload()` sau mỗi thao tác thêm/sửa/xóa.
- `src/renderer/src/components/Sidebar.tsx`: thay nội dung thanh bên hiện tại.
  - Ô tìm kiếm trên cùng (`<input type="search">`, có nhãn truy cập được). Có chữ → gọi `searchAccounts` (debounce 200 ms) và hiện danh sách phẳng kết quả; rỗng → hiện cây.
  - Cây: mỗi loại một dòng (chấm màu nếu có `color`, tên, số tài khoản, nút thu/mở), dưới là tài khoản (label, username mờ nếu có). Bấm tài khoản → chọn (tô nền), báo lên `App` qua `onSelectAccount(account)`.
  - Không có loại nào → hiện `sidebar.empty` và nút "Thêm loại tài khoản".
  - Nút "+" cạnh tiêu đề để thêm loại; nút "+" trên mỗi dòng loại để thêm tài khoản vào loại đó; menu "⋯" trên mỗi dòng (Sửa, Xóa).
- `App.tsx`: vùng chính hiện `main.placeholder` khi chưa chọn; đã chọn thì hiện tên tài khoản, loại và câu `main.tabsComingSoon` (tab ở đợt 3).
- Test với `window.api` giả (`vi.fn`): hiện cây đúng nhóm; gõ tìm gọi `searchAccounts` và hiện kết quả; thu/mở; chọn tài khoản.
- Commit: `feat(ui): show account types and accounts as a searchable tree`.

## Task 6: Form thêm/sửa và xác nhận xóa (test trước)

- `components/Dialog.tsx`: hộp thoại dùng `<dialog>` (mở bằng `showModal()` trong effect; trong jsdom có thể cần polyfill nhỏ ở `test-setup.ts`), đóng bằng Esc hoặc nút Hủy, focus vào ô đầu tiên.
- `components/AccountTypeForm.tsx`: Tên, Trang chủ (URL), Màu (`<input type="color">`, có thể bỏ trống). Dùng cho thêm và sửa.
- `components/AccountForm.tsx`: Tên hiển thị, Tên đăng nhập (không bắt buộc), Loại (chỉ khi thêm; sửa thì không đổi được loại). **Không có ô mật khẩu** (giai đoạn 1 không lưu mật khẩu).
- `components/ConfirmDialog.tsx`: xác nhận xóa; xóa loại phải nói rõ "xóa cả N tài khoản trong loại".
- Lỗi từ main (Promise bị reject) hiện dưới form bằng chữ dễ hiểu theo `field` nếu tách được từ message (`name`, `homeUrl`, `color`, `label`, `username`), không thì câu chung `form.errorGeneric`.
- Không dùng `window.alert/confirm/prompt`.
- Test: thêm loại gọi `createAccountType` với đúng dữ liệu; sửa tài khoản gọi `updateAccount`; xóa loại hiện cảnh báo số tài khoản và chỉ gọi `removeAccountType` sau khi bấm Xóa; lỗi URL hiện dưới ô Trang chủ.
- Commit: `feat(ui): add forms to create, edit and delete types and accounts`.

## Task 7: Song ngữ cho chữ mới

- Thêm mọi chữ mới vào `vi.json` và `en.json` (test i18n hiện có bắt buộc 2 file cùng khóa). Gợi ý nhóm khóa: `sidebar.*`, `search.*`, `type.*`, `account.*`, `form.*`, `confirm.*`, `main.*`.
- Tiếng Việt tự nhiên, có dấu; tiếng Anh ngắn gọn.
- Không còn chuỗi cứng trong JSX (test i18n hiện có + review).
- Commit: `feat(i18n): translate account management screens`.

## Điều kiện xong đợt

- [ ] Lệnh kiểm tra chuẩn xanh.
- [ ] Chạy app: thêm loại "Facebook" (`https://www.facebook.com`) và "Muse" (`https://muse.ai`), thêm 3 tài khoản mỗi loại, sửa 1, xóa 1; tắt app mở lại thấy đúng dữ liệu; tìm "tai khoan" ra tài khoản có dấu.
- [ ] Không sửa file trong danh sách "Không được sửa".
- [ ] Báo cáo cuối: hash từng commit, chỗ lệch kế hoạch, việc chưa làm được.
