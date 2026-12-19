# Rà soát code cuối giai đoạn 1

Ngày 2026-12-18, đợt 9. Người rà soát: Claude. Phạm vi: toàn bộ code tới bản 0.4.0, ưu tiên phần bảo mật. Mỗi kết luận dưới đây đều đã đọc code; điểm nào sửa thì có kiểm tra chạy thật đi kèm.

## 1. Đã sửa trong đợt này

| Vấn đề | Hậu quả | Cách sửa | Kiểm tra |
|---|---|---|---|
| App không giữ khóa "một bản chạy" (`requestSingleInstanceLock`). Bấm lối tắt lần hai là mở thêm một app thứ hai trên cùng thư mục dữ liệu. | Hai tiến trình cùng ghi `data.db` và hồ sơ trình duyệt của từng tài khoản, có thể hỏng phiên đăng nhập. Bản thứ hai không mở được MCP vì cổng đã bận. | `src/main/index.ts`: giữ khóa khi mở app. Bản mở sau thoát ngay, cửa sổ đang có được đưa lên trước. Cầu nối `--mcp-stdio` không giữ khóa, nên vẫn chạy song song với app. | `scripts/e2e/gd1-dot9-single-instance.mjs`. Trước khi sửa: bản thứ hai vẫn chạy sau 20 giây. Sau khi sửa: thoát sau khoảng 0,7 giây. `gd1-dot8-stdio.mjs` vẫn qua hết (cầu nối chạy cùng app). |

Tôi cũng đã nghi popup đăng nhập (OAuth) giữ app chạy ngầm sau khi đóng cửa sổ chính. Kiểm tra thật cho thấy không phải vậy: Electron đóng popup theo cửa sổ chính và app thoát hẳn. Vì thế không sửa gì; e2e trên vẫn giữ bước kiểm tra này.

## 2. Đã rà, không thấy lỗi

**Cách ly tài khoản** (`partitions.ts`, `tabs.ts`, `window-options.ts`)
- Mỗi tài khoản một partition `persist:acc-<uid>`; uid phải đúng dạng UUID.
- Trang web không có preload, không có Node, chạy sandbox, `contextIsolation` bật.
- Popup chỉ mở được địa chỉ http(s) và dùng cùng partition với tab mở nó; popup con cũng áp quy tắc này.
- Chặn điều hướng hoặc chuyển hướng sang scheme khác (`file:`, `javascript:` …) và chặn gắn `<webview>`.
- Quyền mặc định bị từ chối, trừ ghi clipboard đã lọc, toàn màn hình và khóa con trỏ. Thiết bị USB/HID/serial bị chặn.
- User agent chỉ bỏ chữ "Electron/…" và tên app, không giả mạo gì thêm.

**Cửa sổ app** (`index.ts`, `app-url.ts`, `renderer/index.html`)
- Cửa sổ chính không mở được cửa sổ mới và không điều hướng ra ngoài trang app.
- Trang app có CSP.

**IPC** (`ipc.ts`, `shared/validation.ts`, `preload/index.ts`)
- Mọi kênh đều kiểm tra người gửi là trang app, và kiểm tra dữ liệu vào (id, URL, vùng, cổng, số tab thử…).
- Preload chỉ đưa ra các hàm gọi kênh cố định, không đưa `ipcRenderer` hay API Node nào.

**MCP server** (`mcp/server.ts`, `mcp/controller.ts`)
- Chỉ nghe ở 127.0.0.1.
- Kiểm tra Host (chặn DNS rebinding) và Origin (trang web lạ không gọi được).
- Token là 32 byte ngẫu nhiên, so sánh không lộ thời gian. Thân request tối đa 1 MB.
- Tắt mặc định. Tạo mã mới thì mã cũ hết hiệu lực ngay.

**Tool MCP** (`mcp/tools.ts`)
- Mọi tool lọc theo loại/tài khoản đã bật MCP. Tool không phân biệt "không có" với "không được phép", nên agent không dò được tài khoản bị ẩn.
- Không tool nào trả uid, partition, cookie hay mật khẩu.
- Chữ đọc từ trang được đọc trong world riêng và đánh dấu là nội dung không tin cậy.
- Ảnh chụp chỉ chụp được tab đang hiện trên màn hình.

