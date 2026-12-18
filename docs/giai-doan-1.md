# Giai đoạn 1: Bản mẫu (kế hoạch chi tiết)

Cập nhật: 2026-12-18 · Trạng thái: **chỉ là kế hoạch, chưa bắt đầu xây**. Chủ dự án phải đồng ý thì mới bắt đầu.

Giai đoạn 1 chỉ nhằm chứng minh hai điều trước khi đầu tư tiếp:

1. Nhiều tài khoản cùng một trang (Facebook, muse.ai) mở song song trong một app mà **không đè phiên đăng nhập của nhau**, và vẫn còn đăng nhập sau khi tắt rồi mở lại app.
2. **RAM thật** trên máy 8 GB và 16 GB khi chạy 10, 20 và 40 tab, để chốt con số cho chế độ ngủ tab và luân phiên ở giai đoạn 2.

Thời gian ước lượng: khoảng 1 tuần làm việc, cộng 1–2 vòng chủ dự án chạy thử trên Windows.

## 1. Tiêu chí hoàn thành (Kiểm tra 1)

Giai đoạn 1 xong khi chủ dự án tự làm được các bước sau trên máy Windows 11 của mình:

- [ ] Cài app từ file `.exe`, mở lên thấy giao diện tiếng Việt, đổi được sang tiếng Anh.
- [ ] Tạo loại tài khoản "Facebook" (trang chủ `https://www.facebook.com`) và "Muse" (`https://muse.ai`).
- [ ] Thêm 10 tài khoản Facebook, đăng nhập từng tài khoản trong tab của nó.
- [ ] Mở cả 10 tab cùng lúc, chuyển qua lại: mỗi tab vẫn đúng tài khoản của nó, không tab nào bị đăng xuất.
- [ ] Tắt app, mở lại, bấm vào từng tài khoản: vẫn còn đăng nhập.
- [ ] Bấm "Đăng nhập bằng Google/Facebook" trên một trang: popup mở trong đúng tài khoản đó.
- [ ] Màn hình đo RAM hiện tổng RAM app đang dùng và RAM từng tab; xuất được kết quả ra file CSV để gửi lại.

Không có trong tiêu chí: mã hóa, PIN, đồng bộ, thùng rác (giao diện), chọn nhiều. Những phần này thuộc giai đoạn 2–3.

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
| File cài `.exe` (NSIS), chưa ký số, chưa tự cập nhật | Tự cập nhật, đồng bộ Google Drive (GĐ 3–4) |

Lý do chưa lưu mật khẩu ở giai đoạn 1: bản mẫu chưa có mã hóa, nên **không nhập mật khẩu vào app**. Anh đăng nhập trực tiếp trên trang web trong tab, và phiên được giữ bằng cookie của partition.

## 3. Công nghệ và phiên bản (kiểm tra trên npm ngày 2026-12-18)

