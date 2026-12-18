---
bump: minor
---

## User

- Có file cài đặt AccManager (.exe) dành cho Windows, có thể tải về và cài đặt trực tiếp từ trang Releases trên GitHub.
- Mỗi phiên bản mới được tự động đăng tải lên GitHub kèm ghi chú phát hành.
- Khi cài đặt, Windows SmartScreen có thể cảnh báo ứng dụng chưa được nhận diện do chưa có chữ ký số. Chọn More info → Run anyway để tiếp tục cài đặt.

## Developer

- Add electron-builder 26 with electron-builder.yml: NSIS x64 per-user installer `AccManager-Setup-<version>.exe`, appId `vn.trantrong.accmanager`, output in /release/, RELEASE_NOTES.md shipped as an extraResource for the R3 "Có gì mới" screen, GitHub publish config for electron-updater (app-update.yml)
- Add `npm run dist:win` to build the installer locally without publishing; renderer-only packages (react, i18next) are left out of app.asar because Vite already bundles them
- Add .github/workflows/release.yml on push to main: tag `v<version>` on the merge commit, build on windows-latest, publish the GitHub Release directly with `.exe`, `.blockmap` and `latest.yml`; body from `npm run release:notes`
- Release workflow is safe to re-run: it skips when the tag points at another commit or the release already has latest.yml, and otherwise rebuilds and overwrites assets without bumping the version
- Code signing uses the CSC_LINK and CSC_KEY_PASSWORD secrets when present; without them the build is unsigned and the run emits an "Unsigned build" warning
- Document post-merge publishing and build-failure handling in docs/conventions/release-conventions.md
