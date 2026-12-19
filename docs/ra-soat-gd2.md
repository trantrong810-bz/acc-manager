# Rà soát cuối giai đoạn 2

Ngày 2026-12-19, đợt 7. Người rà soát: Claude. Phạm vi: những gì giai đoạn 2 thêm vào, tới bản 0.14.0 (đợt 1–4, 6, làm mới giao diện UI-1…UI-5), ưu tiên phần bảo mật. Đợt 5 (lưới) và phần thông báo/quyền của đợt 6 đã hoãn nên không rà. Rà soát giai đoạn 1: `docs/ra-soat-gd1.md`.

## 1. Sửa trong đợt này

| Vấn đề | Hậu quả | Cách sửa | Kiểm tra |
|---|---|---|---|
| Nhật ký MCP (`mcp_audit`) không giới hạn (rủi ro mở từ `docs/ra-soat-gd1.md`). | Dùng lâu thì `data.db` lớn dần, chậm dần. | `AuditLog.prune()` xóa dòng cũ hơn 90 ngày, chạy lúc mở app và mỗi ngày (`src/main/index.ts`). Không có cách xóa một dòng chọn riêng: agent hay giao diện không xóa được dấu vết. Màn MCP ghi "Chỉ giữ 90 ngày gần nhất". | `src/main/mcp/audit.test.ts` (91 ngày bị xóa, đúng 90 ngày giữ lại), `McpAuditLog.test.tsx`. |

## 2. Đã rà, không thấy lỗi

**Kho mã hóa, mật khẩu chính** (`vault.ts`, `secrets.ts`, đợt 1)
- Argon2id 64 MiB, 3 lượt, muối 16 byte → khóa bọc → khóa dữ liệu ngẫu nhiên 32 byte, AES-256-GCM, iv ngẫu nhiên mỗi lần. "Associated data" gắn bản mã với chủ của nó (tài khoản, `mcp:token`, `pin`), nên chép bản mã sang chỗ khác không giải được.
- Không lưu mật khẩu chính hay bản băm của nó. Khóa dữ liệu và khóa bọc được ghi đè bằng 0 khi khóa app hoặc dùng xong.
- Bộ đếm sai mật khẩu lưu trong `settings`, nên tắt/mở app không xóa được thời gian chờ.
- SQLite bật `secure_delete`: bí mật đã xóa không còn sót trên đĩa.

**Giao diện không thấy bí mật** (`security.ts`, `ipc.ts`, `clipboard.ts`)
- IPC chỉ trả cờ `hasPassword`/`hasTotp`. Nút chép do main ghi clipboard và tự xóa sau 30 giây (chỉ xóa nếu clipboard vẫn còn đúng thứ vừa chép). Khóa app thì xóa ngay (cùng điều kiện).
- Khi khóa (hẳn hoặc tạm), mọi kênh IPC dữ liệu trả `LockedError`, chỉ các kênh mở khóa và cập nhật app chạy được (`IPC_WHEN_LOCKED`). Mọi tool MCP cũng trả "đang khóa".

**PIN** (`security.ts`, đợt 2)
- PIN lưu mã hóa bằng khóa dữ liệu; đặt, đổi, bỏ PIN phải nhập mật khẩu chính. So PIN không lộ thời gian (3 tên đăng nhập so bằng tập hợp, đủ vì kẻ đoán phải ở ngay trước màn khóa và chỉ có 5 lần). Sai cộng dồn 5 lần → khóa hẳn, xóa khóa dữ liệu khỏi bộ nhớ.
- Mở lại app luôn đòi mật khẩu chính (PIN chỉ có tác dụng khi app đang chạy).

**Thùng rác, xóa vĩnh viễn** (`repository.ts`, `partitions.ts`, đợt 3)
- Xóa vĩnh viễn xóa dòng dữ liệu (cả mật khẩu, 2FA) và dữ liệu trang web của partition. Thư mục còn sót (Windows giữ file) được dọn lúc mở app sau; bỏ qua nếu không còn tài khoản nào để không xóa nhầm khi mất `data.db`. MCP không có quyền xóa vĩnh viễn.

