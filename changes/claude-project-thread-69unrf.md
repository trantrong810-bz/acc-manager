---
bump: minor
---

## User

- Mật khẩu chính khi tạo mới hoặc thay đổi phải gồm đúng 6 chữ số; ô nhập tối đa 6 ký tự.
- Mật khẩu cũ vẫn sử dụng được cho đến khi bạn thay đổi mật khẩu.
- Nhập sai mật khẩu 5 lần liên tiếp sẽ bị khóa trong 1 phút; 5 lần sai tiếp theo bị khóa 5 phút và mỗi 5 lần sai sau đó tiếp tục bị khóa 5 phút.
- Thời gian khóa vẫn được duy trì khi bạn tắt và mở lại ứng dụng.
- Nhập đúng mật khẩu sẽ đặt lại số lần nhập sai về 0.

## Developer

- `validateMasterPassword` now requires exactly 6 ASCII digits (`MASTER_PASSWORD_DIGITS`, `isMasterPassword`); unlock attempts keep the old length-only check so existing vaults still open.
- Vault retry policy: `retryDelayAfter(n)` = 60 s after 5 consecutive failures, 300 s after every further 5; counter and deadline persisted in settings (`vault.failures`, `vault.blockedUntil`), deadline clamped to now + 5 min if the clock moves back.
- LockScreen/SecurityScreen new-password fields: `inputMode="numeric"`, `maxLength={6}`; i18n texts updated. E2E master password is now `246813`; vault e2e waits up to 75 s.
- No Windows/DPAPI binding and no recovery code (owner decision 2026-12-19).
