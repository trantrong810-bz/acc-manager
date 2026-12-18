# Giai đoạn 1: Bản mẫu (kế hoạch chi tiết)

Cập nhật: 2026-12-18 · Trạng thái: **chỉ là kế hoạch, chưa bắt đầu xây**. Chủ dự án phải đồng ý thì mới bắt đầu.

Giai đoạn 1 chỉ nhằm chứng minh hai điều trước khi đầu tư tiếp:

1. Nhiều tài khoản cùng một trang (Facebook, muse.ai) mở song song trong một app mà **không đè phiên đăng nhập của nhau**, và vẫn còn đăng nhập sau khi tắt rồi mở lại app.
2. **RAM thật** trên máy 8 GB và 16 GB khi chạy 10, 20 và 40 tab, để chốt con số cho chế độ ngủ tab và luân phiên ở giai đoạn 2.
3. **Claude và các AI agent khác điều khiển được app qua MCP** (quản lý tài khoản, mở/đóng tab, đọc trang), với các chốt an toàn ngay từ đầu.

Thời gian ước lượng: khoảng 9–10 ngày làm việc (thêm 2–3 ngày cho MCP), cộng 1–2 vòng chủ dự án chạy thử trên Windows.

## 1. Tiêu chí hoàn thành (Kiểm tra 1)

Giai đoạn 1 xong khi chủ dự án tự làm được các bước sau trên máy Windows 11 của mình:

- [ ] Cài app từ file `.exe`, mở lên thấy giao diện tiếng Việt, đổi được sang tiếng Anh.
- [ ] Tạo loại tài khoản "Facebook" (trang chủ `https://www.facebook.com`) và "Muse" (`https://muse.ai`).
- [ ] Thêm 10 tài khoản Facebook, đăng nhập từng tài khoản trong tab của nó.
- [ ] Mở cả 10 tab cùng lúc, chuyển qua lại: mỗi tab vẫn đúng tài khoản của nó, không tab nào bị đăng xuất.
- [ ] Tắt app, mở lại, bấm vào từng tài khoản: vẫn còn đăng nhập.
- [ ] Bấm "Đăng nhập bằng Google/Facebook" trên một trang: popup mở trong đúng tài khoản đó.
- [ ] Màn hình đo RAM hiện tổng RAM app đang dùng và RAM từng tab; xuất được kết quả ra file CSV để gửi lại.
- [ ] Bật MCP trong Cài đặt, kết nối Claude Desktop hoặc Claude Code theo hướng dẫn, rồi nhờ Claude: liệt kê tài khoản, mở tab của 3 tài khoản, đọc chữ trên một tab. Claude không thấy tài khoản thuộc loại chưa bật MCP.
- [ ] Nhờ Claude xóa một tài khoản: app hiện hộp duyệt, bấm Từ chối thì không xóa; mọi lệnh có trong nhật ký MCP.

Không có trong tiêu chí: mã hóa, PIN, đồng bộ, thùng rác (giao diện), chọn nhiều, MCP thao tác trên trang (bấm, gõ). Những phần này thuộc giai đoạn sau.

## 2. Phạm vi

