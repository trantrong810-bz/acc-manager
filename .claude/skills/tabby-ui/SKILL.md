---
name: tabby-ui
description: Dùng khi làm hoặc sửa giao diện app Tabby (src/renderer: component React, styles.css, chữ i18n vi/en). Quy tắc thiết kế, token màu/khoảng cách, mẫu component, chữ hiển thị, trợ năng và cách tự kiểm tra bằng ảnh chụp.
---

# Giao diện Tabby

Tabby là app desktop Windows 11 để mở song song nhiều tài khoản web. Người dùng nhìn danh sách tới 1000 tài khoản và 20–40 tab cùng lúc, nên giao diện phải **gọn, dễ quét mắt, ổn định**, giống một app Windows 11 chứ không giống trang web marketing.

Đọc skill này trước khi sửa bất cứ file nào trong `src/renderer/`. Làm xong thì chạy hết mục "Tự kiểm tra" ở cuối.

## 1. Hướng thiết kế

- **Phong cách Windows 11 (Fluent) tối giản**: nền xám rất nhạt, bề mặt trắng, viền mảnh, bo góc nhỏ, một màu nhấn xanh. Không gradient, không bóng đổ đậm, không icon trang trí thừa.
- **Mật độ vừa phải**: hàng danh sách cao 32 px, khoảng cách theo bội số 4 px. Ưu tiên hiển thị được nhiều tài khoản mà vẫn dễ bấm.
- **Nội dung trang web là nhân vật chính**: khung app (sidebar, thanh tab, thanh địa chỉ) phải nhẹ và không chiếm chỗ.
- **Nhất quán hơn sáng tạo**: trước khi tạo kiểu mới, tìm component hoặc class đã có (`Dialog.tsx`, `ConfirmDialog.tsx`, `form-error.ts`, các class trong `styles.css`) và dùng lại.

## 2. Token

Token khai báo trong `:root` của `src/renderer/src/styles.css`. **Code mới chỉ dùng `var(--...)`**, không viết mã màu hay số px lẻ. Khi sửa một khối CSS cũ còn mã màu cứng, đổi sang token gần nhất trong cùng lần sửa.

| Nhóm        | Token                                                  | Giá trị                         | Dùng cho                        |
| ----------- | ------------------------------------------------------ | ------------------------------- | ------------------------------- |
| Nền         | `--color-bg`                                           | `#f5f5f5`                       | nền cửa sổ                      |
|             | `--color-surface`                                      | `#fff`                          | thẻ, hộp thoại, ô nhập          |
|             | `--color-surface-muted`                                | `#ececec`                       | sidebar                         |
|             | `--color-selected`                                     | `#d5e6fb`                       | hàng/tab đang chọn              |
| Chữ         | `--color-text`                                         | `#1a1a1a`                       | chữ chính                       |
|             | `--color-text-muted`                                   | `#666`                          | chú thích, trạng thái trống     |
| Viền        | `--color-border`                                       | `#c4c4c4`                       | ô nhập, nút phụ                 |
|             | `--color-border-subtle`                                | `#d0d0d0`                       | đường chia vùng                 |
| Nhấn        | `--color-accent`                                       | `#2f6fdb`                       | nút chính, liên kết, viền focus |
|             | `--color-accent-text`                                  | `#fff`                          | chữ trên nền nhấn               |
| Lỗi         | `--color-danger`                                       | `#b3261e`                       | chữ lỗi                         |
|             | `--color-danger-strong`                                | `#c62828`                       | nút xóa                         |
| Khoảng cách | `--space-1` … `--space-6`                              | 4, 8, 12, 16, 24, 32 px         | padding, gap                    |
| Bo góc      | `--radius-sm` / `--radius-md`                          | 4 / 8 px                        | nút, ô nhập / hộp thoại, thẻ    |
| Chữ         | `--font-size-sm` / `--font-size-md` / `--font-size-lg` | 13 / 14 / 18 px                 | phụ / thường / tiêu đề          |
| Focus       | `--focus-ring`                                         | `0 0 0 2px var(--color-accent)` | `:focus-visible`                |

Thêm token mới chỉ khi không token nào khớp, và ghi vào bảng này trong cùng commit.

## 3. Mẫu component

