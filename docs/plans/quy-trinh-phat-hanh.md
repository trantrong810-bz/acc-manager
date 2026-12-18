# Phương án: quy trình version, changelog, release note và phát hành

Trạng thái: **đề xuất, chờ chủ dự án duyệt** (2026-12-18). Nguồn: yêu cầu "Dựng quy trình version, changelog, release note và phát hành cho app Electron" của chủ dự án (2026-12-18, 17:43). File này nói cách áp yêu cầu đó vào repo `acc-manager`: điền thông tin dự án, những chỗ phải chỉnh cho hợp, và thứ tự làm.

## 1. Điền thông tin dự án

| Mục trong yêu cầu | Giá trị đề xuất | Lý do |
|---|---|---|
| Công cụ đóng gói | `electron-builder` (NSIS) | Đã chốt trong `docs/quyet-dinh.md`; chưa cài, sẽ thêm ở đợt 9 |
| Repo phát hành | `trantrong810-bz/acc-manager` (GitHub Releases) | Repo hiện tại |
| Auto-update | `electron-updater` | Đi cùng electron-builder, đọc `latest.yml` và `releaseNotes` |
| Nhánh chính / remote | `main` / `origin` | Như hiện tại |
| Hệ điều hành build | **Chỉ Windows** (`windows-latest`) | App chỉ cho Windows 11; bỏ macOS, Linux và phần notarize |
| Kiểu GitHub Release | **Publish thẳng** | Mỗi PR ra một bản; để draft thì sau mỗi lần gộp phải có người bấm publish. Trước khi anh cài app thật thì tự cập nhật chưa ảnh hưởng ai |
| Ngôn ngữ release note | Tiếng Việt | Như hiện tại |
| Múi giờ ngày release | UTC+7 (`Asia/Bangkok`) | Theo yêu cầu |
| Runtime script / test | Node 22 + TypeScript chạy bằng `tsx`; test bằng Vitest 5 | Repo đã dùng Vitest; `tsx` để chạy `.ts` trực tiếp trên Node 22 |

## 2. Chỗ khác với quy định hiện tại, và cách xử lý

1. **Squash → merge commit.** Hiện tại PR được gộp kiểu squash. Yêu cầu mới bắt merge bằng "Create a merge commit" để hash commit trong CHANGELOG còn đúng. Đề xuất: theo yêu cầu mới, sửa `docs/quy-dinh-git.md` và bật lại "Allow merge commits" trong cài đặt repo nếu đang tắt.
2. **ChatGPT soạn changelog.** Hiện tại cả hai file do ChatGPT soạn. Theo yêu cầu mới, hai file do script ghi, không ai sửa tay. Đề xuất giữ ChatGPT ở bước **viết fragment**: ChatGPT soạn mục `## User` (lời thường cho người dùng), Claude soạn mục `## Developer`, rồi script gộp lại. Như vậy vẫn giữ quy định "release note luôn qua ChatGPT".
3. **Phiên bản gốc.** `main` đã có `CHANGELOG.md`, `RELEASE_NOTES.md` và `0.0.1` (PR 11) theo định dạng cũ (`## [0.0.1] - 2026-12-18`). Đề xuất: PR đầu tiên đổi tiêu đề hai file sang định dạng mới (`## 0.0.1 — 2026-12-18`), giữ nội dung, rồi ra bản đầu tiên của quy trình mới bằng `npm run release -- --set-version 0.1.0` như yêu cầu. Script coi "lần release đầu" là khi CHANGELOG trên `main` chưa có mục nào theo định dạng mới.
4. **Mốc "v0.1.0 = hết giai đoạn 1" đổi nghĩa.** `0.1.0` giờ là bản đầu tiên của quy trình mới. PR `feat` tăng MINOR, nên hết giai đoạn 1 là một bản minor kế tiếp; ghi rõ trong ghi chú phát hành và `docs/quyet-dinh.md`.
5. **Gắn tag từ cloud bị chặn.** Thử hôm nay: proxy của Claude cloud không cho push tag hay tạo release qua API. Workflow `release.yml` chạy trên GitHub Actions bằng `GITHUB_TOKEN` (`permissions: contents: write`) nên tự tạo được tag và release. Vấn đề tự hết.
6. **Ký số.** Chưa có chứng chỉ Windows. Workflow build bản chưa ký và ghi cảnh báo. Khi cài, Windows SmartScreen sẽ hiện "Unrecognized app". Chứng chỉ (nếu mua sau) để trong GitHub Secrets.
7. **Ai làm.** Script release và `release-check` là phần quyết định tính đúng của quy trình, nên Claude tự viết, kèm test. DeepSeek Flash chỉ làm giao diện màn "Có gì mới" và hộp thoại cập nhật, theo quy tắc chi phí hiện tại (≤ 0,10 USD/đợt).
9. **Đóng gói `.exe` làm sớm.** Workflow phát hành cần build, nên phần electron-builder của đợt 9 chuyển lên đợt R2. Đợt 9 còn hướng dẫn thử và rà soát cuối. Đợt 8 (cầu nối `--mcp-stdio`) làm sau R1–R3.
8. **CI hiện tại** chạy cả khi push `main`; `release:check` chỉ chạy trên PR (trên `main` thì version luôn bằng chính nó). Checkout đổi sang `fetch-depth: 0`.

