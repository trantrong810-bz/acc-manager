# Giai đoạn 2 · Đợt 2: Khóa tạm bằng PIN

> **Cách chạy (theo `docs/chien-luoc-ai.md` mục 5a):** Claude viết phần main/bảo mật, hợp đồng IPC, chữ vi/en, chú thích trong file khung và **test đang đỏ**. DeepSeek (`deepseek-flash`) chỉ viết thân 2 thành phần giao diện, mỗi task một lệnh `node scripts/ds-task.mjs`, tối đa 3 lần gọi; không xanh thì Claude làm nốt. Trần chi phí: 0,10 USD.
>
> **Không được sửa** (Claude viết): `src/shared/*`, `src/preload/index.ts`, `src/main/*`, `src/renderer/src/env.d.ts`, `test-api.ts`, `hooks/useVault.ts`, `App.tsx`, mọi `*.test.ts(x)`, `i18n/*.json`.

**Mục tiêu:** khóa app nhanh mà các tab vẫn chạy và nhận tin nhắn; mở lại bằng PIN 6 số hoặc 3 tên đăng nhập đã lưu (có thể tắt); sai 5 lần thì phải nhập mật khẩu chính. Thiết kế: `docs/giai-doan-2.md` mục 3 và đợt 2.

**Claude đã làm:**
- `src/main/vault.ts`: `verify(password)` kiểm tra mật khẩu chính mà không đổi trạng thái khóa (chung giới hạn sai 5 lần → chờ 30 giây).
- `src/main/security.ts`: trạng thái `pin` (khóa dữ liệu vẫn trong bộ nhớ, nhưng IPC, MCP và giao diện bị chặn như khi khóa). Có PIN thì "Khóa app", tự khóa, khóa màn hình Windows và máy ngủ đều vào `pin`; không có PIN thì khóa hẳn như đợt 1. PIN lưu mã hóa bằng khóa dữ liệu (`pin.enc`, AAD `pin`), so sánh không lộ thời gian. Mở bằng 3 tên: 3 tên khác nhau (không phân biệt hoa thường, bỏ khoảng trắng hai đầu), đều là tên đăng nhập của tài khoản đang có; chỉ dùng được khi bật và có ít nhất 3 tên. Sai PIN/3 tên cộng dồn 5 lần → khóa hẳn (xóa khóa khỏi bộ nhớ). Mật khẩu chính luôn mở được khóa tạm. Đặt/đổi/bỏ PIN cần mật khẩu chính.
- IPC: `vault:unlockPin`, `vault:unlockUsernames` (chạy được khi khóa), `vault:setPin`, `vault:clearPin`, `vault:setUsernameUnlock`; kiểm tra đầu vào `validatePin`, `validateUsernameAttempt`. `VaultStatus` thêm `pinSet`, `usernameUnlock`, `usernameUnlockAvailable`, `attemptsLeft`.
- Renderer: `App.tsx` đưa trạng thái `pin` vào `LockScreen` với `onUnlockPin`, `onUnlockUsernames`; chữ vi/en `lock.*`, `security.*`.

---

## Task 1: `LockScreen` thêm chế độ khóa tạm
`node scripts/ds-task.mjs --plan docs/plans/gd2-dot-2.md --task 1 --write src/renderer/src/components/LockScreen.tsx --read src/shared/types.ts,src/renderer/src/components/LockScreen.test.tsx,src/renderer/src/i18n/vi.json --test src/renderer/src/components/LockScreen.test.tsx`
- Giữ nguyên hành vi `setup` và `locked`. Thêm chế độ `pin` theo chú thích trong file khung.

## Task 2: `SecurityScreen` thêm mục PIN
`node scripts/ds-task.mjs --plan docs/plans/gd2-dot-2.md --task 2 --write src/renderer/src/components/SecurityScreen.tsx --read src/shared/types.ts,src/shared/ipc-contract.ts,src/renderer/src/components/SecurityScreen.test.tsx,src/renderer/src/i18n/vi.json --test src/renderer/src/components/SecurityScreen.test.tsx`
- Giữ nguyên form 1 và 2. Thêm form 3 và ô bật/tắt theo chú thích trong file khung.

## Task 3 (Claude): CSS, kiểm tra trên app thật, tài liệu
- E2E `scripts/e2e/gd2-dot2-pin.mjs` với thư mục dữ liệu tạm: đặt PIN, khóa → IPC và MCP từ chối nhưng tab vẫn sống, mở bằng PIN, mở bằng 3 tên, tắt đường 3 tên, sai 5 lần → phải nhập mật khẩu chính, `data.db` không chứa PIN chữ thường.
- `docs/quyet-dinh.md`, `docs/ke-hoach.md`, fragment, release.

## Điều kiện xong đợt
- [ ] Lệnh kiểm tra chuẩn xanh.
- [ ] E2E đợt 2 qua; e2e cũ vẫn qua.
- [ ] Báo cáo: ai viết gì, token và USD DeepSeek (số dư trước/sau), việc còn lại.
