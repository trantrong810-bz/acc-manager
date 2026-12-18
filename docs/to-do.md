# To-do

Danh sách việc chờ làm, xếp theo ưu tiên. Làm xong việc nào thì xoá dòng đó (ghi quyết định vào `docs/quyet-dinh.md`). Việc trong đợt đang chạy vẫn theo `docs/plans/`.

## Ưu tiên cao nhất (chủ dự án, 2026-12-19)

- [ ] **Mật khẩu chính bằng số, đúng 6 số** (hiện tại: ít nhất 8 ký tự bất kỳ, `MIN_MASTER_PASSWORD` trong `src/shared/validation.ts`). Cần chốt với chủ dự án trước khi làm: 6 số chỉ có 1 triệu khả năng, nên nếu ai lấy được file dữ liệu (hoặc bản đồng bộ trên Google Drive sau này) thì dò ra được trong vài ngày dù có Argon2id. PIN khóa tạm đã là 6 số.
- [ ] **Thêm skill giao diện** (ví dụ `.claude/skills/` trong repo) để Claude và agent làm giao diện app đẹp, nhất quán hơn.
- [ ] **Có sẵn 2 loại tài khoản: Facebook và Muse (muse.ai)** khi mở app lần đầu.

## Tiếp theo

- [ ] Đổi tên repo GitHub `acc-manager` → `tabby`, thư mục máy chủ dự án `D:\dev\acc-manager` → `D:\dev\tabby`.
- [ ] Giai đoạn 2 đợt 3: thùng rác, chọn nhiều để xóa/khôi phục, kéo thả, tìm theo ghi chú/thẻ, danh sách 1000 tài khoản.
- [ ] Chủ dự án gửi số đo RAM thật (10/20/40 tab) trước đợt 4.
- [ ] Chốt thời điểm làm thao tác trên trang muse.ai (tạo ảnh/video và tải về).
