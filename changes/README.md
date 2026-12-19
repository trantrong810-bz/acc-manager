# Fragment thay đổi

Mỗi PR thêm **đúng một** file ở đây, tên là tên nhánh, thay `/` bằng `-`: nhánh `feat/dark-mode` → `changes/feat-dark-mode.md`. `npm run release` gộp các fragment thành version mới, `CHANGELOG.md` (cho lập trình viên) và `RELEASE_NOTES.md` (cho người dùng), rồi xoá fragment. Script bỏ qua file `README.md` này.

Quy trình đầy đủ: [`docs/conventions/release-conventions.md`](../docs/conventions/release-conventions.md).

## Mẫu

```markdown
---
bump: minor
---

## User

- Thêm chế độ tối, tự đổi theo cài đặt của hệ điều hành

## Developer

- Add nativeTheme listener in main process and theme IPC channel
```

## Quy tắc

- `bump`:
  - `major` cho thay đổi phá vỡ;
  - `minor` cho khả năng mới;
  - `patch` cho sửa lỗi, tài liệu, công cụ hoặc refactor.
- `release: true` (tùy chọn, chỉ cho bản patch sửa lỗi gấp): sau khi merge, workflow đăng GitHub Release ngay dù chỉ là patch. Bản minor/major luôn được đăng nên không cần dòng này. Không có dòng này thì bản patch chỉ được gắn tag; ghi chú của nó sẽ gộp vào lần phát hành sau.
- `## User`: gạch đầu dòng bằng lời thường, tiếng Việt, chỉ những gì người dùng nhận thấy. Để trống nếu thay đổi chỉ là nội bộ; khi đó ghi chú phát hành ghi "Cải thiện bên trong app, không có thay đổi bạn nhìn thấy."
  - Mục này do ChatGPT soạn theo `docs/prompts/fragment-user-chatgpt.md`.
- `## Developer`: gạch đầu dòng kỹ thuật (module, IPC, API, migration, việc cần làm tiếp). Cần ít nhất một dòng; Claude viết.
- Mỗi gạch đầu dòng (`- `) nằm trọn trên một dòng. Bắt buộc có cả hai mục, không có mục nào khác.
- Không sửa tay `version`, `CHANGELOG.md` hay `RELEASE_NOTES.md`: chỉ `npm run release` ghi vào chúng.
