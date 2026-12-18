---
bump: minor
---

## User

- App tự động kiểm tra phiên bản mới khi khởi động và thông báo khi có bản cập nhật.
- Hiển thị số phiên bản và ghi chú thay đổi; người dùng có thể cập nhật ngay hoặc để sau.
- Bản cập nhật được tải về và cài đặt khi khởi động lại app.
- Sau khi cập nhật, hiển thị màn hình "Có gì mới" trong lần mở app đầu tiên; mỗi phiên bản chỉ hiển thị một lần.
- Giữ nguyên dữ liệu tài khoản sau khi cập nhật.

## Developer

- Add electron-updater: src/main/updates.ts UpdateController (no auto-download, download on consent, autoInstallOnAppQuit, quitAndInstall on "Khởi động lại ngay"); packaged app only, checks 10 s after start and every 6 hours; background check errors are logged, download errors shown with retry
- Add WhatsNewStore: shows the RELEASE_NOTES.md entry for app.getVersion() once per version (settings key whatsNew.lastShown); fresh installs only record the version, upgrades from pre-R3 versions show it
- New IPC channels updates:state/download/install, whatsNew:get/dismiss and event updates:changed; UpdateState and WhatsNew types; UpdatesApi in preload
- Move extractNotes to src/shared/release-notes.ts (shared by scripts/release and the app) with updateNotes (GitHub HTML/markdown to plain text), isNewerVersion, shouldShowWhatsNew
- Renderer: UpdateDialog, WhatsNewDialog, useUpdateState; notes render as text only; tabs are hidden while these dialogs are open; vi/en strings
- Repo made public so electron-updater can read GitHub Releases without a token
- Roadmap: installer, auto-publish and auto-update move from phase 4 into phase 1 (batches R1–R3); phase 4 keeps code signing