| Có trong giai đoạn 1 | Để sang giai đoạn sau |
|---|---|
| Thêm, sửa, xóa loại tài khoản và tài khoản (xóa tạm thời là xóa mềm, chưa có giao diện Thùng rác) | Giao diện Thùng rác, khôi phục, chọn nhiều (GĐ 2) |
| Cây Loại → Tài khoản ở thanh bên, tìm theo tên | Kéo thả sắp xếp, nhãn, ghi chú (GĐ 2) |
| Mở tài khoản thành tab, partition riêng `persist:acc-<id>` | Chế độ lưới 4–9 ô (GĐ 2) |
| Thanh địa chỉ, lùi, tiến, tải lại; popup và cửa sổ OAuth trong cùng partition | Tải file, thông báo Windows, số tin chưa đọc (GĐ 2) |
| Đóng tab thủ công (giải phóng RAM, giữ đăng nhập) | Tự ngủ sau X phút, tự đóng sau Y phút, trần RAM, luân phiên (GĐ 2) |
| Màn hình đo RAM + xuất CSV | |
| Khung i18next với 2 file `vi.json`, `en.json` | Dịch đầy đủ mọi màn hình (làm dần mỗi giai đoạn) |
| Lưu tên đăng nhập dạng chữ thường (chưa có mật khẩu) | Mật khẩu chính, mã hóa mật khẩu/2FA, khóa PIN (GĐ 2) |
| File cài `.exe` (NSIS), chưa ký số, tự đăng lên GitHub Releases sau mỗi lần merge (đợt R2); báo bản cập nhật, tải khi người dùng đồng ý, cài khi khởi động lại; màn "Có gì mới" (đợt R3) | Đồng bộ Google Drive (GĐ 3), ký số (GĐ 4) |
| MCP: quản lý loại/tài khoản, mở/đóng/chuyển tab, đọc chữ và ảnh chụp trang, đọc số đo RAM | MCP thao tác trên trang (bấm, gõ, gửi), đếm tin chưa đọc, cho tab ngủ (khi có tính năng ngủ tab ở GĐ 2) |
| Chốt an toàn MCP: tắt mặc định, bật theo loại/tài khoản, duyệt hành động xóa, nhật ký | Khóa MCP khi app khóa PIN (GĐ 2, khi có PIN) |

Lý do chưa lưu mật khẩu ở giai đoạn 1: bản mẫu chưa có mã hóa, nên **không nhập mật khẩu vào app**. Anh đăng nhập trực tiếp trên trang web trong tab, và phiên được giữ bằng cookie của partition.

## 3. Công nghệ và phiên bản (kiểm tra trên npm ngày 2026-12-18)

| Thành phần | Phiên bản | Dùng để |
|---|---|---|
| Electron | 45.x | Khung app, Chromium nhúng |
| electron-vite | 6.x | Build main, preload, renderer |
| React + TypeScript | 19.x / 7.x | Giao diện |
| `node:sqlite` (có sẵn trong Electron) | — | Lưu loại và tài khoản (thay better-sqlite3, quyết định 2026-12-18) |
| i18next | 27.x | Song ngữ |
| electron-builder | 26.x | Đóng gói NSIS `.exe` |
| @modelcontextprotocol/sdk | 1.x | MCP server trong app |

Phiên bản cụ thể được khóa trong `package-lock.json` khi bắt đầu.

## 4. Cấu trúc thư mục dự kiến

```
acc-manager/
  docs/                      tài liệu (file này, ke-hoach.md, quyet-dinh.md…)
  src/
    main/                    tiến trình chính (Node)
      index.ts               khởi động app, cửa sổ chính
      db.ts                  SQLite: tạo bảng, truy vấn
      tabs.ts                quản lý WebContentsView theo tài khoản
      partitions.ts          tạo/xóa partition, chặn popup lạc partition
      metrics.ts             đo RAM (app.getAppMetrics) + xuất CSV
      mcp/server.ts          MCP server (Streamable HTTP trên 127.0.0.1)
      mcp/tools.ts           định nghĩa tool, kiểm tra quyền theo loại/tài khoản
      mcp/approval.ts        hộp duyệt hành động nguy hiểm
      mcp/audit.ts           nhật ký MCP
      ipc.ts                 kênh IPC giữa giao diện và main
    preload/index.ts         API an toàn cho giao diện (contextBridge)
    renderer/                giao diện React
      components/Sidebar.tsx, TabBar.tsx, AddressBar.tsx, AccountForm.tsx, MetricsPanel.tsx, McpSettings.tsx
      i18n/vi.json, en.json
  electron-builder.yml
  package.json
```

## 5. Dữ liệu (SQLite, file `%APPDATA%\acc-manager\data.db`)

