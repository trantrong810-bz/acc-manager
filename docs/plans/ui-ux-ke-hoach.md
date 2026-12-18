# Kế hoạch áp dụng hướng dẫn UI/UX cho Tabby

Ngày: 2026-12-19 · Trạng thái: **đề xuất, chờ chủ dự án duyệt** (chưa làm đợt nào).

Nguồn: hướng dẫn "WebApp UI/UX Design & Development Instructions" chủ dự án gửi ngày 2026-12-19 (vai trò Senior UI/UX + Frontend; 4 skill; nguyên tắc đơn giản, tối giản, nhất quán; quy trình Audit → Design → Implement → Review). Kế hoạch này xây trên skill `tabby-ui` (`.claude/skills/tabby-ui/SKILL.md`, PR #26), không làm lại phần đã có trong đó.

## 1. Điều chỉnh hướng dẫn cho đúng sản phẩm

Hướng dẫn viết cho WebApp; Tabby là app desktop Windows 11 (Electron). Áp dụng như sau:

| Hướng dẫn nói | Áp dụng cho Tabby |
|---|---|
| Responsive desktop, tablet, mobile | Không có tablet/mobile. Thay bằng: cửa sổ từ 900×600 (nhỏ nhất) tới 1920×1080 trở lên, và Windows scale 100 / 125 / 150 / 200 %. Chữ tiếng Anh dài hơn tiếng Việt cũng phải vừa. |
| Tham khảo triết lý Apple, John Maeda | Lấy **nguyên tắc** (bớt, gọn, mỗi thứ có mục đích). **Hình thức** vẫn theo Windows 11 (Fluent) như `tabby-ui` đã chốt, để app trông như app Windows chứ không như app Mac. |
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

Mỗi đợt là một nhánh, một PR, một phiên bản (theo `docs/quy-dinh-git.md` và quy ước phát hành). Trước mỗi đợt báo chủ dự án và chờ xác nhận.

### Đợt UI-1: Audit đầy đủ (≈ 0,5 ngày)
- Chụp mọi màn (sidebar + cây tài khoản, form tài khoản/loại, thanh tab, thanh địa chỉ, thanh mật khẩu, số đo RAM, MCP + nhật ký + duyệt xóa, bảo mật, khóa PIN, cập nhật, "Có gì mới") ở vi/en, 1280×860 và 900×600, trạng thái trống / lỗi / đang tải.
- Chạy critique (`impeccable`) và kiểm trợ năng (`web-design-guidelines`, thêm `design:accessibility-review` nếu có) trên từng màn.
- Đầu ra: `docs/ra-soat-ui.md` (bảng lỗi: màn, vấn đề, mức độ, cách sửa, đợt sửa) + ảnh trong `docs/screenshots/ui-audit/`. Không sửa code.

### Đợt UI-2: Hoàn thiện Design System (≈ 1 ngày)
- Bổ sung token còn thiếu vào `styles.css` và bảng trong `tabby-ui`: thang chữ đủ dùng (12/13/14/16/18/20 px, đổi hết sang một đơn vị), độ đậm, chiều cao dòng, bóng (1 mức cho hộp thoại), màu trạng thái (thành công, cảnh báo, thông tin, tab ngủ), màu hover/active/disabled.
- Class nút chung (`.btn`, `.btn-primary`, `.btn-danger`, `.btn-icon`), ô nhập/select chung, `:focus-visible` toàn app.
- Chuyển **toàn bộ** mã màu, bo góc, cỡ chữ cứng sang token. Mục tiêu: 0 mã màu cứng ngoài `:root`.
- Thêm test nhỏ kiểm `styles.css` không còn mã màu ngoài `:root` để giữ kỷ luật về sau.
- Giao diện gần như không đổi về bố cục; chỉ thống nhất. Ảnh trước/sau trong PR.

### Đợt UI-3: Sửa từng màn theo danh sách audit (≈ 1–2 ngày)
- Thứ tự theo tần suất dùng: sidebar + cây tài khoản → thanh tab + thanh địa chỉ → form tài khoản/loại → khóa PIN + bảo mật → MCP → còn lại.
- Mỗi màn: đủ trạng thái (mặc định, hover, focus, active, disabled, đang tải, lỗi, trống), đi được bằng bàn phím, chữ rà bằng `design:ux-copy`, vừa ở 900×600 và scale 150 %.
- Không thêm hiệu ứng động trừ khi giúp hiểu thao tác (ví dụ tab đang tải).
- Có thể chia thành 2 PR nếu danh sách dài.

### Đợt UI-4: Review và đánh bóng (≈ 0,5 ngày)
- Chạy lại critique + kiểm trợ năng trên toàn app, sửa lỗi còn lại.
- Cập nhật ảnh trong `docs/screenshots/`, cập nhật `tabby-ui` (quy tắc mới học được), thêm mục "Tự kiểm tra" bằng skill đã cài.
- Tiêu chí xong (mục 5) đạt hết.

Tổng: khoảng 3–4 ngày việc. Đề xuất làm **sau** giai đoạn 2 đợt 3 (thùng rác, danh sách 1000 tài khoản) hoặc xen trước nó, tùy chủ dự án (mục 6, câu hỏi 2). Nếu làm trước, đợt 3 sẽ dựng màn mới thẳng trên Design System mới, đỡ sửa lại.

## 5. Tiêu chí hoàn thành

- 0 mã màu cứng ngoài `:root`; bo góc và cỡ chữ chỉ dùng token.
- Mọi phần tử bấm được có `:focus-visible` rõ, đi hết app bằng bàn phím được.
- Tương phản chữ ≥ 4.5:1 (chữ thường) và ≥ 3:1 (chữ lớn, viền ô nhập).
- Mọi màn đủ trạng thái trống / lỗi / đang tải; không nút nào không có hành động.
- Không tràn chữ ở 900×600, vi và en, scale 100 % và 150 %.
- Không đổi chức năng: toàn bộ test hiện có vẫn xanh, e2e vẫn chạy; lệnh chuẩn `npm run lint && npm run typecheck && npm test && npm run build` xanh.

## 6. Câu hỏi cho chủ dự án

1. ~~Cách cài 4 skill~~: đã chốt 2026-12-19, chép vào repo.
2. **Thứ tự**: làm các đợt UI trước hay sau giai đoạn 2 đợt 3?
3. **Mức thay đổi hình thức**: giữ đúng hướng Fluent tối giản hiện tại và chỉ làm nhất quán (đề xuất), hay muốn làm mới hẳn diện mạo?
