# Ghi chú phát hành

Những gì người dùng app nhận thấy ở mỗi phiên bản, viết bằng lời thường. Ghi chú kỹ thuật cho lập trình viên nằm ở [CHANGELOG.md](CHANGELOG.md). Định dạng theo [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/), đánh số phiên bản theo [SemVer](https://semver.org/lang/vi/).

## [Chưa phát hành]

## [0.0.1] - 2026-12-18

### Mới

- Hiển thị cửa sổ chính với thanh bên và vùng nội dung.
- Chuyển đổi ngôn ngữ giữa tiếng Việt và tiếng Anh.
- Tự động lưu ngôn ngữ đã chọn và sử dụng lại khi mở app lần sau.
- Quản lý loại tài khoản: thêm, sửa và xóa với các thông tin tên, trang chủ và màu sắc.
- Quản lý tài khoản: thêm, sửa và xóa với tên hiển thị và tên đăng nhập.
- Hiển thị tài khoản theo dạng cây, phân nhóm theo loại; hỗ trợ thu gọn và mở rộng từng nhóm.
- Tìm tài khoản theo tên hoặc tên đăng nhập, không cần gõ dấu.
- Lưu dữ liệu tự động và giữ nguyên sau khi đóng rồi mở lại ứng dụng.
- Kiểm tra dữ liệu khi lưu và hiển thị lỗi bên dưới ô nhập, chẳng hạn địa chỉ trang chủ không hợp lệ.
- Xác nhận trước khi xóa loại tài khoản và thông báo số tài khoản bị xóa theo.
- Mở tài khoản thành tab riêng bằng cách nhấn vào tài khoản trên thanh bên.
- Mỗi tài khoản giữ phiên đăng nhập riêng, nên nhiều tài khoản cùng một trang mở song song không đè nhau.
- Sử dụng thanh tab để chuyển đổi và đóng tab.
- Sử dụng thanh địa chỉ với các nút quay lại, tiến tới và tải lại trang.
- Đăng nhập bằng Google hoặc Facebook ngay trong đúng tài khoản đang sử dụng.
- Giữ trạng thái đăng nhập sau khi đóng tab hoặc thoát ứng dụng.
- Thêm màn hình Đo RAM để theo dõi lượng RAM của từng tab, tổng RAM ứng dụng và RAM còn trống của máy. Số liệu tự động cập nhật mỗi 5 giây.
- Thêm nút Mở N tab thử (1–60) để mở nhanh nhiều tài khoản đã có, phục vụ kiểm tra mức sử dụng RAM.
- Thêm chức năng xuất kết quả đo RAM ra file CSV, hỗ trợ tiếng Việt và mở bằng Excel.
- Cho phép chuyển đổi nhanh giữa màn hình Đo RAM và các tab tài khoản.
- Thêm màn hình MCP cho AI trên thanh bên, cho phép Claude và các AI agent điều khiển acc-manager.
- Cho phép AI xem, tìm kiếm, thêm, sửa tài khoản và loại tài khoản.
- Cho phép AI mở, chuyển đổi, đóng và điều hướng các tab; đọc nội dung trang, chụp ảnh tab đang hiển thị và xem mức sử dụng RAM.
- Thêm tùy chọn bật/tắt kết nối AI, cấu hình cổng và mã truy cập.
- Thêm đoạn cấu hình có thể sao chép cho Claude Code và Claude Desktop.
- Cho phép chọn loại tài khoản và tài khoản cụ thể mà AI được phép sử dụng.
- Hiển thị trạng thái kết nối và nhật ký hoạt động của AI.

### Thay đổi

- Căn chỉnh khoảng cách giữa nhãn và danh sách chọn ngôn ngữ để dễ quan sát.

### Bảo mật

- Trang web trong tab không được dùng camera, micro, vị trí và thông báo (chặn sẵn).
- Giới hạn kết nối AI trong máy tính đang chạy ứng dụng và yêu cầu mã truy cập.
- Tắt kết nối AI theo mặc định.
- Tạo mã truy cập mới để vô hiệu hóa mã cũ.
- Chặn trang web lạ gửi lệnh vào kết nối AI.
- Yêu cầu người dùng xác nhận trước khi AI xóa. Tự động từ chối nếu không được xác nhận trong 60 giây.
- Ngăn AI truy cập cookie và mật khẩu tài khoản.
- Che thông tin nhạy cảm trong nhật ký hoạt động.