**Ngủ/đóng tab** (`freeze.ts`, `lifecycle.ts`, `tabs.ts`, đợt 4)
- Đóng băng dùng `webContents.debugger` (CDP) chỉ với lệnh `Page.setWebLifecycleState`, `HeapProfiler.collectGarbage`; hàng đợi theo trang giữ đúng thứ tự ngủ/đánh thức. MCP đọc trang ngủ thì tự đánh thức, trang đã đóng thì báo lỗi rõ.
- Biến môi trường e2e (`TABBY_E2E_*`) chỉ có tác dụng khi chạy từ mã nguồn (`app.isPackaged` = false), bản cài bỏ qua.

**Tải file** (`downloads.ts`, đợt 6)
- Tên file từ trang được làm sạch (bỏ đường dẫn, ký tự cấm, tên dành riêng của Windows, giới hạn độ dài) nên trang không ghi được ra ngoài `Downloads\Tabby`. Không ghi đè file có sẵn.
- Chỉ lưu tên miền của link tải, không lưu cả link (hay chứa token).
- File chạy được: giao diện hỏi lại, và main cũng từ chối mở nếu thiếu xác nhận. Đường dẫn mở lấy từ dữ liệu của main theo id, giao diện không truyền đường dẫn.

**Giao diện mới** (UI-1…UI-5): chỉ đổi `src/renderer/`, không thêm kênh IPC hay thư viện chạy lúc runtime; chữ hiển thị qua React (không có `dangerouslySetInnerHTML`).

## 3. Rủi ro còn lại

| Rủi ro | Mức | Khi nào xử lý |
|---|---|---|
| Mật khẩu chính chỉ 6 chữ số (chủ dự án chọn). Ai lấy được `data.db` có thể dò 1 triệu tổ hợp ngoài app; Argon2id 64 MiB làm chậm nhưng vẫn trong vài ngày với máy mạnh. Thời gian chờ khi sai chỉ chặn dò trong app. | Trung bình | Đã báo, chủ dự án chấp nhận (`docs/quyet-dinh.md` 2026-12-19). Xem lại khi làm đồng bộ Google Drive (file rời máy). |
| Khi khóa tạm bằng PIN, khóa dữ liệu vẫn trong bộ nhớ (để tab chạy tiếp). Ai có quyền đọc bộ nhớ tiến trình trên máy thì lấy được. | Thấp | Chấp nhận: cần quyền trên máy. |
| Trang web có thể tự tải nhiều file liên tục vào `Downloads\Tabby` (không hỏi). File không tự chạy, file chạy được phải xác nhận mới mở. | Thấp | Nếu gặp thực tế: giới hạn số lượt tải tự động mỗi phút cho một tài khoản. |
| Chưa kiểm trên Windows thật rằng file tải về có "Mark of the Web" (Windows cảnh báo khi chạy file tải từ mạng). Electron dùng phần tải của Chromium nên nhiều khả năng có. | Thấp | Chủ dự án thử mục 7 của `docs/huong-dan-thu-gd2.md`: chuột phải file `.exe` đã tải → Properties, có ô "Unblock" là có. |
| Quyền trang web (thông báo, camera, micro, vị trí) vẫn bị từ chối hết, nên Facebook không báo tin qua Windows. | Chức năng | Phần hoãn của đợt 6 (`docs/to-do.md`). |
| Bản cài chưa ký số, fuse `RunAsNode` còn bật (từ giai đoạn 1). | Thấp | GĐ 4, cùng lúc ký số. |
| Mặc định trần RAM 50% và luân phiên 5 phút chưa dựa trên số đo thật. | Chức năng | Khi có số đo 10/20/40 tab (`docs/huong-dan-thu-gd2.md` mục 6). |
| Agent có thể bị câu lừa (prompt injection) trong chữ đọc từ trang (từ giai đoạn 1). | Trung bình khi có tool thao tác trang | Khi bàn tool thao tác trên trang. |

## 4. Kết luận

Code giai đoạn 2 (phần không hoãn) đã đủ. Giai đoạn 2 coi là xong khi chủ dự án làm theo `docs/huong-dan-thu-gd2.md`, gửi số đo RAM và dùng thật 1 tuần không mất phiên hay dữ liệu.
