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
| 2026-12-18 | **Changelog** viết theo góc nhìn người dùng, tiếng Việt, và **luôn do ChatGPT soạn** (trên Chrome của chủ dự án) theo `docs/prompts/release-notes-chatgpt.md`; Claude chỉ đối chiếu rồi commit. |
| 2026-12-18 | **Tách hai file**: `CHANGELOG.md` cho dev (kỹ thuật, có số PR, ChatGPT soạn theo `docs/prompts/changelog-dev-chatgpt.md`) và `RELEASE_NOTES.md` cho người dùng (lời thường, ChatGPT soạn như trên). Thay cho quyết định "changelog góc nhìn người dùng" ở dòng trên. |
| 2026-12-18 | **Đánh phiên bản sau mỗi lần merge**: mỗi PR gộp vào `main` tăng số (trước `v0.1.0` tăng PATCH, sau đó `feat` tăng MINOR), gắn tag và tạo GitHub Release. Bắt đầu từ `v0.0.1`. Cách làm ở `docs/quy-dinh-git.md` mục 5. |
| 2026-12-18 | Claude **tự tạo và tự gộp PR**, không cần hỏi chủ dự án (điều kiện trong `docs/quy-dinh-git.md`). |
| 2026-12-18 | DeepSeek chạy **trên cloud**: khóa trong biến môi trường của environment, host `api.deepseek.com` được cho phép. Claude tự giao việc, chủ dự án chỉ xác nhận. |
| 2026-12-18 | **Ưu tiên làm trên máy chủ dự án** (Remote Control trong `D:\dev\tabby`), cloud là dự phòng; yêu cầu: điều khiển được từ điện thoại và đổi tài khoản Claude bất cứ lúc nào. |
| 2026-12-18 | Trước mỗi đợt (~1 ngày việc) Claude báo sẽ làm gì và chờ chủ dự án xác nhận. |
| 2026-12-18 | Chiến lược chia việc trong `docs/chien-luoc-ai.md` được áp dụng từ giai đoạn 1 (DeepSeek viết code, Claude kế hoạch/bảo mật/review). |
| 2026-12-18 | Dùng **`node:sqlite`** (có sẵn trong Electron 45) thay cho better-sqlite3: không phải build module native cho Windows, test chạy thẳng bằng Node. |
| 2026-12-18 | DeepSeek dùng **`deepseek-flash`** mặc định, mỗi task một lần gọi ngắn, không subagent; Claude viết sẵn test + chữ ký hàm để giữ chất lượng; ưu tiên chạy ngoài giờ cao điểm; báo chi phí mỗi đợt (`docs/chien-luoc-ai.md` mục 5a). |
| 2026-12-18 | DeepSeek được gọi **thẳng qua API** bằng `scripts/ds-task.mjs` (một lần gọi cho mỗi task, chỉ gửi đoạn kế hoạch + đúng file liên quan, tối đa 3 lần, trần 150.000 token/task), **không chạy qua agent Claude Code** nữa: đợt 2 chạy qua agent tốn ~11 triệu token cho 4 task. |
| 2026-12-18 | **Chỉ dùng `deepseek-flash`**, không dùng `deepseek-v4-pro` (chủ dự án chốt). Flash hỏng một task sau 3 lần gọi thì Claude làm nốt. |
| 2026-12-18 | MCP (đợt 6–7): Streamable HTTP **kiểu stateless** ở `127.0.0.1:47821` (đổi được), đường dẫn `/mcp`; token ngẫu nhiên 32 byte lưu trong SQLite, giữ qua các lần mở app, nút tạo lại vô hiệu mã cũ ngay. Chặn request có Host khác `127.0.0.1/localhost:<cổng>` và mọi Origin lạ (chống DNS rebinding và trang web gọi vào). |
| 2026-12-18 | Bật MCP **theo loại** (mặc định tắt); công tắc **từng tài khoản mặc định bật**, chỉ có tác dụng khi loại đã bật, dùng để tắt riêng. Tài khoản ngoài phạm vi trả "not found" như không tồn tại. |
| 2026-12-18 | Tool không trả `uid` (tên partition), cookie hay mật khẩu. Đọc chữ trang chạy trong **world riêng** (script của trang không can thiệp được), tối đa 20.000 ký tự, ghi rõ "nội dung không tin cậy". Hộp duyệt xóa là hộp thoại hệ thống của app, hỏi lần lượt, 60 giây tự Từ chối. Nhật ký chỉ thêm, che khóa nhạy cảm và chuỗi giống token. |
| 2026-12-18 | Claude Desktop kết nối qua cầu nối `npx mcp-remote` (đoạn cấu hình có sẵn trong màn MCP). Lệnh cầu nối riêng `Tabby.exe --mcp-stdio` dời sang đợt 8 (đóng gói). |
| 2026-12-18 | Tool `get_tab_screenshot` chỉ chụp tab **đang hiện** trên màn hình (Windows không chụp được trang đang ẩn; thử thì treo); tab ẩn trả lỗi rõ "gọi switch_tab trước". |
| 2026-12-18 | **Muse = muse.ai** (chủ dự án xác nhận). Việc agent cần làm với muse.ai: tạo ảnh/video và tải về. Chủ dự án muốn agent làm **ngay trên trang trong tab của từng tài khoản** (bấm, gõ, tải lên, chờ, tải về), **không qua API muse.ai**. Đợt 6–7 chưa làm thao tác trên trang; lớp tool MCP đã chừa chỗ: tool mới đi cùng đường lọc quyền (`visibleScope`), duyệt (`approve`) và nhật ký (`callTool`). Làm lúc nào (thêm đợt trong giai đoạn 1 hay ngay sau v0.1.0) chủ dự án chưa chọn. Việc agent làm trên Facebook chủ dự án sẽ lên kế hoạch sau. |
| 2026-12-18 | **Quy trình phát hành mới** (chủ dự án duyệt phương án `docs/plans/quy-trinh-phat-hanh.md`), thay ba dòng về changelog và đánh phiên bản ở trên: mỗi PR thêm fragment `changes/<nhánh>.md`; `npm run release` tăng version (theo `bump` cao nhất) và ghi `CHANGELOG.md` (lập trình viên) + `RELEASE_NOTES.md` (người dùng); không ai sửa tay. CI chạy `release:check`. Chi tiết: `docs/conventions/release-conventions.md`. |
| 2026-12-18 | Gộp PR bằng **merge commit** thay cho squash, để mã commit trong `CHANGELOG.md` vẫn đúng. Commit cuối của nhánh là `chore(release): <version>`. |
| 2026-12-18 | ChatGPT chỉ còn soạn mục `## User` của fragment (`docs/prompts/fragment-user-chatgpt.md`); Claude viết `## Developer`. Bỏ hai prompt soạn cả file changelog. |
| 2026-12-18 | `0.1.0` là bản đầu tiên theo quy trình mới (`npm run release -- --set-version 0.1.0`), không còn nghĩa "hết giai đoạn 1"; hết giai đoạn 1 là một bản minor kế tiếp, ghi rõ trong ghi chú phát hành. Mục `0.0.1` cũ giữ nội dung, đổi tiêu đề sang dạng `## 0.0.1 — 2026-12-18`. |
| 2026-12-18 | Phát hành: GitHub Releases của `trantrong810-bz/tabby`, **chỉ build Windows**, **publish thẳng** (không draft), electron-builder (NSIS) + electron-updater; chưa có chứng chỉ thì build bản chưa ký. Đóng gói `.exe` chuyển từ đợt 9 lên đợt R2; đợt 8 (`--mcp-stdio`) làm sau R1–R3. |
| 2026-12-18 | Đóng gói (đợt R2): `appId` `vn.trantrong.tabby`, tên `Tabby`, NSIS x64 cho phép chọn thư mục cài, cài theo người dùng (không cần quyền admin), gỡ cài không xoá dữ liệu. File cài `Tabby-Setup-<version>.exe`. `RELEASE_NOTES.md` đi kèm app (extraResources) cho màn "Có gì mới" ở R3. |
| 2026-12-18 | Workflow phát hành chạy lại được mà không tăng version: tag đã trỏ đúng commit mà release thiếu file thì build và đăng lại. Chưa có chứng chỉ ký số nên bản cài chưa ký, SmartScreen sẽ cảnh báo (More info → Run anyway). |
| 2026-12-18 | Tự cập nhật (đợt R3): electron-updater đọc GitHub Releases; kiểm tra lúc mở app và mỗi 6 giờ, **chỉ tải khi người dùng bấm "Cập nhật"**, cài khi khởi động lại; ghi chú hiện như chữ thường (bỏ HTML). Màn "Có gì mới" hiện một lần cho mỗi version, đọc `RELEASE_NOTES.md` đi kèm app; cài mới thì không hiện. |
| 2026-12-18 | Repo `trantrong810-bz/tabby` **chuyển sang public** (chủ dự án chọn) để electron-updater đọc được GitHub Releases mà không cần token. Không nhét token vào app (ai có file cài cũng lấy được). |
| 2026-12-18 | Claude Desktop nối vào app bằng cầu nối có sẵn `Tabby.exe --mcp-stdio` (đợt 8), thay cho `npx mcp-remote`: không cần Node.js, đoạn cấu hình không chứa token (cầu nối đọc token trong `data.db` trên máy, chỉ đọc). Claude Code vẫn nối HTTP trực tiếp kèm token. |
| 2026-12-18 | **Bắt đầu giai đoạn 2** (chủ dự án duyệt), 7 đợt theo `docs/giai-doan-2.md`. |
| 2026-12-18 | Kho mã hóa (GĐ 2 đợt 1): Argon2id (64 MiB, 3 lượt) bằng thư viện **`hash-wasm`** vì Electron dùng BoringSSL nên không có `crypto.argon2`; khóa dữ liệu ngẫu nhiên bọc bằng khóa từ mật khẩu chính (đổi mật khẩu không mã hóa lại dữ liệu). Từ lần sai thứ 5 liên tiếp, mỗi lần phải chờ 30 giây (thay bằng 1 phút / 5 phút từ 2026-12-19). |
| 2026-12-18 | Giao diện **không bao giờ nhận** mật khẩu hay khóa 2FA đã lưu: chỉ thấy cờ đã lưu; nút chép do main ghi clipboard và tự xóa sau 30 giây; mã 2FA (TOTP SHA1, 6 số, 30 giây) được hiện dưới thanh địa chỉ. Ghi chú và nhãn lưu chữ thường để tìm kiếm. |
| 2026-12-18 | App **khóa** lúc mở, khi bấm "Khóa app", khi Windows khóa màn hình hoặc ngủ, và khi máy không dùng quá N phút (mặc định 15, 0 = tắt, chỉnh ở màn Bảo mật). Khi khóa: trang web bị ẩn nhưng tab vẫn chạy để nhận tin, IPC dữ liệu và mọi tool MCP trả lỗi "đang khóa". Đợt 2 thêm PIN. |
| 2026-12-18 | **Token MCP lưu mã hóa**; server MCP chỉ chạy sau lần mở khóa đầu. Cầu nối `--mcp-stdio` đọc bản chữ thường chỉ có khi app đang chạy và đã mở khóa (xóa khi thoát; SQLite bật `secure_delete` để không sót trên đĩa). |
| 2026-12-18 | **Khóa tạm bằng PIN** (GĐ 2 đợt 2): có PIN thì nút "Khóa app", tự khóa, khóa màn hình Windows và máy ngủ chỉ khóa tạm: khóa dữ liệu vẫn trong bộ nhớ, tab vẫn chạy và nhận tin, nhưng giao diện, IPC dữ liệu và MCP bị chặn như khóa hẳn. Không có PIN thì khóa hẳn như đợt 1. Mở lại app luôn cần mật khẩu chính. |
| 2026-12-18 | Mở khóa tạm bằng PIN 6 số, bằng **3 tên đăng nhập khác nhau** đang có trong app (không phân biệt hoa thường, bỏ khoảng trắng hai đầu; chỉ khi bật và app có ít nhất 3 tên; mặc định bật, tắt ở màn Bảo mật), hoặc bằng mật khẩu chính. Sai PIN/3 tên cộng dồn **5 lần** → khóa hẳn, đòi mật khẩu chính. Đặt/đổi/bỏ PIN phải nhập mật khẩu chính; PIN lưu mã hóa bằng khóa dữ liệu. |
| 2026-12-18 | Chủ dự án: **tên hiển thị không bắt buộc**. Tài khoản được gọi bằng **ID** (số tự nhiên app tự cấp, tăng dần, xóa rồi cũng không cấp lại; SQLite `AUTOINCREMENT`, tài khoản cũ giữ ID). Tên hiện ở thanh bên, tab, hộp thoại, MCP (`name`): `ID (tên hiển thị) - tên đăng nhập`, bỏ phần trống (vd `12 - a@x.vn`, `12 (Shop A)`, `12`). Tìm kiếm gõ đúng ID cũng ra. |
| 2026-12-19 | Chủ dự án: **đổi tên app thành Tabby**, thay `acc-manager` ở mọi nơi (tên app, file cài, gói npm, mã định danh `vn.trantrong.tabby`, tài liệu, repo GitHub `tabby`, thư mục `D:\dev\tabby`). App đang dev chưa phát hành cho ai nên không cần giữ tương thích: dữ liệu mới ở `%APPDATA%\Tabby`, bản cũ AccManager gỡ và cài Tabby một lần. |
| 2026-12-19 | Mỗi bản phát hành trên GitHub có thêm **`Tabby-<version>-x64.msi`**, **`tabby-<version>-source.zip`** (`git archive` đúng commit phát hành) và **`CHECKSUMS.txt`** (SHA-256 của mọi file đính kèm). Giữ cả `.exe` (tự cập nhật) và `.msi`; bản MSI không tự cập nhật, chỉ báo có bản mới và mở link tải `.msi` (chủ dự án chọn cách 1). |
| 2026-12-19 | **Giảm kích cỡ file cài**: mọi thư viện gói vào `out/` (không chép `node_modules`), chỉ giữ ngôn ngữ Chromium `vi` + `en-US`, nén mức cao nhất. Chủ dự án muốn `.exe` **đầy đủ, cài offline** (không dùng bộ cài web tải thêm). Chromium nằm sẵn trong mỗi file cài; người dùng chỉ tải nó một lần, các lần tự cập nhật sau chỉ tải phần đã đổi (`.exe.blockmap`). Không chuyển sang WebView2 (phải viết lại app). |
| 2026-12-19 | App **có sẵn 2 loại tài khoản Facebook** (`https://www.facebook.com/`) **và Muse** (`https://muse.ai/`) ngay lần mở đầu (migration 5). Máy đã có loại cùng tên (không phân biệt hoa thường) thì không thêm trùng. Hai loại này sửa/xóa được như loại thường. |
| 2026-12-19 | **Mật khẩu chính đúng 6 chữ số** (chủ dự án). Không gắn thêm với tài khoản Windows, nên không cần mã khôi phục. Bù lại: sai 5 lần liên tiếp phải chờ 1 phút, thêm 5 lần sai nữa chờ 5 phút, sau đó mỗi 5 lần sai tiếp chờ 5 phút; bộ đếm nhớ cả khi tắt/mở app, đúng một lần thì về 0. Rủi ro đã báo: ai lấy được file dữ liệu có thể dò 6 số trong vài ngày. |
| 2026-12-19 | **Skill giao diện** `.claude/skills/tabby-ui/SKILL.md` (chủ dự án yêu cầu): phong cách Windows 11 tối giản, token màu/khoảng cách/bo góc trong `:root` của `styles.css` (code mới chỉ dùng token, code cũ đổi dần khi sửa), mẫu component, chữ vi/en, trợ năng, tự chụp ảnh kiểm tra. Không thêm thư viện UI/icon để file cài nhỏ. |

## Ngoài phạm vi
Giả mạo dấu vân tay trình duyệt, xoay IP, bot tự động thao tác hàng loạt để lách phát hiện của nền tảng.
