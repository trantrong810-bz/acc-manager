# Kế hoạch áp dụng hướng dẫn UI/UX cho Tabby

Ngày: 2026-12-19 · Trạng thái: **đang làm**. Đã chốt 2026-12-19: làm các đợt UI **trước** giai đoạn 2 đợt 3; **làm mới hẳn** diện mạo. UI-1 xong (`docs/ra-soat-ui.md`).

Nguồn: hướng dẫn "WebApp UI/UX Design & Development Instructions" chủ dự án gửi ngày 2026-12-19 (vai trò Senior UI/UX + Frontend; 4 skill; nguyên tắc đơn giản, tối giản, nhất quán; quy trình Audit → Design → Implement → Review). Kế hoạch này xây trên skill `tabby-ui` (`.claude/skills/tabby-ui/SKILL.md`, PR #26), không làm lại phần đã có trong đó.

## 1. Điều chỉnh hướng dẫn cho đúng sản phẩm

Hướng dẫn viết cho WebApp; Tabby là app desktop Windows 11 (Electron). Áp dụng như sau:

| Hướng dẫn nói | Áp dụng cho Tabby |
|---|---|
| Responsive desktop, tablet, mobile | Không có tablet/mobile. Thay bằng: cửa sổ từ 900×600 (nhỏ nhất) tới 1920×1080 trở lên, và Windows scale 100 / 125 / 150 / 200 %. Chữ tiếng Anh dài hơn tiếng Việt cũng phải vừa. |
| Tham khảo triết lý Apple, John Maeda | Lấy **nguyên tắc** (bớt, gọn, mỗi thứ có mục đích). Diện mạo làm mới hẳn (chủ dự án chọn 2026-12-19) nhưng vẫn phải trông như một app Windows 11 dùng hằng ngày, không như trang web hay app Mac. |
| Component: Button, Input, Select, Modal, Dropdown, Table, Tabs… | Chỉ làm component app thật sự dùng: nút, ô nhập, select, hộp thoại (`Dialog.tsx`), xác nhận (`ConfirmDialog.tsx`), danh sách/cây tài khoản, thanh tab, thanh địa chỉ, bảng (nhật ký MCP, số đo RAM). Không làm Dropdown/Tooltip riêng nếu chưa màn nào cần. |
| Không thêm thư viện | Giữ quyết định cũ: React 19 + CSS thuần, không framework CSS, không thư viện UI/icon (file cài nhỏ). |
| Không đổi nghiệp vụ/dữ liệu | Giữ nguyên. Mọi đợt UI chỉ sửa `src/renderer/`; không đụng `src/main/`, `src/preload/`, dữ liệu. |

## 2. Bốn skill trong hướng dẫn

Ngày 2026-12-19 chủ dự án chọn **chép cả 4 skill vào repo** `.claude/skills/` (nguồn, commit, giấy phép, quy tắc dùng: `.claude/skills/README.md`). Kết quả kiểm trước khi chép:

| Skill | Nguồn | Thư mục skill | Giấy phép | Dung lượng | Nhận xét |
|---|---|---|---|---|---|
| Frontend Design | github.com/anthropics/skills | `skills/frontend-design` | Apache-2.0 | 28 KB, 1 file SKILL.md | Chỉ là chỉ dẫn, không có script. An toàn để chép. |
| UI UX Pro Max | github.com/nextlevelbuilder/ui-ux-pro-max-skill | `.claude/skills/ui-ux-pro-max` | MIT | 4 MB: 34 script Python, 38 file CSV dữ liệu | Cần Python để chạy script tìm phong cách/màu/font. Kho phong cách thiên về web marketing. |
| Impeccable | github.com/pbakaus/impeccable | `.claude/skills/impeccable` | Apache-2.0 | 2,3 MB, có script JS | Lệnh `scripts/impeccable` chạy một **file chương trình dựng sẵn** (binary), tìm ở máy hoặc trong bộ nhớ đệm tải về. Phải kiểm kỹ trước khi cho chạy. |
| Web Interface Guidelines | github.com/vercel-labs/agent-skills | `skills/web-design-guidelines` | MIT | 20 KB | Bộ quy tắc ghim theo commit, có mã SHA-256 để kiểm. Không có script. An toàn để chép. |

Lưu ý khi dùng:
- UI UX Pro Max chỉ dùng phần kiểm tra và quy tắc; **không** để nó đổi hướng Fluent tối giản đã chốt.
- Impeccable và Web Interface Guidelines viết cho web; phần responsive mobile và SEO bỏ qua.
- Skill ngoài là chỉ dẫn cho AI, kiểm như code: chép đúng một commit, ghi nguồn và mã commit trong `.claude/skills/README.md`, giữ file LICENSE.

## 3. Kết quả khảo sát nhanh (Bước 1 – Audit, phần đã làm)

Đo trên `main` (0.10.0), `src/renderer/src/styles.css` và 14 component có nút:

- **Màu**: 73 mã màu cứng, 27 màu khác nhau (riêng xám đã có `#666`, `#555`, `#c4c4c4`, `#c0c0c0`, `#c4c9cf`, `#d0d0d0`, `#e2e2e2`…; xanh nhấn có cả `#2f6fdb` và `#1f6feb`; đỏ có `#b3261e` và `#c62828`). PR #26 thêm token nhưng code cũ chưa chuyển.
- **Bo góc**: 7 giá trị (4, 6, 8, 10, 16 px, 50 %, 6 px chỉ góc trên). Token chỉ có 4 và 8.
- **Cỡ chữ**: 12 giá trị trộn `rem` và `px` (0.85rem, 0.9rem, 1rem, 1.1rem, 1.125rem, 1.3rem, 1.5rem, 12, 13, 16 px…). Token chỉ có 13 / 14 / 18 px.
- **Focus bàn phím**: không có `:focus-visible` nào. Người dùng bàn phím khó thấy đang ở đâu.
- **Nút**: chưa có class nút chung; mỗi màn tự viết kiểu (5 chỗ `primary`, 1 chỗ `danger`).
- **Kích thước cửa sổ / DPI**: chưa có ảnh chụp ở 900×600 cho mọi màn, chưa kiểm ở scale 150 %.

Phần audit còn lại (đợt UI-1): chụp từng màn ở hai ngôn ngữ và hai cỡ cửa sổ, chạy critique và kiểm trợ năng, lập danh sách lỗi có mức ưu tiên.

## 4. Các đợt

Mỗi đợt là một nhánh, một PR, một phiên bản (theo `docs/quy-dinh-git.md` và quy ước phát hành). Trước mỗi đợt báo chủ dự án và chờ xác nhận. Chủ dự án chọn **làm mới hẳn** nên thứ tự là: audit → chọn hướng thiết kế → Design System mới → làm lại từng màn → review.

### Đợt UI-1: Audit đầy đủ (xong 2026-12-19)
- Script chụp `scripts/e2e/ui-audit.mjs`; ảnh `docs/screenshots/ui-audit/`; kết quả `docs/ra-soat-ui.md` (vấn đề theo màn, mức độ, ưu tiên cho bản mới). Không sửa code app.

### Đợt UI-2: Chọn hướng thiết kế (≈ 0,5–1 ngày)
- Viết `PRODUCT.md` (sự thật về sản phẩm: ai dùng, làm gì, ở đâu) để các skill có ngữ cảnh.
- Làm **2–3 bản mẫu diện mạo** khác nhau cho cùng 3 màn: màn chính (sidebar + tab + trang web), hộp thoại thêm tài khoản, trang Cài đặt. Mẫu là trang HTML tĩnh dùng dữ liệu giả, chụp ở 1280×860 và 900×600, cả vi/en.
- Mỗi bản ghi rõ: màu, chữ, mật độ, cách sắp sidebar và chỗ Cài đặt (xử lý mục 8 của `docs/ra-soat-ui.md`).
- Chủ dự án chọn một bản (hoặc ghép). Ghi quyết định vào `docs/quyet-dinh.md`.
- Kết quả (2026-12-19): hướng B "Than chì", tab dọc, thêm tìm nhanh Ctrl+K (`docs/design/ui-2/`).

### Đợt UI-3: Design System mới (≈ 1 ngày)
- Viết `DESIGN.md` và cập nhật token trong `styles.css` + bảng token trong `tabby-ui` theo bản đã chọn: màu, chữ (thang cỡ, độ đậm, chiều cao dòng), khoảng cách, bo góc, viền, bóng, icon.
- Component dùng chung: nút (chính/phụ/nguy hiểm/icon), ô nhập, ô tích, select, menu, hộp thoại, bảng, thông báo; đủ trạng thái default/hover/focus/active/disabled/loading/error/empty.
- Test nhỏ kiểm `styles.css` không còn mã màu ngoài `:root`.
- Kết quả (2026-12-19): `DESIGN.md`, token "Than chì" + class dùng chung trong `styles.css`, `.theme-sidebar` cho vùng tối, test `scripts/checks/styles.test.ts`, trang mẫu `docs/design/ui-3/gallery.html`. Màn cũ chỉ đổi sang màu mới, bố cục giữ nguyên tới UI-4.

### Đợt UI-4: Làm lại từng màn (≈ 2 ngày, có thể 2 PR)
- Thứ tự theo tần suất dùng: sidebar + danh sách → thanh tab + địa chỉ → hộp thoại/form → màn khóa → trang Cài đặt (Bảo mật, MCP, Đo RAM, ngôn ngữ).
- Chỉ sửa `src/renderer/`; không đổi nghiệp vụ, dữ liệu, IPC. Test hiện có phải xanh; test tìm theo vai trò/nhãn nên ít phải sửa.
- UI-4a (2026-12-19): thanh bên tối với "Đang mở" (tab dọc, bỏ thanh tab ngang) và "Tất cả tài khoản"; chân thanh bên có RAM, Khóa app, Cài đặt (menu tạm gồm MCP, Đo RAM, Bảo mật, Ngôn ngữ tới UI-4b); thanh công cụ gộp nút điều hướng, tên tài khoản, địa chỉ, nút chép; tìm nhanh Ctrl+K thay ô tìm ở thanh bên. Ngoại lệ duy nhất ngoài `src/renderer/`: main chuyển Ctrl+K từ trang web sang giao diện (`src/main/shortcuts.ts`, sự kiện `app:shortcut`). Ảnh: `docs/screenshots/ui-4a/`.
- UI-4b (2026-12-19): trang Cài đặt riêng thay menu tạm (mục Chung với Ngôn ngữ, Bảo mật, MCP cho AI, Đo RAM; nút quay lại tab); hộp thoại, form, màn khóa (nền tối, thẻ sáng) và các màn Bảo mật, MCP, Đo RAM dùng token và lớp chung của design system Than chì; bỏ CSS cũ. Ảnh: `docs/screenshots/ui-4b/`.
- UI-5 (2026-12-19): chủ dự án yêu cầu Cài đặt mở dạng hộp modal (không chiếm vùng bên phải): X, Esc, bấm ra nền mờ để đóng. Rà theo Web Interface Guidelines và Impeccable (detect sạch): viền ô nhập dùng `border-strong` (≥ 3:1), chữ "Xóa" trong thanh bên tối dùng `sidebar-danger`, bỏ kiểm tra chính tả ở ô tên đăng nhập/2FA/URL, ngoặc kép cong, câu xóa loại theo số tài khoản (0/1/nhiều), token `radius-xs`. Ảnh chụp lại toàn bộ: `docs/screenshots/ui-audit/`.

### Đợt UI-5: Review và đánh bóng (≈ 0,5 ngày)
- Chạy lại `ui-audit.mjs`, critique (`impeccable`), rà code (`web-design-guidelines`), so với `docs/ra-soat-ui.md`; sửa lỗi còn lại.
- Cập nhật `docs/screenshots/`, `tabby-ui`, hướng dẫn thử.

Tổng còn lại: khoảng 4–4,5 ngày việc, làm trước giai đoạn 2 đợt 3. Đợt 3 (thùng rác, chọn nhiều, danh sách 1000 tài khoản) sẽ dựng thẳng trên Design System mới.

## 5. Tiêu chí hoàn thành

- 0 mã màu cứng ngoài `:root`; bo góc và cỡ chữ chỉ dùng token.
- Mọi phần tử bấm được có `:focus-visible` rõ, đi hết app bằng bàn phím được.
- Tương phản chữ ≥ 4.5:1 (chữ thường) và ≥ 3:1 (chữ lớn, viền ô nhập).
- Mọi màn đủ trạng thái trống / lỗi / đang tải; không nút nào không có hành động.
- Không tràn chữ ở 900×600, vi và en, scale 100 % và 150 %.
- Không đổi chức năng: toàn bộ test hiện có vẫn xanh, e2e vẫn chạy; lệnh chuẩn `npm run lint && npm run typecheck && npm test && npm run build` xanh.

## 6. Quyết định của chủ dự án (2026-12-19)

1. Chép cả 4 skill vào repo `.claude/skills/`.
2. Làm các đợt UI trước giai đoạn 2 đợt 3.
3. Làm mới hẳn diện mạo (không chỉ làm cho nhất quán).
