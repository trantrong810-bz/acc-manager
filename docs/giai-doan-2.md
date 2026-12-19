# Giai đoạn 2: Bản dùng được

Bắt đầu 2026-12-18 (chủ dự án duyệt). Ước lượng ~2 tuần. Kết thúc bằng một tuần chủ dự án dùng thật.
Quy định chung như giai đoạn 1: trước mỗi đợt Claude báo tóm tắt và chờ xác nhận; DeepSeek chỉ dùng `deepseek-flash` qua `scripts/ds-task.mjs` (trần 0,10 USD/đợt); mỗi đợt một PR theo `docs/conventions/release-conventions.md`.

## 1. Tiêu chí hoàn thành

1. Mở app phải nhập mã PIN 6 số (mật khẩu duy nhất, từ 2026-12-19 bỏ mật khẩu chính); mật khẩu, 2FA, token MCP lưu mã hóa; khóa tạm bằng PIN.
2. 20–40 tài khoản "luôn chạy" nhận tin nhắn trên máy 16 GB; máy 8 GB dùng chế độ luân phiên mà không treo.
3. Quản lý 1000 tài khoản mượt: tìm theo tên/nhãn/ghi chú, Thùng rác, chọn nhiều, kéo thả.
4. Chủ dự án dùng thật 1 tuần không mất phiên đăng nhập, không mất dữ liệu.

## 2. Các đợt

| Đợt | Nội dung | Ghi chú |
|---|---|---|
| 1 | Mật khẩu chính, kho mã hóa (Argon2id + AES-256-GCM); lưu mật khẩu, 2FA, ghi chú, nhãn; nút chép (clipboard tự xóa 30 giây); tự khóa; mã hóa token MCP | `docs/plans/gd2-dot-1.md` |
| 2 | Khóa tạm PIN 6 số; mở bằng PIN hoặc 3 tên đăng nhập (có công tắc tắt); sai 5 lần → mật khẩu chính; MCP khóa theo | Tự khóa của đợt 1 chuyển sang PIN khi đã đặt PIN |
| 3 | Thùng rác (khôi phục, xóa vĩnh viễn), chọn nhiều, kéo thả sắp xếp, tìm theo nhãn/ghi chú, danh sách 1000 tài khoản (ảo hóa) | Xong (0.12.0), `docs/plans/gd2-dot-3.md` |
| 4 | Ngủ tab sau X phút, đóng sau Y phút, trần RAM, ghim "luôn chạy", chế độ luân phiên | Xong (0.13.0), `docs/plans/gd2-dot-4.md`; mặc định chỉnh lại khi có số đo RAM 10/20/40 tab |
| 5 | Chế độ lưới 4–9 ô | **Hoãn** (chủ dự án, 2026-12-19): xem xét lại sau. Phần đã làm dở: `docs/plans/wip/gd2-dot5-grid-wip.patch` |
| 6 | Tải file: tự lưu vào `Downloads\Tabby\` tên `ID_tên gốc`, một danh sách tải chung | Xong (0.14.0), `docs/plans/gd2-dot-6.md`. Chủ dự án 2026-12-19: chỉ làm phần tải file; thông báo Windows, số tin chưa đọc, hỏi quyền theo tài khoản **hoãn** (`docs/to-do.md`) |
| 7 | Nhật ký MCP giữ 90 ngày; hướng dẫn thử `docs/huong-dan-thu-gd2.md`; rà soát cuối giai đoạn `docs/ra-soat-gd2.md` | Xong (0.14.1). Chờ chủ dự án thử và dùng thật 1 tuần |

Song ngữ vi/en đã có từ giai đoạn 1; mọi chữ mới thêm cả hai file.

## 3. Thiết kế bảo mật (đợt 1)

- **Khóa:** mật khẩu chính → Argon2id (thư viện `hash-wasm`, 64 MiB, 3 lượt, muối 16 byte; Electron dùng BoringSSL nên không có `crypto.argon2`) → khóa bọc → mở khóa dữ liệu ngẫu nhiên 32 byte (AES-256-GCM). Đổi mật khẩu chính chỉ bọc lại khóa dữ liệu. Không lưu mật khẩu chính hay bản băm của nó.
- **Bản mã:** `v1.` + base64url(iv 12 | tag 16 | dữ liệu), "associated data" ghi chủ của bí mật (`account:<uid>:password`, `account:<uid>:totp`, `mcp:token`), nên chép bản mã sang tài khoản khác không giải được.
- **Mật khẩu chính:** đúng 6 chữ số (từ 2026-12-19). **Sai mật khẩu:** sai 5 lần liên tiếp chờ 1 phút, thêm 5 lần sai chờ 5 phút, sau đó mỗi 5 lần sai chờ 5 phút; bộ đếm lưu đĩa nên tắt/mở app không xóa được.
- **Khóa app:** lúc mở app, khi bấm "Khóa app", khi Windows khóa màn hình hoặc ngủ, và khi máy không dùng quá N phút (mặc định 15, 0 = tắt). Khi khóa: xóa khóa khỏi bộ nhớ, ẩn trang web (tab vẫn chạy để nhận tin), mọi kênh IPC dữ liệu và mọi tool MCP trả lỗi "đang khóa", xóa clipboard nếu còn bí mật vừa chép.
- **Giao diện không bao giờ nhận mật khẩu hay khóa 2FA:** chỉ nhận cờ `hasPassword`/`hasTotp`; nút chép do main ghi clipboard; mã 2FA (6 số, đổi mỗi 30 giây) được hiện.
- **Ghi chú, nhãn** lưu chữ thường để tìm kiếm được (đợt 3). Không nên ghi bí mật vào ghi chú.
- **Token MCP:** lưu mã hóa (`mcp.tokenEnc`). Server MCP chỉ chạy sau lần mở khóa đầu. Cầu nối `--mcp-stdio` không có mật khẩu chính, nên app ghi bản chữ thường `mcp.token` khi đang chạy và đã mở khóa, xóa khi thoát (và khi mở app nếu lần trước bị tắt ngang).
- **Quên mật khẩu chính:** không lấy lại được mật khẩu/2FA đã lưu (màn tạo mật khẩu nói rõ). Sao lưu mã hóa ở giai đoạn 4.
