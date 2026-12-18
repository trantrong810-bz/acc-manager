---
bump: minor
---

## User

- Lần đầu mở app sau khi cập nhật, bạn cần tạo mật khẩu chính tối thiểu 8 ký tự.
- Mỗi lần mở app, bạn phải nhập mật khẩu chính để truy cập.
- Nếu quên mật khẩu chính, bạn không thể khôi phục mật khẩu và mã 2FA đã lưu.
- Sau 5 lần nhập sai mật khẩu chính liên tiếp, bạn phải chờ 30 giây mới được thử lại.
- Thông tin tài khoản có thêm các trường ghi chú, nhãn, mật khẩu và khóa 2FA.
- Khóa 2FA hỗ trợ nhập bằng chuỗi mã hoặc liên kết xác thực.
- Mật khẩu và khóa 2FA được mã hóa; app không hiển thị lại mật khẩu đã lưu.
- Khi mở tab tài khoản, bạn có thể sao chép tên đăng nhập, mật khẩu và mã 2FA gồm 6 số đang có hiệu lực.
- Mã 2FA hiển thị thời gian còn hiệu lực và có nút sao chép riêng.
- Thông tin đã sao chép sẽ tự động bị xóa khỏi clipboard sau 30 giây.
- Có thêm nút Khóa app trên thanh bên để khóa ứng dụng ngay lập tức.
- App tự khóa khi Windows bị khóa, máy chuyển sang chế độ ngủ hoặc không có hoạt động trong 15 phút.
- Khi app bị khóa, các tab vẫn chạy để nhận tin nhắn nhưng nội dung bị che và AI agent không thể điều khiển app.
- Có thêm màn hình Bảo mật để đổi mật khẩu chính và điều chỉnh thời gian tự khóa; đặt 0 để tắt tính năng này.
- Mã truy cập dành cho AI agent được bảo vệ an toàn hơn mà không cần cấu hình lại kết nối hiện có.
- Claude Desktop chỉ có thể điều khiển app khi app đang mở và đã được mở khóa.

## Developer

- Add `src/main/vault.ts`: Argon2id (hash-wasm, 64 MiB, 3 passes) wraps a random 32-byte data key; AES-256-GCM blobs `v1.<base64url>` with owner-bound AAD; 30 s delay from the 5th wrong try in a row
- Add `secrets.ts` (encrypted `password_enc`/`totp_enc` per account), `totp.ts` (RFC 6238), `clipboard.ts` (auto-clear after 30 s), `security.ts` (lock/unlock, idle auto-lock, lock on Windows lock-screen and suspend)
- DB migration 3: `accounts.notes`, `tags` (JSON), `password_enc`, `totp_enc`; `Account` gains `notes`, `tags`, `hasPassword`, `hasTotp`; SQLite `secure_delete` on
- IPC `vault:*`, `accounts:setSecrets|copy|totp`; every other channel throws `LockedError` while locked (`IPC_WHEN_LOCKED`); every MCP tool errors while locked (`ToolDeps.isLocked`)
- MCP token encrypted at rest (`mcp.tokenEnc`, migrated from the 0.4.x plaintext token); server starts after the first unlock; plaintext `mcp.token` for the stdio bridge only while running and unlocked
- Renderer: lock screen, credential bar, Security screen, account form fields (UI bodies by DeepSeek flash via `scripts/ds-task.mjs`)
- E2E `scripts/e2e/gd2-dot1-vault.mjs` (24 checks); older e2e pass the lock screen via `scripts/e2e/helpers.mjs` and run on Linux too
