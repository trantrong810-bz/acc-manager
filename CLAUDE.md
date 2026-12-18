# CLAUDE.md — hướng dẫn tiếp tục dự án acc-manager

Đọc file này trước khi làm bất cứ việc gì trong repo.

## Dự án là gì
App desktop **Windows 11** để đăng nhập và dùng song song nhiều tài khoản web (mỗi loại < 100 tài khoản, tổng < 1000; 20–40 tài khoản chạy cùng lúc để nhận tin nhắn). Ví dụ: 10 tài khoản Facebook và 100 tài khoản muse.ai cùng mở mà không xung đột.

## Trạng thái hiện tại (2026-12-18)
- **Chỉ lập kế hoạch, chưa xây.** Chủ dự án đã nói rõ "Lên kế hoạch thôi. Chưa xây". Không viết code app cho tới khi chủ dự án đồng ý bắt đầu giai đoạn 1.
- Kế hoạch đã chốt, không còn câu hỏi mở. Bước tiếp theo: chủ dự án duyệt để bắt đầu **giai đoạn 1 (bản mẫu + MCP, ~9–10 ngày)**.

## Đọc gì
1. `docs/quyet-dinh.md` — quyết định đã chốt. Đây là nguồn đúng nhất; nếu khác với ke-hoach.md thì theo file này.
2. `docs/ke-hoach.md` — kế hoạch chi tiết.
3. `docs/yeu-cau-goc.md` — lời của chủ dự án.
4. `docs/giai-doan-1.md` — kế hoạch chi tiết giai đoạn 1 (bản mẫu): tiêu chí hoàn thành, phạm vi, dữ liệu, việc theo ngày, cách đo RAM.
5. `docs/chien-luoc-ai.md` — chia việc Claude / DeepSeek, Superpowers, code-graph; danh sách file chỉ Claude được sửa (đang chờ duyệt).
6. `docs/quy-dinh-git.md` — quy định nhánh, commit, PR, phiên bản, changelog. Bắt buộc theo.
7. `docs/prompts/changelog-chatgpt.md` — prompt soạn changelog bằng ChatGPT.

## Tóm tắt kỹ thuật đã chốt
- **Electron** (React + Node.js), đóng gói `.exe` bằng electron-builder, tự cập nhật.
- Mỗi tài khoản = một `WebContentsView` với partition riêng `persist:<accountId>`; popup/OAuth ép mở trong cùng partition.
- SQLite (better-sqlite3) cho dữ liệu quản lý; mật khẩu/2FA mã hóa AES-256-GCM, khóa từ mật khẩu chính bằng Argon2id.
- Tab ngủ sau X phút (mặc định 20, tối đa 3 tháng), đóng sau Y phút (mặc định 60, luôn > X) hoặc khi vượt trần RAM; chế độ luân phiên trên máy 8 GB.
- Đồng bộ qua **shared folder Google Drive** (dán link + đăng nhập Google một lần, scope `drive.file`, không cần Drive for desktop), mã hóa trước khi rời máy; mỗi tài khoản chỉ mở trên một máy tại một thời điểm.
- Thùng rác có khôi phục; chọn nhiều để xóa/khôi phục hàng loạt.
- Khóa tạm bằng PIN 6 số; mở bằng PIN hoặc nhập đúng 3 tên đăng nhập đã lưu (có thể tắt); sai 5 lần → mật khẩu chính.
- Giao diện tiếng Việt + tiếng Anh (i18next).
- MCP server trên 127.0.0.1 (token) cho Claude/AI agent: quản lý, tab, đọc trang; tắt mặc định, bật theo loại/tài khoản, không lộ cookie/mật khẩu, xóa phải duyệt, có nhật ký. Thao tác trên trang để sau.

## Ngoài phạm vi (cố ý)
Giả mạo dấu vân tay trình duyệt, xoay IP, bot tự động hóa để lách phát hiện của nền tảng.

## Quy ước làm việc
- Trao đổi với chủ dự án bằng **tiếng Việt**.
- Ghi mọi quyết định mới vào `docs/quyet-dinh.md` (kèm ngày) và cập nhật `docs/ke-hoach.md` cho khớp, rồi commit.
- Thư mục làm việc trên máy chủ dự án: `D:\dev\acc-manager`.
- **Mọi tài liệu phải nằm trong repo này** (đồng bộ với `D:\dev\acc-manager`), để chủ dự án tiếp tục được bằng bất kỳ tài khoản Claude nào. Không để tài liệu chỉ ở nơi khác.
- Git theo `docs/quy-dinh-git.md`. Changelog (`CHANGELOG.md`) luôn soạn bằng ChatGPT theo prompt trong `docs/prompts/`.
- Không bao giờ commit `.env` hay khóa API (`DEEPSEEK_API_KEY` nằm trong `D:\dev\acc-manager\.env`, đã có trong `.gitignore`).