```sql
CREATE TABLE account_types (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  home_url    TEXT NOT NULL,
  color       TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  deleted_at  TEXT,               -- xóa mềm, phục vụ Thùng rác ở GĐ 2
  updated_at  TEXT NOT NULL       -- phục vụ đồng bộ ở GĐ 3
);

CREATE TABLE accounts (
  id          INTEGER PRIMARY KEY,
  type_id     INTEGER NOT NULL REFERENCES account_types(id),
  uid         TEXT NOT NULL UNIQUE, -- mã ngẫu nhiên, dùng làm tên partition và khi đồng bộ
  label       TEXT NOT NULL,        -- tên hiển thị
  username    TEXT,                 -- tên đăng nhập (chưa có mật khẩu ở GĐ 1)
  sort_order  INTEGER NOT NULL DEFAULT 0,
  deleted_at  TEXT,
  updated_at  TEXT NOT NULL
);

-- Cột bật MCP: thêm vào cả hai bảng trên
--   mcp_enabled INTEGER NOT NULL DEFAULT 0
-- Tài khoản dùng MCP khi: loại của nó bật, và bản thân tài khoản không bị tắt riêng.

CREATE TABLE mcp_audit (
  id          INTEGER PRIMARY KEY,
  at          TEXT NOT NULL,
  client      TEXT,                 -- tên agent tự khai (vd "claude-code")
  tool        TEXT NOT NULL,
  args_json   TEXT NOT NULL,        -- tham số, đã che các trường nhạy cảm
  result      TEXT NOT NULL         -- ok / denied / rejected_by_user / error
);
```

Partition của tài khoản là `persist:acc-<uid>`. Dùng `uid` ngẫu nhiên thay vì `id` số để khi đồng bộ sang máy khác không bị trùng.

## 6. Cách ly tài khoản: các điểm phải làm đúng

1. Mỗi tab là một `WebContentsView` tạo với `webPreferences.partition = 'persist:acc-<uid>'`, `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`.
2. `setWindowOpenHandler` trên mỗi tab: popup (kể cả cửa sổ "Đăng nhập bằng Google") được mở bằng cửa sổ mới **dùng cùng partition** với tab gọi nó.
3. Không có trang web nào được gọi vào preload của app; trang web trong tab không có preload.
4. Chặn quyền nhạy cảm mặc định (camera, micro, vị trí) bằng `setPermissionRequestHandler`, hỏi người dùng khi trang xin.
5. User agent giữ nguyên mặc định của Chromium, chỉ bỏ chữ "Electron/…" để trang hiển thị như Chrome thường. Không giả mạo gì thêm (đúng ranh giới "ngoài phạm vi").
6. Đóng tab = hủy `WebContentsView`; partition và cookie vẫn nằm trên đĩa nên mở lại vẫn đăng nhập.

## 7. MCP để Claude và AI agent khác điều khiển app

App chạy kèm một MCP server ngay trên máy anh. Claude Desktop, Claude Code hay agent khác hỗ trợ MCP kết nối vào để làm việc với app, giống như anh bấm trên giao diện.

### Kết nối

- MCP server chạy kiểu Streamable HTTP, chỉ nghe ở `127.0.0.1` (máy khác trong mạng không kết nối được), cổng chỉnh trong Cài đặt.
- Mỗi lần kết nối cần mã truy cập (token) do app tạo, hiện trong Cài đặt, có nút tạo lại để vô hiệu mã cũ.
- Cho agent chỉ chạy MCP kiểu stdio (vd Claude Desktop với cấu hình `command`), app có lệnh cầu nối `AccManager.exe --mcp-stdio`, chuyển tiếp sang app đang chạy. Cầu nối không mở cửa sổ, tự đọc cổng và token trong `data.db` trên máy (chỉ đọc), không in token ra đâu; app chưa mở, MCP đang tắt hay token sai thì trả lỗi JSON-RPC nói rõ cần làm gì. Đoạn cấu hình Claude Desktop trên màn "MCP cho AI" vì thế không chứa token. Kiểm tra: `scripts/e2e/gd1-dot8-stdio.mjs`.
- Màn hình Cài đặt MCP có sẵn đoạn cấu hình để sao chép cho Claude Desktop và Claude Code.

### Tool trong giai đoạn 1

