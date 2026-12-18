# Quy định Git cho acc-manager

Cập nhật: 2026-12-18 · Áp dụng cho mọi người và mọi AI (Claude, DeepSeek) làm trong repo.

## 1. Nhánh

- `main` luôn chạy được và đóng gói được. **Không ai push thẳng vào `main`**; mọi thay đổi đi qua pull request.
- Tên nhánh: `<loại>/<mô-tả-ngắn>`, chữ thường, gạch nối. Ví dụ `feat/sqlite-crud`, `fix/oauth-popup-partition`, `docs/huong-dan-thu`.
- Loại nhánh: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `build`, `ci`.
- Ngoại lệ: phiên Claude trên web bắt buộc dùng nhánh `claude/...`. Vẫn theo mọi quy định khác.
- Mỗi đợt trong `docs/plans/` là một nhánh và một PR. Xong PR thì xóa nhánh.

## 2. Commit: Conventional Commits

Dạng: `<loại>(<phạm vi>): <mô tả>`, viết bằng **tiếng Anh**, thể mệnh lệnh, không quá 72 ký tự, không có dấu chấm cuối.

```
feat(tabs): open each account in its own partition
fix(mcp): reject requests without a valid token
test(db): cover soft delete of account types
```

- Loại: `feat` (tính năng mới), `fix` (sửa lỗi), `perf`, `refactor`, `test`, `docs`, `build`, `ci`, `chore`, `revert`.
- Phạm vi: `db`, `ipc`, `tabs`, `partition`, `ui`, `i18n`, `metrics`, `mcp`, `build`, `docs`.
- Thay đổi phá tương thích (vd đổi cấu trúc `data.db`): thêm `!` (`feat(db)!: ...`) và đoạn `BREAKING CHANGE:` ở thân commit, nói cách chuyển dữ liệu.
- Một commit = một thay đổi có nghĩa, và test phải xanh tại commit đó.
- Thân commit (nếu cần) giải thích **vì sao**, không kể lại diff.
- Commit do AI làm giữ dòng `Co-Authored-By:` của AI đó.

Lý do chọn tiếng Anh: công cụ (commitlint, sinh changelog, GitHub) và cả hai model làm việc ổn định nhất với tiếng Anh. Phần người dùng đọc (changelog, mô tả PR, tài liệu) viết tiếng Việt.

## 3. Pull request

- Tiêu đề PR cũng theo Conventional Commits, vì khi gộp sẽ thành commit trên `main`.
- Gộp bằng **Squash and merge**; lịch sử `main` mỗi PR một dòng.
- Mô tả PR theo mẫu `.github/pull_request_template.md`: Làm gì · Vì sao · Cách kiểm tra · **Ghi chú cho người dùng** (1–3 câu tiếng Việt, người dùng nhận thấy gì; ghi "Không" nếu chỉ là việc nội bộ). Mục cuối là nguyên liệu cho changelog.
- Điều kiện gộp: CI xanh (khi đã có CI) + Claude review xong (bắt buộc với PR đụng file bảo mật, xem `docs/chien-luoc-ai.md`).
- **Claude tự tạo PR và tự gộp, không cần hỏi chủ dự án** (chủ dự án quyết định 2026-12-18). Chỉ dừng lại hỏi khi CI đỏ không tự sửa được, hoặc PR có thay đổi phá tương thích dữ liệu.

## 4. Kiểm tra tự động (dựng ở đợt 1)

- **Trên máy**: husky + lint-staged chạy ESLint/Prettier trên file sửa; commitlint chặn commit sai định dạng.
- **CI** (GitHub Actions, `windows-latest`): `npm ci`, lint, typecheck, test, build. Chạy trên mọi PR.
- **Bí mật**: `.env`, `*.db`, thư mục dữ liệu app nằm trong `.gitignore`; CI chạy gitleaks để chặn khóa API lọt vào commit. Lỡ commit khóa thì coi như khóa đã lộ: tạo khóa mới ngay, rồi mới dọn lịch sử.
- Cấu hình bảo vệ nhánh `main` trên GitHub: bắt buộc PR, bắt buộc CI xanh, cấm force push.

## 5. Phiên bản và phát hành

- Đánh số theo SemVer, đang ở `0.x`: `0.MINOR.PATCH`. Hết giai đoạn 1 là `v0.1.0`; sửa lỗi sau vòng thử là `v0.1.1`.
- Phát hành: cập nhật `CHANGELOG.md`, `RELEASE_NOTES.md` (mục 6) và `version` trong `package.json` trong cùng một PR `chore(release): v0.1.0`; gộp xong gắn tag `v0.1.0` trên `main`; tạo GitHub Release đính file `.exe`, nội dung lấy từ `RELEASE_NOTES.md`.

## 6. Changelog (lập trình viên) và ghi chú phát hành (người dùng)

Hai file riêng ở gốc repo, cùng kiểu [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/), **tiếng Việt**, mục `[Chưa phát hành]` luôn ở trên cùng:

| File | Cho ai | Nội dung | Các mục | Prompt |
|---|---|---|---|---|
| `CHANGELOG.md` | Lập trình viên (Claude, DeepSeek, người làm tiếp) | Thay đổi kỹ thuật: module, kênh IPC, tool MCP, migration SQLite, phụ thuộc, phá vỡ tương thích, số PR | **Thêm**, **Thay đổi**, **Sửa lỗi**, **Bỏ**, **Bảo mật**, **Nội bộ** | `docs/prompts/changelog-dev-chatgpt.md` |
| `RELEASE_NOTES.md` | Người dùng app | Điều người dùng thấy và làm được ("Mở được 10 tài khoản Facebook cùng lúc mà không bị đăng xuất nhau"), không tên hàm, tên file hay việc nội bộ | **Mới**, **Thay đổi**, **Sửa lỗi**, **Đã bỏ**, **Bảo mật** | `docs/prompts/release-notes-chatgpt.md` |

- Ai soạn: **ChatGPT trên Chrome của chủ dự án**, theo hai prompt cố định trên. Đầu vào: danh sách commit, tiêu đề PR, mục "Làm gì" (cho changelog) và "Ghi chú cho người dùng" (cho ghi chú phát hành); không gửi code, khóa hay dữ liệu thật. Claude đối chiếu bản nháp với danh sách PR (không bỏ sót, không bịa) rồi commit.
- Khi nào: cuối mỗi đợt (cập nhật mục Chưa phát hành của cả hai file) và khi phát hành (đổi thành số phiên bản + ngày).
