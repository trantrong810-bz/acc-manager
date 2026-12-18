# To-do

Danh sách việc chờ làm, xếp theo ưu tiên. Làm xong việc nào thì xoá dòng đó (ghi quyết định vào `docs/quyet-dinh.md`). Việc trong đợt đang chạy vẫn theo `docs/plans/`.

## Ưu tiên cao nhất (chủ dự án, 2026-12-19)

- [ ] **Mật khẩu chính đúng 6 chữ số** (đã chốt 2026-12-19, xem `docs/quyet-dinh.md`): không gắn tài khoản Windows, không mã khôi phục; sai 5 lần liên tiếp chờ 1 phút, thêm 5 lần nữa chờ 5 phút, sau đó mỗi 5 lần sai chờ 5 phút; bộ đếm nhớ qua các lần mở app. Hiện tại: ít nhất 8 ký tự (`MIN_MASTER_PASSWORD` trong `src/shared/validation.ts`).
- [ ] **Thêm skill giao diện** (ví dụ `.claude/skills/` trong repo) để Claude và agent làm giao diện app đẹp, nhất quán hơn.

## Tiếp theo

- [ ] Giai đoạn 2 đợt 3: thùng rác, chọn nhiều để xóa/khôi phục, kéo thả, tìm theo ghi chú/thẻ, danh sách 1000 tài khoản.
- [ ] Chủ dự án gửi số đo RAM thật (10/20/40 tab) trước đợt 4.
- [ ] Chốt thời điểm làm thao tác trên trang muse.ai (tạo ảnh/video và tải về).
