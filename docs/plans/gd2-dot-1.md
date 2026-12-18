# Giai đoạn 2 · Đợt 1: Mật khẩu chính và kho mã hóa

> **Cách chạy (theo `docs/chien-luoc-ai.md` mục 5a):** Claude viết toàn bộ phần main/bảo mật, hợp đồng IPC, chữ vi/en, file khung và **test đang đỏ**. DeepSeek (`deepseek-flash`) chỉ viết thân 4 thành phần giao diện, mỗi task một lệnh `node scripts/ds-task.mjs`, tối đa 3 lần gọi; không xanh thì Claude làm nốt. Trần chi phí: 0,10 USD.
>
> **Không được sửa** (Claude viết): `src/shared/*`, `src/preload/index.ts`, `src/main/*`, `src/renderer/src/env.d.ts`, `test-api.ts`, `hooks/useVault.ts`, `App.tsx`, mọi `*.test.ts(x)`, `i18n/*.json`, `form-error.ts`.

**Mục tiêu:** mở app phải nhập mật khẩu chính (lần đầu thì tạo); lưu mật khẩu, khóa 2FA, ghi chú, nhãn cho từng tài khoản; chép tên/mật khẩu/mã 2FA ngay dưới thanh địa chỉ; tự khóa; token MCP lưu mã hóa. Thiết kế: `docs/giai-doan-2.md` mục 3.

**Claude đã làm:**
- `src/main/vault.ts` (Argon2id + AES-256-GCM, chờ 30 giây sau 5 lần sai), `secrets.ts` (mã hóa theo tài khoản), `totp.ts` (RFC 6238), `clipboard.ts` (tự xóa 30 giây), `security.ts` (khóa/mở, tự khóa theo thời gian rảnh của máy), nối trong `index.ts` (khóa khi Windows khóa màn hình hoặc ngủ).
- DB phiên bản 3: cột `notes`, `tags`, `password_enc`, `totp_enc`. `Account` có thêm `notes`, `tags`, `hasPassword`, `hasTotp`.
- IPC: `vault:*`, `accounts:setSecrets|copy|totp`; mọi kênh khác trả `LockedError` khi đang khóa (`IPC_WHEN_LOCKED`). Tool MCP trả lỗi khi khóa. Token MCP mã hóa (`mcp/controller.ts`), cầu nối stdio báo "chưa mở khóa".
- Argon2id bằng `hash-wasm` (WebAssembly): `crypto.argon2` của Node không có trong Electron (BoringSSL). Đã đối chiếu kết quả với `crypto.argon2Sync` của Node 24: giống nhau, ~0,27 giây cho 64 MiB × 3 lượt.
- Renderer: `useVault`, `App.tsx` (màn khóa trước, nút "Bảo mật", "Khóa app", thanh chép dưới thanh địa chỉ), chữ vi/en `lock.*`, `credentials.*`, `security.*`, `form.*`.

---

## Task 1: `LockScreen`
`node scripts/ds-task.mjs --plan docs/plans/gd2-dot-1.md --task 1 --write src/renderer/src/components/LockScreen.tsx --read src/shared/types.ts,src/renderer/src/components/LockScreen.test.tsx,src/renderer/src/i18n/vi.json --test src/renderer/src/components/LockScreen.test.tsx`
- Theo chú thích trong file khung. Đếm ngược bằng `setInterval` 1 giây, dọn khi unmount.

## Task 2: `CredentialBar`
`node scripts/ds-task.mjs --plan docs/plans/gd2-dot-1.md --task 2 --write src/renderer/src/components/CredentialBar.tsx --read src/shared/types.ts,src/shared/ipc-contract.ts,src/renderer/src/components/CredentialBar.test.tsx,src/renderer/src/i18n/vi.json --test src/renderer/src/components/CredentialBar.test.tsx`
- Theo chú thích trong file khung.

## Task 3: `SecurityScreen`
`node scripts/ds-task.mjs --plan docs/plans/gd2-dot-1.md --task 3 --write src/renderer/src/components/SecurityScreen.tsx --read src/shared/types.ts,src/shared/ipc-contract.ts,src/renderer/src/components/SecurityScreen.test.tsx,src/renderer/src/i18n/vi.json --test src/renderer/src/components/SecurityScreen.test.tsx`
- Theo chú thích trong file khung.

## Task 4: `AccountForm` thêm ghi chú, nhãn, mật khẩu, 2FA
`node scripts/ds-task.mjs --plan docs/plans/gd2-dot-1.md --task 4 --write src/renderer/src/components/AccountForm.tsx --read src/shared/types.ts,src/shared/ipc-contract.ts,src/shared/validation.ts,src/renderer/src/components/forms.test.tsx,src/renderer/src/components/form-error.ts,src/renderer/src/i18n/vi.json --test src/renderer/src/components/forms.test.tsx`
- Thêm sau ô tên đăng nhập: `<textarea>` nhãn t('form.notes') (maxLength 5000); ô nhãn t('form.tags') (chữ, tách bằng dấu phẩy: `split(',')`, cắt khoảng trắng, bỏ rỗng); ô `type="password"` nhãn t('form.password') (autoComplete="new-password"); ô chữ nhãn t('form.totpSecret') (autoComplete="off"). Lỗi dưới từng ô dùng `fieldError('notes' | 'tags' | 'password' | 'totpSecret')`.
- Sửa tài khoản: `account.hasPassword` → dưới ô mật khẩu hiện `<p className="hint">{t('form.passwordSaved')}</p>` và checkbox nhãn t('form.clearPassword'); `account.hasTotp` → tương tự với t('form.totpSaved'), t('form.clearTotp').
- Lưu: (1) ô 2FA không rỗng thì chạy `validateTotpSecret` (import từ `../../../shared/validation`) trước; lỗi → `setError({ field: 'totpSecret' })`, không gọi API. (2) `createAccount({ typeId, label, username, notes, tags })` hoặc `updateAccount(id, { label, username, notes, tags })`. (3) Dựng patch bí mật: ô mật khẩu có chữ → `password: <ô>`; không có chữ mà tick xóa → `password: null`; tương tự `totpSecret` (gửi nguyên chữ người dùng gõ, main chuẩn hóa). Patch có khóa nào thì gọi `setAccountSecrets(id của tài khoản vừa tạo/sửa, patch)`. (4) `onDone()`.

## Task 5 (Claude): CSS, kiểm tra trên app thật, tài liệu
- Kiểu cho `.lock-screen`, `.lock-form`, `.credential-bar`, `.totp-code`, `.security-screen`, `.hint`.
- E2E (`scripts/e2e/gd2-dot1-vault.mjs`) với thư mục dữ liệu tạm: tạo mật khẩu chính, thêm tài khoản có mật khẩu + 2FA, kiểm tra `data.db` không chứa mật khẩu/khóa 2FA/token MCP chữ thường khi app đã tắt, khóa → IPC và MCP từ chối, mở lại bằng mật khẩu đúng, sai 5 lần thì phải chờ. Sửa các e2e cũ để tạo mật khẩu chính trước.
- `docs/quyet-dinh.md`, `docs/ke-hoach.md`, fragment, release.

## Điều kiện xong đợt
- [ ] Lệnh kiểm tra chuẩn xanh.
- [ ] E2E đợt 1 qua; e2e cũ vẫn qua.
- [ ] Báo cáo: ai viết gì, token và USD DeepSeek (số dư trước/sau), việc còn lại.
