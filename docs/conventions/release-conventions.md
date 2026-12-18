# Quy ước phát hành: version, changelog, release note

Áp dụng từ 2026-12-18 cho mọi PR vào `main`, mọi người và mọi AI (Claude, DeepSeek). Phương án gốc: `docs/plans/quy-trinh-phat-hanh.md`.

## 1. Nguyên tắc

- **Mỗi PR vào `main` ra một phiên bản mới.** Version và hai file changelog được tạo ngay trong PR, review cùng PR, và CI kiểm tra (`npm run release:check`). Sau khi merge, workflow `release.yml` gắn tag cho mọi version, nhưng **chỉ build và đăng GitHub Release khi tăng minor/major** so với Release gần nhất, hoặc khi bản patch được đánh dấu phát hành gấp (mục 4, quyết định 2026-12-19).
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

## 4. Phát hành sau khi merge (`.github/workflows/release.yml`)

Workflow chạy trên mỗi lần push vào `main` (và chạy tay được qua `workflow_dispatch`), trên `windows-latest`, quyền `contents: write`.

1. Đọc `version` từ `package.json`, tag là `v<version>`.
2. `npm ci`. Nếu tag đã có và trỏ vào commit khác thì dừng (commit này không ra bản mới, ví dụ push lại cùng version).
3. **Có đăng Release không** (`npm run release:should-publish -- <version> <các tag Release đã đăng>`, logic ở `scripts/release/lib/publish.ts`). "Release gần nhất" = GitHub Release đã đăng (không tính draft/prerelease) có version cao nhất thấp hơn version này.
   - GitHub Release của version này đã có `latest.yml`: dừng (đã phát hành xong).
   - Chạy tay (`workflow_dispatch`): đăng.
   - Release của version này có nhưng thiếu file (lần trước lỗi giữa chừng): đăng lại.
   - Chưa có Release nào, hoặc **tăng major/minor** so với Release gần nhất: đăng.
   - Bản patch có dòng `Release: urgent` trong mục `CHANGELOG.md` (fragment có `release: true`, xem mục 2): đăng.
   - Bản patch khác: **chỉ gắn tag** (bước 4), không build, không đăng; workflow ghi `::notice::`.
   Khi đăng, nội dung phát hành = `npm run release:notes -- <version> --since <Release gần nhất>`: gộp gạch đầu dòng của mọi bản sau Release gần nhất tới bản này (mới trước cũ, bỏ dòng trùng, bỏ dòng "Cải thiện bên trong app…" nếu còn dòng khác).
4. Tạo tag có chú thích `v<version>` trỏ vào merge commit và push (bằng `GITHUB_TOKEN`), **kể cả khi không đăng Release**. Tag đã có thì giữ nguyên. Các bước 5–6 chỉ chạy khi bước 3 quyết định đăng.
5. `npm run dist:win` (electron-builder, NSIS x64 đầy đủ và MSI x64, cấu hình ở `electron-builder.yml`; thư viện gói vào `out/` nên `package.json` không có `dependencies`, chỉ giữ locale `vi`/`en-US`, `compression: maximum`), rồi kiểm `release/latest.yml` đúng version.
5b. Tạo `tabby-<version>-source.zip` bằng `git archive` đúng commit phát hành (chỉ file có trong git, không có `.env`) và `CHECKSUMS.txt` = SHA-256 của mọi file đính kèm (`sha256sum`, mỗi dòng `mã  tên-file`); thêm vào cuối ghi chú phát hành cách kiểm bằng `Get-FileHash`.
6. Đăng GitHub Release `v<version>`, **publish thẳng** (không draft, đánh dấu latest), nội dung = bước 3 (không dùng nội dung tự sinh từ commit), kèm `Tabby-Setup-<version>.exe`, `.exe.blockmap`, `latest.yml` (electron-updater đọc file này), `Tabby-<version>-x64.msi`, `tabby-<version>-source.zip` và `CHECKSUMS.txt`. Release đã có thì sửa nội dung và ghi đè file.
7. Ký số: nếu có secret `CSC_LINK` (file .pfx dạng base64) và `CSC_KEY_PASSWORD` thì electron-builder ký file cài. Chưa có thì build **bản chưa ký** và workflow ghi `::warning::` "Unsigned build". Khi cài, Windows SmartScreen báo "Windows protected your PC / Unrecognized app": bấm **More info → Run anyway**. Không đưa chứng chỉ hay mật khẩu vào repo.

