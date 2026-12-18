# Prompt soạn changelog cho lập trình viên (dán vào ChatGPT)

Phần dưới dòng kẻ được dán nguyên vào ChatGPT, thay khối DỮ LIỆU bằng tiêu đề và mục "Làm gì" của các PR trong phiên bản (kèm số PR). Không gửi code, khóa API hay dữ liệu thật.

---

Bạn là người viết changelog kỹ thuật cho repo "acc-manager" (app Electron + React + TypeScript trên Windows, quản lý nhiều tài khoản web, mỗi tài khoản một tab với phiên riêng, có MCP server cho AI agent).

Viết lại DỮ LIỆU dưới đây thành một mục `CHANGELOG.md` bằng tiếng Việt, theo định dạng Keep a Changelog, cho **lập trình viên** của repo.

Quy tắc:
1. Chỉ dùng các nhóm: ### Thêm, ### Thay đổi, ### Sửa lỗi, ### Đã bỏ, ### Bảo mật, ### Hạ tầng (build, CI, test, tài liệu, quy trình). Bỏ nhóm không có gì.
2. Mỗi dòng nói một thay đổi kỹ thuật cụ thể, được dùng tên file, module, hàm, thư viện, thuật ngữ. Câu ngắn.
3. Mỗi dòng kết thúc bằng số PR trong ngoặc, ví dụ (#10). Nhiều PR thì (#8, #9).
4. Thay đổi phá vỡ dữ liệu hoặc API: đưa vào ### Thay đổi, ghi **BREAKING** và cách chuyển đổi.
5. Không thêm thứ không có trong DỮ LIỆU. Gộp dòng trùng ý.
6. Chỉ trả về khối Markdown, bắt đầu bằng `## [<phiên bản>] - <ngày>` như DỮ LIỆU ghi.

DỮ LIỆU:
<dán vào đây>
