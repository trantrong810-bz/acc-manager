# Quy ước phát hành: version, changelog, release note

Áp dụng từ 2026-12-18 cho mọi PR vào `main`, mọi người và mọi AI (Claude, DeepSeek). Phương án gốc: `docs/plans/quy-trinh-phat-hanh.md`.

## 1. Nguyên tắc

- **Mỗi PR vào `main` ra một phiên bản mới.** Version và hai file changelog được tạo ngay trong PR, review cùng PR, và CI kiểm tra (`npm run release:check`). Bản build và GitHub Release tạo tự động **sau khi merge** (workflow `release.yml`, đợt R2).
- Hai file đầu ra:

  | File | Người đọc | Nguồn | Dùng ở đâu |
  |---|---|---|---|
  | `RELEASE_NOTES.md` (`# Ghi chú phát hành`) | Người dùng | Mục `## User` của fragment | Nội dung GitHub Release, hộp thoại cập nhật, màn "Có gì mới" |
  | `CHANGELOG.md` (`# Changelog`) | Lập trình viên | Mục `## Developer` của fragment + log commit của nhánh | Đọc trong repo |

- **Không ai sửa tay** `version` hay hai file changelog. Chỉ `npm run release` ghi vào chúng. Ngoại lệ duy nhất: PR dựng quy trình này đổi tiêu đề mục `0.0.1` cũ sang định dạng mới.
- Version là SemVer `X.Y.Z`, không hậu tố prerelease/build (NSIS và electron-updater cần dạng này). File chứa version: `package.json` (`version`) và `package-lock.json` (`version` + `packages[""].version`), luôn khớp nhau. Không ghi version cứng ở chỗ khác; code dùng `app.getVersion()`.
- Mức tăng: lấy version trên `origin/main`, tăng theo `bump` cao nhất trong các fragment (major > minor > patch; major/minor đưa các số phía sau về 0).
- Lần release đầu (CHANGELOG trên `main` chưa có mục `## X.Y.Z — YYYY-MM-DD` nào) bắt buộc `--set-version X.Y.Z`; bản đầu là `0.1.0`. PR bình thường không dùng cờ này.
- Ngày release theo UTC+7 (`Asia/Bangkok`). Ghi chú phát hành viết tiếng Việt.

## 2. Fragment

Mỗi PR thêm `changes/<tên-nhánh, "/" thành "-">.md`. Mẫu và quy tắc: [`changes/README.md`](../../changes/README.md).

Ai viết:
- `## Developer`: Claude.
- `## User`: ChatGPT (trên Chrome của chủ dự án), theo `docs/prompts/fragment-user-chatgpt.md`, từ mô tả ngắn điều người dùng thấy. Claude đối chiếu (không bỏ sót, không bịa) rồi dán vào fragment. Thay đổi nội bộ thì để trống.

## 3. Quy trình cho mỗi PR

1. Thêm `changes/<branch-with-dashes>.md`.
2. Khi nhánh sẵn sàng review: `git fetch origin --tags && npm run release`.
3. Review `CHANGELOG.md` và `RELEASE_NOTES.md`, rồi commit `chore(release): <version>` gồm `package.json`, `package-lock.json`, hai changelog và `changes/`. Đây phải là **commit cuối** của nhánh.
4. Mở PR. Merge bằng **"Create a merge commit"** (không squash, không rebase) để hash trong changelog vẫn đúng.
5. Nếu cần thêm commit sau commit release, hoặc `main` đã thay đổi (có conflict, check báo version không cao hơn `main`, hoặc tag đã tồn tại):
   1. `git revert --no-edit <commit chore(release)>` để lấy lại fragment và các file cũ.
   2. `git fetch origin && git merge origin/main`. Với `package.json` và hai changelog thì lấy bản của `main`. Với `package-lock.json` thì lấy bản của `main` rồi chạy lại `npm install`.
   3. Kiểm tra version đã về bằng version của `main`, rồi làm lại bước 2 và 3.

`npm run release:check` (CI chạy trên mọi PR) báo mọi lỗi cùng lúc, kèm cách sửa:
- version trong hai file không khớp hoặc không đúng `X.Y.Z`;
- version không cao hơn `main`;
- tag `v<version>` đã có trên remote;
- thiếu mục trong một trong hai file;
- còn fragment chưa release;
- commit cuối không phải `chore(release): <version>`.

## 4. Phát hành sau khi merge (`.github/workflows/release.yml`, làm ở đợt R2)

1. Đọc `version` từ `package.json`. Nếu tag `v<version>` đã tồn tại thì dừng, không làm gì.
2. Tạo tag `v<version>` trỏ vào merge commit rồi push tag đó (bằng `GITHUB_TOKEN`; phiên Claude trên cloud không tự gắn tag được).
3. Build trên `windows-latest` (chỉ Windows) và đẩy `.exe` cùng `latest.yml` lên GitHub Release `v<version>`.
4. Nội dung GitHub Release = `npm run release:notes -- <version>`. Không dùng nội dung tự sinh từ commit.
5. Release **publish thẳng** (không draft), nên bản cài đã có sẽ thấy bản mới ngay.
6. Ký số lấy chứng chỉ từ GitHub Secrets. Chưa có chứng chỉ thì build bản chưa ký kèm cảnh báo (Windows SmartScreen sẽ báo "Unrecognized app"). Không đưa secret vào repo.
7. Khi build lỗi: xem mục 5.

## 5. Khi build lỗi

- Lỗi do môi trường (mạng, runner): chạy lại workflow cho tag đó (Actions → Re-run), **không tăng version**.
- Phải sửa code hoặc cấu hình: sửa trong một PR mới; PR đó ra version mới như mọi PR khác.