Build thử trên máy: `npm run dist:win` (không đăng gì, ra `release/`). Thư mục `release/` nằm trong `.gitignore`. App đóng gói lưu dữ liệu ở `%APPDATA%\Tabby`; thử thì chạy `release\win-unpacked\Tabby.exe --user-data-dir=<thư mục tạm>` để không đụng dữ liệu thật.

## 5. Cập nhật trong app (electron-updater)

- Bản cài `.exe` (NSIS) tự tải và cài. Bản `.msi` không tự cập nhật được: app vẫn kiểm tra, hộp thoại giải thích và nút "Tải bản MSI mới" mở link `.msi` của bản mới trên GitHub; người dùng cài đè, dữ liệu giữ nguyên. App nhận biết bản MSI vì không có `Uninstall Tabby.exe` cạnh file chạy.
- Chỉ bản cài mới kiểm tra (chạy dev thì không). Kiểm tra 10 giây sau khi mở app và mỗi 6 giờ, đọc `latest.yml` của GitHub Release mới nhất (cấu hình `app-update.yml` do electron-builder sinh từ mục `publish`).
- Có bản mới thì hiện hộp thoại "Có bản cập nhật <version>" với các dòng ghi chú của GitHub Release (đã bỏ HTML, hiện như chữ thường). **Không tự tải**: chỉ tải khi người dùng bấm "Cập nhật"; "Để sau" giấu tới khi có thay đổi.
- Tải xong: bản mới cài khi thoát app (`autoInstallOnAppQuit`), hoặc ngay nếu bấm "Khởi động lại ngay". Dữ liệu ở `%APPDATA%\Tabby` không bị đụng.
- Lỗi khi kiểm tra ngầm (mất mạng, không đọc được feed) chỉ ghi log, không làm phiền người dùng; lỗi khi đang tải thì hiện trong hộp thoại kèm nút "Thử lại".
- **Repo phải cho đọc Releases công khai** (hoặc phát hành sang một repo công khai riêng): app không mang token, nên với repo private GitHub trả 404 và app không bao giờ thấy bản mới.
- "Có gì mới": lần mở đầu tiên sau khi lên version mới, app hiện ghi chú trong `RELEASE_NOTES.md` đi kèm (extraResources), **gộp mọi bản sau bản đã xem lần trước** tới `app.getVersion()` (vì bản patch không đăng Release nên người dùng thường nhảy nhiều bản; cách gộp như bước 3 mục 4). Mỗi version một lần (ghi `whatsNew.lastShown` trong bảng `settings`). Cài mới thì chỉ ghi nhận, không hiện.

## 6. Khi build lỗi

- **Phát hành gấp một bản patch đã merge mà không có `release: true`**: tab Actions → workflow Release → **Run workflow** trên `main`. Chạy tay luôn đăng Release cho version đang ở `main`.
- Lỗi do môi trường (mạng, runner, GitHub tạm lỗi): mở run đó trên tab Actions và bấm **Re-run jobs**, hoặc chạy tay workflow Release trên `main`. **Không tăng version.** Workflow tự nhận ra tag đã gắn vào đúng commit mà bản phát hành chưa đủ file, nên build và đăng lại (ghi đè file cũ).
- Phải sửa code hoặc cấu hình: sửa trong một PR mới, PR đó ra version mới như mọi PR khác. Tag của bản lỗi vẫn giữ; nếu GitHub Release của nó đã tạo dở, xoá release đó trên GitHub (giữ tag) để người dùng không tải phải bản thiếu file.
