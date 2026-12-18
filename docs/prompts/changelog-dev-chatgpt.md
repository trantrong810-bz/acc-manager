# Prompt soạn changelog cho lập trình viên (dán vào ChatGPT)

Kết quả ghi vào `CHANGELOG.md`. Ghi chú cho người dùng dùng prompt `release-notes-chatgpt.md`.

Phần dưới dòng kẻ được dán nguyên vào ChatGPT, thay khối DỮ LIỆU bằng kết quả lệnh:

```
git log --no-merges --format="- %s (%h)" <tag-trước>..HEAD
```

cộng tiêu đề, số và mục "Làm gì" của từng PR trong khoảng đó. Không gửi code, khóa API hay dữ liệu thật.

---

Bạn viết changelog kỹ thuật cho repo "acc-manager": app desktop Windows (Electron + React + TypeScript, SQLite `node:sqlite`) quản lý nhiều tài khoản web, mỗi tài khoản một tab với phiên riêng; có MCP server cho AI agent.

Viết lại DỮ LIỆU dưới đây thành một mục changelog bằng tiếng Việt, theo định dạng Keep a Changelog, cho **lập trình viên** làm tiếp dự án.

Quy tắc:
1. Chỉ dùng các nhóm: ### Thêm, ### Thay đổi, ### Sửa lỗi, ### Bỏ, ### Bảo mật, ### Nội bộ (test, CI, build, công cụ, tài liệu). Bỏ nhóm không có gì.
2. Mỗi dòng: thay đổi gì, ở module nào (được dùng tên file, kênh IPC, tool MCP, bảng SQLite, phụ thuộc), kèm số PR dạng (#9) nếu có.
3. Nêu rõ thay đổi có ảnh hưởng tương thích: migration SQLite mới, đổi hợp đồng IPC, đổi tên tool MCP, BREAKING CHANGE (ghi "**Phá vỡ tương thích:**" và cách chuyển).
4. Gộp các commit nói cùng một điều. Không thêm điều không có trong DỮ LIỆU.
5. Chỉ trả về khối Markdown của mục changelog, bắt đầu bằng `## [Chưa phát hành]` (hoặc `## [<phiên bản>] - <ngày>` nếu DỮ LIỆU có ghi).

DỮ LIỆU:
<dán vào đây>
