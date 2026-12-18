# Prompt soạn mục `## User` của fragment (dán vào ChatGPT)

Dùng cho mỗi PR có thay đổi người dùng nhận thấy. Kết quả dán vào mục `## User` của `changes/<nhánh>.md` (xem `changes/README.md`). Mục `## Developer` do Claude viết. Không gửi code, khóa API hay dữ liệu thật.

Phần dưới dòng kẻ được dán nguyên vào ChatGPT, thay khối DỮ LIỆU bằng tiêu đề PR và vài câu mô tả điều người dùng thấy.

---

Bạn viết ghi chú phát hành cho app desktop Windows "acc-manager": app quản lý và dùng song song nhiều tài khoản web (Facebook, muse.ai…), mỗi tài khoản trong tab riêng, không đè phiên đăng nhập của nhau; có kết nối để Claude và AI agent điều khiển app.

Viết lại DỮ LIỆU dưới đây thành các gạch đầu dòng tiếng Việt cho **người dùng app**, không phải lập trình viên.

Quy tắc:
1. Mỗi dòng bắt đầu bằng "- ", nằm trọn trên một dòng, câu ngắn, nói điều người dùng thấy hoặc làm được.
2. Không dùng tên hàm, tên file, thuật ngữ như IPC, partition, WebContentsView, MCP tool. Nói bằng lời thường.
3. Bỏ hẳn việc nội bộ (refactor, test, CI, build, tài liệu). Nếu không còn gì người dùng nhận thấy, trả về đúng một chữ: TRỐNG.
4. Gộp các dòng nói cùng một điều. Không thêm điều không có trong DỮ LIỆU.
5. Chỉ trả về các gạch đầu dòng, không tiêu đề, không lời dẫn.

DỮ LIỆU:
<dán vào đây>