## 3. Chia thành ba đợt

### Đợt R1: version, changelog, kiểm tra PR (khoảng 1 ngày)

- `scripts/release/` gồm `release.ts`, `notes.ts`, `release-check.ts`. Logic thuần (parse fragment, tăng version, render và chèn mục, trích note, kiểm trạng thái) để trong `scripts/release/lib/` và có unit test. Git/IO tách riêng.
- Lệnh `npm run release`, `release:check`, `release:notes` trong `package.json`.
- `changes/README.md` (mẫu fragment + quy tắc).
- Đổi tiêu đề `CHANGELOG.md` (`# Changelog`) và `RELEASE_NOTES.md` (`# Ghi chú phát hành`) sang định dạng mới, giữ nội dung `0.0.1`.
- `ci.yml`: `fetch-depth: 0`, thêm `release:check` và `release:notes` trên PR.
- `docs/conventions/release-conventions.md`: nguyên tắc, fragment, quy trình PR bước 1–5, phát hành sau merge bước 1–7, xử lý khi build lỗi.
- Mục ngắn trong `CLAUDE.md`: mọi PR theo `release-conventions.md`; sau commit release không thêm commit trừ khi revert rồi release lại; merge PR bằng merge commit.
- Cập nhật `docs/quy-dinh-git.md`, `docs/quyet-dinh.md`, `docs/chien-luoc-ai.md`; thay hai prompt ChatGPT cũ bằng một prompt viết mục `## User` của fragment (xem mục 2.2).
- Chính PR này ra `0.1.0` bằng `--set-version 0.1.0`, merge bằng merge commit.

### Đợt R2: đóng gói và phát hành tự động (khoảng nửa ngày)

- `electron-builder` (NSIS, `publish: github`, `RELEASE_NOTES.md` trong `extraResources`).
- `.github/workflows/release.yml`: push `main` → đọc version → dừng nếu tag đã có → tạo tag `v<version>` → build Windows → đẩy `.exe` + `latest.yml` lên GitHub Release (publish thẳng), nội dung từ `release:notes`.
- Chưa ký số: build bản chưa ký kèm cảnh báo; có chứng chỉ thì đưa vào GitHub Secrets.

### Đợt R3: cập nhật trong app (khoảng nửa ngày)

- `electron-updater`: hộp thoại "Có bản cập nhật" (tiêu đề = version, nội dung = bullet).
- Màn "Có gì mới" ở lần mở đầu sau cập nhật, đọc mục của `app.getVersion()` từ `RELEASE_NOTES.md` đóng gói, lưu version đã hiện vào bảng `settings`. Phần main Claude viết, giao diện giao DeepSeek Flash.

## 4. Phần không kiểm được trên máy local, và cách kiểm

| Phần | Cách kiểm |
|---|---|
| `release.yml` | Merge PR của đợt R2, xem tab Actions: tag `v0.x.y` được tạo, release draft có `.exe` + `latest.yml` + nội dung đúng |
| Ký số | Chưa có chứng chỉ; kiểm khi có: chuột phải `.exe` → Properties → Digital Signatures |
| Auto-update | Cài bản N trên máy anh, publish bản N+1, mở app: hộp thoại cập nhật hiện đúng note; cập nhật xong mở lại thấy "Có gì mới" đúng một lần |
| Tag trùng khi hai PR cùng version | Thử bằng hai nhánh nháp trên repo; `release:check` của PR thứ hai phải đỏ |
