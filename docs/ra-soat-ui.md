# Rà soát giao diện (đợt UI-1)

Ngày: 2026-12-19 · Bản: 0.11.0 · Kế hoạch: `docs/plans/ui-ux-ke-hoach.md`.

Chủ dự án đã chọn **làm mới hẳn** diện mạo (2026-12-19), nên bản rà soát này dùng diện mạo cũ làm bằng chứng: ghi lại cái gì cản người dùng, để bản thiết kế mới (đợt UI-2) tránh được. Không sửa code trong đợt này.

## Cách làm

- Ảnh: `scripts/e2e/ui-audit.mjs` chạy app thật (dữ liệu tạm, trang thử trên 127.0.0.1), chụp 15 trạng thái × tiếng Việt/tiếng Anh × cửa sổ 1280×860 và 900×600 (nhỏ nhất). Ảnh ở `docs/screenshots/ui-audit/<số>-<tên>-<vi|en>-<1280|900>.png`. Chạy lại: xem đầu file script.
- Kiểm theo skill trong repo: `tabby-ui`, `impeccable` (chế độ Operate: app làm việc, cần dễ quét mắt và nhất quán; lệnh `detect` không báo lỗi mẫu "AI slop" nào), `web-design-guidelines` (rà code `src/renderer/`), `ui-ux-pro-max` (quy tắc UX và trợ năng).
- Mức độ: **Cao** = cản thao tác chính hoặc trợ năng; **Vừa** = làm chậm, khó hiểu, thiếu nhất quán rõ; **Thấp** = chi tiết hoàn thiện.

## 1. Vấn đề chung (mọi màn)

| # | Vấn đề | Mức | Bằng chứng |
|---|---|---|---|
| C1 | Không có hệ thống thị giác chung: 27 mã màu, 7 kiểu bo góc, 12 cỡ chữ trộn `rem`/`px`; mỗi màn tự viết kiểu nút. Token có từ 0.10.1 nhưng code cũ chưa dùng. | Cao | `styles.css` |
| C2 | Không có `:focus-visible` nào. Ô nhập ở màn khóa có viền focus **cam** (mặc định trình duyệt), khác màu nhấn xanh của app. | Cao | 01, 16 |
| C3 | Chỉ 4 chỗ có `:hover`; phần lớn nút không đổi khi rê chuột hay bấm. | Vừa | `styles.css` |
| C4 | Ba kiểu nút khác nhau: nút xanh đặc (khóa, đo RAM), nút viền trắng (sidebar, hộp thoại), nút mặc định hệ điều hành xám (Bảo mật). | Vừa | 13, 15 |
| C5 | Tên app hiện là "Quản lý tài khoản" / "Account Manager", không phải "Tabby". | Thấp | 03 |
| C6 | Bảng số (RAM) không dùng chữ số đều cột (`tabular-nums`). | Thấp | 13 |
| C7 | Chữ có dấu nháy thẳng `"…"` thay vì nháy cong `“…”`. | Thấp | `vi.json` |

## 2. Thanh bên (sidebar) và danh sách tài khoản

Đây là màn dùng nhiều nhất (tới 1000 tài khoản, 20–40 tab).

| # | Vấn đề | Mức | Ảnh |
|---|---|---|---|
| S1 | Tên dài **không cắt bằng "…"** mà đẩy cả danh sách sang ngang, sinh **thanh cuộn ngang** trong sidebar. | Cao | 07, 12 |
| S2 | Ở cửa sổ 900×600, khối 4 nút to cuối sidebar (MCP, Đo RAM, Bảo mật, Khóa app) + chọn ngôn ngữ chiếm gần **nửa chiều cao**, danh sách chỉ còn ~7 dòng. | Cao | 12-900 |
| S3 | Không phân biệt tài khoản **đang mở tab** với tài khoản chưa mở; chỉ tài khoản đang xem có nền xanh. Với 20–40 tab, người dùng không biết tab nào đang chạy hay đang ngủ. | Cao | 12 |
| S4 | Nút thêm loại `+` ở góc tiêu đề rất nhỏ, mờ, dễ bỏ qua; nút `+` / `⋯` trên mỗi dòng luôn hiện, làm dòng rối. | Vừa | 03 |
| S5 | Menu `⋯` (Sửa/Xóa) đè lên dòng bên cạnh, không có viền/bóng rõ, không có icon; menu không nằm sát nút đã bấm. | Vừa | 10 |
| S6 | Dòng tài khoản `1 (Thư 1) - 5@x.vn` dày chữ: ID, tên, tên đăng nhập cùng độ đậm, khó quét mắt. | Vừa | 07 |
| S7 | Danh sách không ảo hóa: 1000 tài khoản sẽ render cả 1000 dòng (đợt 3 cần). | Vừa | `Sidebar.tsx` |
| S8 | Chọn ngôn ngữ là `<select>` mặc định hệ điều hành nằm ở sidebar; việc ít dùng chiếm chỗ của việc dùng nhiều. | Thấp | 03 |
| S9 | Tìm kiếm không có biểu tượng, không có nút xóa nhanh; trạng thái "không thấy" chỉ là danh sách trống. | Thấp | 08, 09 |

## 3. Thanh tab, thanh địa chỉ, thanh mật khẩu

