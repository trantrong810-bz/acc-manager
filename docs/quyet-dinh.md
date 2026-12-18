# Các quyết định đã chốt

Nguồn đúng nhất của dự án. Thêm quyết định mới ở cuối, kèm ngày.

| Ngày | Quyết định |
|---|---|
| 2026-12-17 | Chỉ lập kế hoạch, chưa xây app. |
| 2026-12-17 | Muse = trang web **muse.ai**, dùng trên trình duyệt. |
| 2026-12-17 | Máy dùng: Windows 11, RAM 8–16 GB. |
| 2026-12-17 | Quy mô: 20–40 tài khoản chạy cùng lúc; tổng < 1000 tài khoản, phần còn lại chỉ mở khi bấm. |
| 2026-12-17 | Cần đồng bộ khi dùng trên máy Windows khác. |
| 2026-12-17 | Giao diện tiếng Việt và tiếng Anh. |
| 2026-12-18 | Đồng bộ qua **Google Drive**. |
| 2026-12-18 | Mỗi tài khoản chỉ mở trên một máy tại một thời điểm (khóa theo máy). |
| 2026-12-18 | Máy 8 GB: chấp nhận tin nhắn đến chậm vài phút (chế độ luân phiên). |
| 2026-12-18 | Đồng bộ = **shared folder Google Drive**: trên mỗi máy dán link thư mục vào app + đăng nhập Google một lần (Drive API, scope `drive.file`). Không cần cài Google Drive for desktop. Dữ liệu mã hóa trước khi rời máy. |
| 2026-12-18 | Tab ngủ sau **X phút** (chỉnh trong Cài đặt, mặc định 20, tối đa 3 tháng, có thể riêng từng tài khoản). Tab đóng sau **Y phút** (mặc định 60, luôn lớn hơn X). |
| 2026-12-18 | Chọn **Electron** thay cho WebView2 (đề xuất ban đầu). Partition `persist:<ID>` cho từng tài khoản. |
| 2026-12-18 | Xóa = chuyển vào **Thùng rác**, khôi phục được; chỉ xóa vĩnh viễn từ Thùng rác (có xác nhận). Xóa loại tài khoản đưa cả loại và tài khoản của nó vào Thùng rác. Thùng rác được đồng bộ. |
| 2026-12-18 | **Chọn nhiều** tài khoản (ô tick, Ctrl/Shift + bấm, Chọn tất cả) để xóa hàng loạt; trong Thùng rác chọn nhiều để khôi phục/xóa vĩnh viễn. |
| 2026-12-18 | **Khóa tạm bằng PIN 6 số**. Mở khóa bằng PIN hoặc nhập đúng 3 tên đăng nhập đã lưu (không phân biệt hoa thường, không tính Thùng rác). Có công tắc tắt cách mở bằng 3 tên. Sai 5 lần → cần mật khẩu chính. Khởi động lại app luôn cần mật khẩu chính. |
| 2026-12-18 | **Đã bỏ** tùy chọn "chỉ mở một tài khoản tại một thời điểm". |
| 2026-12-18 | Thêm **MCP server** để Claude và AI agent khác điều khiển app, làm ngay trong **giai đoạn 1**: quản lý loại/tài khoản, mở/đóng/chuyển tab, đọc chữ và ảnh chụp trang. Tắt mặc định, bật theo loại/tài khoản, không lộ cookie/mật khẩu, xóa phải duyệt, có nhật ký, khóa theo PIN (GĐ 2). Thao tác trên trang (bấm, gõ) để sau. Giai đoạn 1 thành ~9–10 ngày. |
| 2026-12-18 | Toàn bộ tài liệu lưu trong repo này để tiếp tục được từ bất kỳ tài khoản Claude nào. |
| 2026-12-18 | Theo **quy định Git chuyên nghiệp** trong `docs/quy-dinh-git.md` (nhánh `<loại>/<mô-tả>`, Conventional Commits, PR squash, CI, SemVer). |
| 2026-12-18 | **Changelog** viết theo góc nhìn người dùng, tiếng Việt, và **luôn do ChatGPT soạn** (trên Chrome của chủ dự án) theo `docs/prompts/changelog-chatgpt.md`; Claude chỉ đối chiếu rồi commit. |
| 2026-12-18 | Claude **tự tạo và tự gộp PR**, không cần hỏi chủ dự án (điều kiện trong `docs/quy-dinh-git.md`). |
| 2026-12-18 | DeepSeek chạy **trên cloud**: khóa trong biến môi trường của environment, host `api.deepseek.com` được cho phép. Claude tự giao việc, chủ dự án chỉ xác nhận. |
| 2026-12-18 | **Ưu tiên làm trên máy chủ dự án** (Remote Control trong `D:\dev\acc-manager`), cloud là dự phòng; yêu cầu: điều khiển được từ điện thoại và đổi tài khoản Claude bất cứ lúc nào. |
| 2026-12-18 | Trước mỗi đợt (~1 ngày việc) Claude báo sẽ làm gì và chờ chủ dự án xác nhận. |
| 2026-12-18 | Chiến lược chia việc trong `docs/chien-luoc-ai.md` được áp dụng từ giai đoạn 1 (DeepSeek viết code, Claude kế hoạch/bảo mật/review). |
| 2026-12-18 | Dùng **`node:sqlite`** (có sẵn trong Electron 45) thay cho better-sqlite3: không phải build module native cho Windows, test chạy thẳng bằng Node. |
| 2026-12-18 | DeepSeek dùng **`deepseek-flash`** mặc định, mỗi task một lần gọi ngắn, không subagent; Claude viết sẵn test + chữ ký hàm để giữ chất lượng; ưu tiên chạy ngoài giờ cao điểm; báo chi phí mỗi đợt (`docs/chien-luoc-ai.md` mục 5a). |
| 2026-12-18 | DeepSeek được gọi **thẳng qua API** bằng `scripts/ds-task.mjs` (một lần gọi cho mỗi task, chỉ gửi đoạn kế hoạch + đúng file liên quan, tối đa 3 lần, trần 150.000 token/task), **không chạy qua agent Claude Code** nữa: đợt 2 chạy qua agent tốn ~11 triệu token cho 4 task. |
| 2026-12-18 | **Chỉ dùng `deepseek-flash`**, không dùng `deepseek-v4-pro` (chủ dự án chốt). Flash hỏng một task sau 3 lần gọi thì Claude làm nốt. |

## Ngoài phạm vi
Giả mạo dấu vân tay trình duyệt, xoay IP, bot tự động thao tác hàng loạt để lách phát hiện của nền tảng.