- **Nút**: chính (nền `--color-accent`, chữ trắng), phụ (nền trắng, viền `--color-border`), nguy hiểm (nền `--color-danger-strong`, chỉ cho hành động xóa). Mỗi màn hình tối đa một nút chính. Nút chỉ có icon phải có `aria-label` và `title`.
- **Ô nhập**: luôn có `<label>` gắn với ô. Lỗi hiện ngay dưới ô hoặc cuối form bằng `role="alert"` và class `field-error`. Thông báo thành công dùng `role="status"`. Không dùng `alert()`/`confirm()` của trình duyệt: dùng `ConfirmDialog`.
- **Hộp thoại**: dùng `Dialog.tsx` (thẻ `<dialog>` modal: tiêu đề, focus vào ô đầu tiên, Esc để đóng). Khi hộp thoại mở, trang web của tab bị ẩn (đã làm sẵn ở main): không tự vẽ lớp phủ khác.
- **Danh sách tài khoản**: hàng 32 px, một dòng chữ `ID (tên hiển thị) - tên đăng nhập` cắt bằng dấu "…" khi dài, màu loại ở chấm tròn đầu hàng. Danh sách dài phải cuộn mượt với 1000 hàng (không render lại cả danh sách khi gõ tìm).
- **Trạng thái trống / đang tải / lỗi**: mỗi màn hình đều có đủ ba trạng thái, câu ngắn nói người dùng làm gì tiếp.
- **Icon**: ký tự Unicode đơn giản hoặc SVG inline nhỏ; không thêm thư viện icon (file cài phải nhỏ, xem `docs/quyet-dinh.md`).

## 4. Chữ hiển thị

- Mọi chữ qua i18next, thêm khóa **cùng lúc** vào `src/renderer/src/i18n/vi.json` và `en.json` (cùng tên khóa, test kiểm tra hai file khớp nhau).
- Tiếng Việt là bản chính: câu ngắn, viết hoa chữ đầu câu, không thuật ngữ kỹ thuật (không "partition", "IPC", "token" trừ màn MCP dành cho người dùng nâng cao).
- Nút là động từ: "Lưu", "Thêm tài khoản", "Xóa vĩnh viễn". Lỗi nói chuyện gì sai và cách sửa: "Mật khẩu chính phải gồm đúng 6 chữ số."
- Nếu có skill `design:ux-copy` thì dùng nó để rà chữ của màn hình mới.

## 5. Trợ năng

- Đi được toàn bộ bằng bàn phím: Tab theo thứ tự đọc, Enter gửi form, Esc đóng hộp thoại, `:focus-visible` luôn thấy rõ (`--focus-ring`).
- Tương phản chữ thường ≥ 4.5:1 với nền (token ở trên đã đạt; đừng làm nhạt thêm `--color-text-muted`).
- Không dùng màu là cách duy nhất để báo trạng thái (thêm chữ hoặc icon).
- Test component tìm phần tử theo vai trò và nhãn (`getByRole`, `getByLabelText`), như các file `*.test.tsx` hiện có. Nếu có skill `design:accessibility-review` thì chạy cho màn hình mới.

## 6. Giới hạn kỹ thuật

- React 19 + CSS thuần trong `styles.css`; không thêm framework CSS hay thư viện UI (giữ file cài nhỏ).
- Cửa sổ nhỏ nhất 900×600 (`src/main/window-options.ts`): giao diện không được tràn hay chồng chữ ở kích thước này.
- `src/renderer/src/env.d.ts` và `src/preload/index.ts` là file chỉ Claude sửa (xem `CLAUDE.md`). DeepSeek làm UI thì dán mục 2–5 của skill này vào đề bài.

## 7. Skill hỗ trợ trong repo

Bốn skill ngoài nằm cạnh skill này (nguồn và quy tắc ở `.claude/skills/README.md`). Skill này đứng trên hết khi chúng gợi ý khác.

- `frontend-design`: khi dựng màn mới, để bố cục và chữ có chủ đích.
- `ui-ux-pro-max`: tra quy tắc UX, màu, chữ, trợ năng; không dùng để đổi phong cách Fluent.
- `impeccable`: critique và polish màn đã làm.
- `web-design-guidelines`: rà code giao diện theo quy tắc trợ năng và tương tác.

## 8. Tự kiểm tra

1. `npm run lint && npm run typecheck && npm test && npm run build` xanh.
2. Chụp ảnh màn hình đã sửa: chạy app bằng Playwright `_electron` dưới `xvfb-run -a` như `scripts/e2e/*.mjs` (cài tạm `npm i --no-save playwright-core`), chụp ở 1280×860 và 900×600, xem ảnh và so với mục 1–5. Ảnh cho chủ dự án xem dùng `deviceScaleFactor: 2`.
3. Xem cả hai ngôn ngữ (chữ tiếng Anh thường dài hơn) và trạng thái trống/lỗi.
4. Nếu e2e ghi đè `docs/screenshots/`, chạy `git checkout docs/screenshots` trừ khi cố ý cập nhật ảnh.
