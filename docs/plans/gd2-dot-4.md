# GĐ 2 đợt 4: Ngủ tab, đóng tab, trần RAM, luôn chạy, luân phiên

Chủ dự án duyệt 2026-12-19: làm ngay với giá trị mặc định, chưa chờ số đo RAM thật (đo sau bằng màn Đo RAM rồi chỉnh). Quyết định: `docs/quyet-dinh.md` (2026-12-19).

## Đã làm

- **Trạng thái tab** (`TabState.status`): `active` (đang xem), `running` (chạy nền, nhận tin), `sleeping` (ngủ), `unloaded` (đã đóng để trả RAM, vẫn ở danh sách tab, vẫn giữ đăng nhập).
- **Ngủ** = đóng băng trang (`src/main/freeze.ts`): `Page.setWebLifecycleState frozen` qua `webContents.debugger`, tắt tiếng, dọn bộ nhớ JS trước. Trang ngủ không chạy script/hẹn giờ, không nhận tin. Bấm vào thì chạy lại ngay, không tải lại. MCP đọc trang ngủ thì tự đánh thức; trang đã đóng thì báo lỗi rõ (gọi `switch_tab`).
- **Đóng để trả RAM** (`TabManager.unload`): ghi cookie xuống đĩa, hủy view, nhớ trang và tiêu đề cuối; bấm vào (hoặc tải lại, đổi địa chỉ) thì tạo view mới trong cùng partition và mở trang cuối.
- **Bộ quản lý** (`src/main/lifecycle.ts`): mỗi 30 giây chạy hàm thuần `planLifecycle`:
  1. Tab không ghim, không đang xem: không dùng quá X phút thì ngủ, quá Y phút thì đóng (X, Y theo tài khoản nếu có, không thì theo Cài đặt; luôn đảm bảo Y > X).
  2. RAM cả app vượt trần (mặc định 50% RAM máy): đóng tab không đang xem tới khi còn dưới 90% trần, tab không ghim dùng lâu nhất trước; hết thì đóng tab "luôn chạy" đã chạy lâu nhất và cho vào hàng chờ.
  3. **Luân phiên**: có hàng chờ thì mỗi N phút (mặc định 5) mở lại tài khoản chờ lâu nhất; vẫn vượt trần thì lần sau đóng tài khoản "luôn chạy" đã chạy lâu nhất. RAM dưới 80% trần thì mở lại ngay, mỗi lần một tab.
- **Ghim "luôn chạy"** (cột `always_on`, migration 6): không ngủ, không tự đóng vì không dùng; mở sẵn ở nền khi mở khóa app (mỗi 1,5 giây một tab); ghim tài khoản chưa có tab thì mở ngay ở nền, đang ngủ/đã đóng thì chạy lại.
- **Riêng từng tài khoản**: "Ngủ sau", "Đóng sau" (cột `sleep_after`, `close_after`, NULL = theo Cài đặt) trong hộp Sửa tài khoản, mục "Tab của tài khoản".
- **Cài đặt > Tab và RAM**: X (1–129600 phút = 3 tháng), Y (> X, tối đa 129600), trần RAM (10–90%), luân phiên (1–60 phút). Lưu trong bảng `settings` (`tabs.*`).
- **Giao diện**: tab ngủ/đã đóng mờ đi kèm chữ "ngủ", "đã đóng", "chờ lượt" (luôn chạy đang chờ luân phiên); tab luôn chạy có icon ghim. Chấm xanh ở danh sách tài khoản chỉ còn cho tab đang chạy. Màn Đo RAM thêm trần RAM, số tab theo trạng thái và thông báo khi đang luân phiên.
- IPC mới (kiểm tra đầu vào ở `src/shared/validation.ts`): `tabs:lifecycleGet`, `tabs:lifecycleSet`, `accounts:setLifecycle`.

## Kiểm tra

- Unit test: `lifecycle.test.ts` (ngủ/đóng theo thời gian, trần RAM, hàng chờ, luân phiên, cài đặt), `freeze.test.ts`, `tabs.test.ts` (trạng thái, tải lại trang cuối, nền), repository, migration 6, validation, IPC, component (TabBar, TabSettings, AccountForm, MetricsPanel).
- E2E `scripts/e2e/gd2-dot4-lifecycle.mjs` (Playwright, "một phút" = 2 giây, RAM máy giả 1000 MB ở lượt 2): tab nền ngủ, bấm thì chạy lại; tab đóng mà vẫn ở danh sách, bấm thì tải lại đúng trang; ghim đánh thức và không ngủ; ghim tài khoản chưa mở thì mở nền; mở khóa thì tài khoản luôn chạy tự mở; vượt trần thì hai tài khoản luôn chạy lần lượt chạy/chờ. Ảnh: `docs/screenshots/gd2-dot4/`.
- E2E `scripts/e2e/gd2-dot4-freeze.mjs` (chạy thẳng Electron, không qua Playwright vì Playwright giả lập trang luôn "visible"): trang đóng băng không chạy hẹn giờ (4 lần trong ~3 giây thay vì ~30), nhận sự kiện `freeze`/`resume`, đánh thức xong hiện lại bình thường.
- Biến môi trường `TABBY_E2E_MINUTE_MS`, `TABBY_E2E_TICK_MS`, `TABBY_E2E_TOTAL_MB` chỉ có tác dụng khi chạy từ mã nguồn (`app.isPackaged` = false).

## Còn chờ

- Số đo RAM thật của chủ dự án (10/20/40 tab đã đăng nhập) để chỉnh mặc định trần RAM và chu kỳ luân phiên.
- Thử trên Windows thật: đóng băng tab Facebook/muse.ai đã đăng nhập rồi đánh thức (trên Linux đã đạt).