| Nhóm | Tool | Cần anh duyệt trên app |
|---|---|---|
| Quản lý | `list_account_types`, `list_accounts`, `search_accounts` | Không |
| Quản lý | `create_account_type`, `create_account`, `update_account` | Không |
| Quản lý | `delete_account`, `delete_account_type` (xóa mềm) | **Có** |
| Tab | `list_tabs`, `open_account_tab`, `switch_tab`, `close_tab`, `navigate_tab` | Không |
| Đọc trang | `get_tab_text` (chữ trên trang), `get_tab_screenshot` (ảnh chụp) | Không |
| Đo đạc | `get_memory_metrics` | Không |

Để sau: bấm, gõ, gửi trên trang; đếm tin chưa đọc; cho tab ngủ. Thao tác trên trang là phần mạnh nhất nhưng cũng rủi ro nhất (xem dưới).

### Chốt an toàn

1. MCP **tắt mặc định**. Anh bật ở Cài đặt, rồi bật cho từng loại tài khoản; có thể tắt riêng từng tài khoản. Tài khoản chưa bật thì agent không thấy trong danh sách và không mở được.
2. Agent **không bao giờ** đọc được cookie, phiên đăng nhập hay dữ liệu partition. Không có tool nào trả các thứ đó. Mật khẩu (từ giai đoạn 2) cũng không có tool đọc.
3. Hành động xóa hiện hộp duyệt trên app: anh bấm Cho phép hoặc Từ chối. Hết 60 giây không bấm thì coi như Từ chối.
4. Mọi lệnh MCP được ghi vào nhật ký (thời điểm, agent, tool, tham số, kết quả), xem được trong app.
5. Chữ đọc từ trang web được trả cho agent dưới dạng dữ liệu, có ghi rõ nguồn. Trang web có thể chứa câu lệnh lừa AI, nên agent phải coi đó là nội dung, không phải mệnh lệnh.
6. Từ giai đoạn 2: khi app khóa PIN thì MCP cũng bị khóa, mọi lệnh trả lỗi "app đang khóa".

### Rủi ro điều khoản

Để AI tự thao tác trên Facebook hay muse.ai dễ vi phạm điều khoản chống tự động hóa và có thể bị khóa tài khoản. Vì vậy giai đoạn 1 chỉ có quản lý, mở tab và đọc trang. Thao tác trên trang sẽ bàn riêng sau khi biết rõ agent cần làm gì, và vẫn tuân theo ranh giới "ngoài phạm vi": không làm bot để lách cơ chế phát hiện của nền tảng.

### Câu hỏi còn mở

- Anh muốn agent làm việc cụ thể gì? Ví dụ tóm tắt tin nhắn mới của 40 tài khoản, hay soạn sẵn trả lời để anh duyệt. Câu trả lời quyết định tool nào làm ở giai đoạn sau.

## 8. Công việc theo ngày (ước lượng)

| Ngày | Việc | Kết quả kiểm tra được |
|---|---|---|
| 1 | Dựng khung electron-vite + React + TS; cửa sổ chính; i18next vi/en; lint, build chạy được | App mở ra, đổi ngôn ngữ được |
| 2 | SQLite + IPC; thêm/sửa/xóa loại và tài khoản; thanh bên dạng cây; tìm theo tên | Dữ liệu còn sau khi tắt app |
| 3 | Tab: WebContentsView theo partition, thanh tab, thanh địa chỉ, lùi/tiến/tải lại, đóng tab | Mở 2 tài khoản Facebook khác nhau cùng lúc |
| 4 | Popup/OAuth cùng partition; xử lý quyền; bỏ "Electron" khỏi user agent; xóa tài khoản xóa luôn view đang mở | "Đăng nhập bằng Google" chạy đúng tài khoản |
| 5 | Màn hình đo RAM (theo tab và tổng), nút "Mở N tab thử", xuất CSV | Có số liệu 10/20/40 tab |
| 6 | MCP server Streamable HTTP trên 127.0.0.1, token; tool quản lý và tab; bật MCP theo loại/tài khoản | Claude Code liệt kê và mở được tab |
| 7 | Tool đọc trang (chữ, ảnh chụp), đo RAM; hộp duyệt khi xóa; nhật ký MCP và màn hình xem nhật ký | Xóa qua Claude phải chờ anh duyệt |
| 8 | Cầu nối `--mcp-stdio` cho Claude Desktop; màn hình Cài đặt MCP với đoạn cấu hình sao chép sẵn; thử với Claude Desktop | Claude Desktop kết nối được |
| 9 | (Đóng gói NSIS `.exe` đã làm ở đợt R2.) Viết `docs/huong-dan-thu-gd1.md` (các bước thử, gồm cả MCP) | File cài gửi được |
| 10 | Dự phòng: sửa lỗi sau vòng thử đầu tiên | |