| # | Vấn đề | Mức | Ảnh |
|---|---|---|---|
| T1 | Tab chỉ có chữ, không có màu loại hay biểu tượng trang; nhiều tab cùng loại khó phân biệt. Chữ tab lặp lại định dạng dài của sidebar. | Vừa | 12 |
| T2 | Thanh địa chỉ bo tròn hẳn (pill), khác mọi ô nhập khác; nút quay lại/tiến tới mờ, nhỏ. | Vừa | 12 |
| T3 | Thanh "Chép tên đăng nhập" chiếm cả một hàng riêng cho một nút nhỏ, đẩy trang web xuống. | Vừa | 12 |
| T4 | Khi mở hộp thoại, trang web bị ẩn và vùng tab thành nền xám trống: đúng về bảo mật nhưng trông như lỗi. | Thấp | 11 |

## 4. Hộp thoại và form

| # | Vấn đề | Mức | Ảnh |
|---|---|---|---|
| D1 | Lỗi chỉ được kiểm khi bấm "Lưu" và mỗi lần chỉ báo **một** lỗi (ở đây: tên trống); trang chủ sai định dạng chưa được báo, người dùng phải sửa và lưu nhiều lần mới thấy hết lỗi. | Vừa | 05 |
| D2 | Ô chọn màu là ô màu mặc định của hệ điều hành + ô tích "Dùng màu" riêng: hai bước cho một việc. | Thấp | 04 |
| D3 | Xác nhận xóa loại ghi "và cả 0 tài khoản" khi loại trống: câu thừa. | Thấp | 11 |
| D4 | Hộp thoại không có nút đóng `×`; chỉ Esc hoặc "Hủy". | Thấp | 04 |
| D5 | Ô nhập thiếu `type`/`autoComplete`/`spellCheck` phù hợp (tên đăng nhập, URL). | Thấp | `AccountForm.tsx`, `AccountTypeForm.tsx` |

## 5. Màn Bảo mật, MCP, Đo RAM

| # | Vấn đề | Mức | Ảnh |
|---|---|---|---|
| P1 | **Bảo mật**: nhãn khi nằm trên ô, khi nằm cùng hàng ("Mật khẩu chính mới[ô]"), ô dài ngắn khác nhau; tiêu đề màu xám nhạt (tương phản thấp); nút kiểu mặc định hệ điều hành; khoảng cách giữa các nhóm không đều. Màn quan trọng nhưng trông chưa hoàn thiện nhất. | Cao | 15 |
| P2 | **MCP**: chữ và ô dính nhau ("Mã truy cập••••••••"), nút "Đổi cổng" mờ như bị tắt, khối lệnh không có nền phân biệt, danh sách tài khoản được thấy xếp ngang trên một dòng cùng ô tích. | Vừa | 14 |
| P3 | Ba màn này thay vùng tab, nhưng nút mở chúng lại đổi chữ thành "Quay lại tab" tại chỗ: vị trí nút "Quay lại" thay đổi theo màn, khó đoán. | Vừa | 13, 14, 15 |
| P4 | **Đo RAM**: hai nút chính màu xanh đặt cạnh nhau (tối đa một nút chính mỗi màn theo `tabby-ui`); "Mở 10 tab thử" là công cụ thử nghiệm lẫn với thông tin cho người dùng. | Thấp | 13 |

## 6. Màn khóa

| # | Vấn đề | Mức | Ảnh |
|---|---|---|---|
| L1 | Viền focus cam (xem C2). | Vừa | 01, 16 |
| L2 | Không có tên/biểu tượng app; người dùng mở máy thấy một hộp trắng giữa màn hình không rõ của app nào. | Thấp | 16 |
| L3 | Lỗi "mật khẩu không khớp" hiện cuối form, xa ô sai. | Thấp | 02 |

## 7. Điều làm tốt (giữ trong bản mới)

- Câu chữ tiếng Việt ngắn, rõ, đúng giọng; tiếng Anh vừa khung ở 900×600.
- Mọi nút chỉ có icon đã có `aria-label`; form dùng `<label>`; có 25 chỗ `role="alert"`/`role="status"` báo lỗi và kết quả.
- Xóa luôn hỏi lại; hộp thoại có Esc, focus vào ô đầu.
- Màn khóa tập trung một việc, nút chính rõ.

## 8. Ưu tiên cho bản thiết kế mới

1. Sidebar dày đặc mà dễ quét: cắt chữ "…", trạng thái tab (đang chạy / ngủ / chưa mở), thao tác dòng chỉ hiện khi rê chuột hoặc focus, ảo hóa danh sách (S1–S7).
2. Đưa MCP, Đo RAM, Bảo mật, ngôn ngữ vào **một chỗ Cài đặt** thay cho 4 nút to; giữ "Khóa app" là một nút nhỏ luôn thấy (S2, S8, P3).
3. Một bộ component dùng chung: nút (chính/phụ/nguy hiểm/icon), ô nhập, ô tích, menu, hộp thoại, bảng; `:focus-visible`, hover, active, disabled cho mọi cái (C1–C4).
4. Vùng tab gọn: tab có chấm màu loại, thanh địa chỉ và nút chép tên đăng nhập gộp một hàng (T1–T3).
5. Màn Bảo mật và MCP theo một mẫu trang cài đặt chung: nhãn trên ô, nhóm có tiêu đề, một nút chính mỗi nhóm (P1, P2).