| Thành phần | Phiên bản | Dùng để |
|---|---|---|
| Electron | 45.x | Khung app, Chromium nhúng |
| electron-vite | 6.x | Build main, preload, renderer |
| React + TypeScript | 19.x / 7.x | Giao diện |
| better-sqlite3 | 13.x | Lưu loại và tài khoản |
| i18next | 27.x | Song ngữ |
| electron-builder | 26.x | Đóng gói NSIS `.exe` |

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
      ipc.ts                 kênh IPC giữa giao diện và main
    preload/index.ts         API an toàn cho giao diện (contextBridge)
    renderer/                giao diện React
      components/Sidebar.tsx, TabBar.tsx, AddressBar.tsx, AccountForm.tsx, MetricsPanel.tsx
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
```

Partition của tài khoản là `persist:acc-<uid>`. Dùng `uid` ngẫu nhiên thay vì `id` số để khi đồng bộ sang máy khác không bị trùng.

## 6. Cách ly tài khoản: các điểm phải làm đúng

1. Mỗi tab là một `WebContentsView` tạo với `webPreferences.partition = 'persist:acc-<uid>'`, `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`.
2. `setWindowOpenHandler` trên mỗi tab: popup (kể cả cửa sổ "Đăng nhập bằng Google") được mở bằng cửa sổ mới **dùng cùng partition** với tab gọi nó.
3. Không có trang web nào được gọi vào preload của app; trang web trong tab không có preload.
4. Chặn quyền nhạy cảm mặc định (camera, micro, vị trí) bằng `setPermissionRequestHandler`, hỏi người dùng khi trang xin.
5. User agent giữ nguyên mặc định của Chromium, chỉ bỏ chữ "Electron/…" để trang hiển thị như Chrome thường. Không giả mạo gì thêm (đúng ranh giới "ngoài phạm vi").
6. Đóng tab = hủy `WebContentsView`; partition và cookie vẫn nằm trên đĩa nên mở lại vẫn đăng nhập.

## 7. Công việc theo ngày (ước lượng)

| Ngày | Việc | Kết quả kiểm tra được |
|---|---|---|
| 1 | Dựng khung electron-vite + React + TS; cửa sổ chính; i18next vi/en; lint, build chạy được | App mở ra, đổi ngôn ngữ được |
| 2 | SQLite + IPC; thêm/sửa/xóa loại và tài khoản; thanh bên dạng cây; tìm theo tên | Dữ liệu còn sau khi tắt app |
| 3 | Tab: WebContentsView theo partition, thanh tab, thanh địa chỉ, lùi/tiến/tải lại, đóng tab | Mở 2 tài khoản Facebook khác nhau cùng lúc |
| 4 | Popup/OAuth cùng partition; xử lý quyền; bỏ "Electron" khỏi user agent; xóa tài khoản xóa luôn view đang mở | "Đăng nhập bằng Google" chạy đúng tài khoản |
| 5 | Màn hình đo RAM (theo tab và tổng), nút "Mở N tab thử", xuất CSV | Có số liệu 10/20/40 tab |
| 6 | Đóng gói NSIS `.exe`; viết `docs/huong-dan-thu-gd1.md` (các bước thử cho chủ dự án) | File cài gửi được |
| 7 | Dự phòng: sửa lỗi sau vòng thử đầu tiên | |

## 8. Cách đo RAM

- Dùng `app.getAppMetrics()` để lấy RAM từng tiến trình, gom theo tab (`webContents.getOSProcessId()`), đo mỗi 5 giây.
- Kịch bản: mở 10, rồi 20, rồi 40 tài khoản đã đăng nhập (Facebook là chính, thêm vài tài khoản muse.ai). Mỗi mức để yên 5 phút rồi ghi số.
- Ghi vào CSV: thời điểm, số tab, RAM từng tab, tổng RAM app, RAM trống của máy.
- Chạy trên ít nhất một máy 8 GB và một máy 16 GB. Kết quả dùng để chốt: số tab "chạy nền" tối đa mặc định, trần RAM mặc định, và chu kỳ luân phiên cho máy 8 GB.

## 9. Rủi ro và cách xử lý

| Rủi ro | Dấu hiệu | Cách xử lý |
|---|---|---|
| Facebook hoặc Google chặn đăng nhập trong app nhúng | Báo "trình duyệt không được hỗ trợ" hoặc chặn OAuth | Kiểm tra sớm vào ngày 3–4; nếu bị chặn thì báo chủ dự án trước khi làm tiếp |
| RAM cao hơn ước lượng | 40 tab vượt RAM máy 16 GB | Chỉnh mục tiêu giai đoạn 2: luân phiên sớm hơn, giảm số tab chạy nền mặc định |
| Facebook yêu cầu xác minh khi nhiều tài khoản đăng nhập từ cùng máy | Hỏi mã, khóa tạm tài khoản | Đây là chính sách của nền tảng, app không lách. Nên thử bằng tài khoản ít quan trọng trước |
| better-sqlite3 cần build lại theo Electron | Lỗi khi mở app đã đóng gói | Dùng `electron-builder install-app-deps`; kiểm tra bản `.exe` ngay ngày 6 |
| Chưa ký số file `.exe` | Windows SmartScreen cảnh báo | Bấm "More info → Run anyway" khi thử; ký số tính ở giai đoạn 4 |

## 10. Chủ dự án cần chuẩn bị

- Một máy Windows 11 (tốt nhất cả máy 8 GB và 16 GB) để chạy thử.
- Khoảng 10 tài khoản Facebook và vài tài khoản muse.ai dùng để thử, ưu tiên tài khoản không quan trọng.
- 1–2 buổi chạy thử theo `docs/huong-dan-thu-gd1.md`, rồi gửi lại file CSV đo RAM và các lỗi gặp phải.

## 11. Bàn giao cuối giai đoạn 1

- Code trong repo `acc-manager`, nhánh riêng và pull request để chủ dự án xem.
- File cài `AccManager-Setup-0.1.0.exe`.
- `docs/huong-dan-thu-gd1.md` và kết quả đo RAM trong `docs/do-ram-gd1.md`.
- Cập nhật `docs/quyet-dinh.md` với các con số RAM đã chốt.