## 9. Cách đo RAM

- Dùng `app.getAppMetrics()` để lấy RAM từng tiến trình, gom theo tab (`webContents.getOSProcessId()`), đo mỗi 5 giây.
- Kịch bản: mở 10, rồi 20, rồi 40 tài khoản đã đăng nhập (Facebook là chính, thêm vài tài khoản muse.ai). Mỗi mức để yên 5 phút rồi ghi số.
- Ghi vào CSV: thời điểm, số tab, RAM từng tab, tổng RAM app, RAM trống của máy.
- Chạy trên ít nhất một máy 8 GB và một máy 16 GB. Kết quả dùng để chốt: số tab "chạy nền" tối đa mặc định, trần RAM mặc định, và chu kỳ luân phiên cho máy 8 GB.

## 10. Rủi ro và cách xử lý

| Rủi ro | Dấu hiệu | Cách xử lý |
|---|---|---|
| Facebook hoặc Google chặn đăng nhập trong app nhúng | Báo "trình duyệt không được hỗ trợ" hoặc chặn OAuth | Kiểm tra sớm vào ngày 3–4; nếu bị chặn thì báo chủ dự án trước khi làm tiếp |
| RAM cao hơn ước lượng | 40 tab vượt RAM máy 16 GB | Chỉnh mục tiêu giai đoạn 2: luân phiên sớm hơn, giảm số tab chạy nền mặc định |
| Facebook yêu cầu xác minh khi nhiều tài khoản đăng nhập từ cùng máy | Hỏi mã, khóa tạm tài khoản | Đây là chính sách của nền tảng, app không lách. Nên thử bằng tài khoản ít quan trọng trước |
| `node:sqlite` còn gắn nhãn thử nghiệm | API đổi ở bản Electron mới | Khóa phiên bản Electron; chỉ dùng `DatabaseSync` cơ bản, gói trong `db.ts` |
| MCP mở ra cửa cho phần mềm lạ trên máy điều khiển app | Lệnh lạ trong nhật ký | Chỉ nghe 127.0.0.1, cần token, tắt mặc định, duyệt khi xóa; tạo lại token nếu nghi ngờ |
| Trang web chứa câu lệnh lừa AI (prompt injection) | Agent làm việc anh không yêu cầu | Chưa có tool thao tác trên trang; hành động xóa phải duyệt; chữ trang trả về có ghi nguồn |
| Chưa ký số file `.exe` | Windows SmartScreen cảnh báo | Bấm "More info → Run anyway" khi thử; ký số tính ở giai đoạn 4 |

## 11. Chủ dự án cần chuẩn bị

- Một máy Windows 11 (tốt nhất cả máy 8 GB và 16 GB) để chạy thử.
- Khoảng 10 tài khoản Facebook và vài tài khoản muse.ai dùng để thử, ưu tiên tài khoản không quan trọng.
- Claude Desktop hoặc Claude Code trên máy thử, để kiểm tra MCP.
- 1–2 buổi chạy thử theo `docs/huong-dan-thu-gd1.md`, rồi gửi lại file CSV đo RAM và các lỗi gặp phải.

## 12. Bàn giao cuối giai đoạn 1

- Code trong repo `acc-manager`, nhánh riêng và pull request để chủ dự án xem.
- File cài `AccManager-Setup-<version>.exe` trên GitHub Releases (đợt R2 tự đăng sau mỗi lần merge).
- `docs/huong-dan-thu-gd1.md` và kết quả đo RAM trong `docs/do-ram-gd1.md`.
- Cập nhật `docs/quyet-dinh.md` với các con số RAM đã chốt.