**Duyệt xóa và nhật ký** (`mcp/approval.ts`, `mcp/audit.ts`)
- Mỗi lần chỉ hỏi một yêu cầu. Hết 60 giây hoặc có lỗi thì coi như Từ chối.
- Nhật ký chỉ thêm, không sửa hay xóa. Trước khi ghi, che khóa nhạy cảm (pass/token/cookie…) và các giá trị trông giống token, cắt bớt chuỗi dài.

**Cầu nối stdio** (`mcp/stdio-bridge.ts`, `mcp/stdio-main.ts`)
- Chỉ đọc `data.db`.
- Token chỉ nằm trong header gửi tới 127.0.0.1, không in ra stdout, stderr hay log. Test và e2e có kiểm tra điều này.
- Phần Chromium của cầu nối dùng thư mục tạm, không đụng hồ sơ trình duyệt của app.

**Cập nhật** (`updates.ts`, `shared/release-notes.ts`)
- Chỉ bản cài mới kiểm tra. Chỉ tải khi người dùng đồng ý.
- electron-updater kiểm tra checksum sha512 trong `latest.yml`; e2e đã thử file sai checksum thì bị từ chối.
- Ghi chú phát hành được bỏ hết HTML và hiện như chữ thường; React tự thoát ký tự.

**Bí mật trong repo**
- `.env` nằm trong `.gitignore`; CI chạy gitleaks. Không có khóa nào trong code.

## 3. Rủi ro còn lại, để giai đoạn sau

| Rủi ro | Mức | Để khi nào |
|---|---|---|
| Token MCP lưu dạng chữ thường trong `data.db`. Ai đọc được thư mục dữ liệu của người dùng Windows đó thì lấy được token. Cũng như cookie của trình duyệt, chỉ chính người dùng đó đọc được. | Thấp | GĐ 2, mã hóa bằng khóa sinh từ mã PIN (khi có) |
| Khi bị hỏi quyền, trang web bị từ chối thẳng, không hỏi người dùng (camera, micro, thông báo…). Trang gọi video hay nhận thông báo sẽ không chạy. | Chức năng | GĐ 2, hỏi người dùng theo từng tài khoản |
| Tải file từ trang dùng hộp lưu mặc định của Electron: chưa chọn sẵn thư mục, chưa có danh sách tải. | Chức năng | Xong GĐ 2 đợt 6 (0.14.0) |
| Nhật ký MCP không giới hạn dung lượng. Dùng rất lâu thì bảng `mcp_audit` lớn dần. | Thấp | Xong GĐ 2 đợt 7: giữ 90 ngày (0.14.1) |
| Bản cài chưa ký số; fuse `RunAsNode` của Electron còn bật (ai chạy được exe với biến môi trường đặc biệt thì chạy được Node). Muốn lợi dụng thì phải có sẵn quyền trên máy. | Thấp | GĐ 4, cùng lúc ký số: tắt các fuse không dùng |
| Agent có thể bị câu lệnh lừa (prompt injection) trong chữ đọc từ trang. Giảm nhẹ: chưa có tool thao tác trên trang, xóa phải duyệt, chữ trang được đánh dấu không tin cậy. | Trung bình khi có tool thao tác trang | Khi bàn tool thao tác trên trang |
| Electron in một dòng trống ra stdout lúc khởi động. Client MCP bỏ qua dòng này, nhưng Claude Desktop có thể ghi một cảnh báo vào log. | Không ảnh hưởng | Theo dõi |

## 4. Kiểm tra đã chạy

- Lệnh chuẩn: `npm run lint && npm run typecheck && npm test && npm run build`: xanh.
- E2E chạy với thư mục dữ liệu tạm và trang thử:
  - `gd1-dot8-stdio.mjs`: 12/12 qua.
  - `gd1-dot9-single-instance.mjs`: 4/4 qua.
  - Các e2e của đợt 3, 5, 6 đã qua ở các đợt trước; phần code chúng kiểm tra không đổi trong đợt này.
