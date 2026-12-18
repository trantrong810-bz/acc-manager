# Changelog

## 0.3.0 — 2026-12-18

### Developer

- Add electron-updater: src/main/updates.ts UpdateController (no auto-download, download on consent, autoInstallOnAppQuit, quitAndInstall on "Khởi động lại ngay"); packaged app only, checks 10 s after start and every 6 hours; background check errors are logged, download errors shown with retry
- Add WhatsNewStore: shows the RELEASE_NOTES.md entry for app.getVersion() once per version (settings key whatsNew.lastShown); fresh installs only record the version, upgrades from pre-R3 versions show it
- New IPC channels updates:state/download/install, whatsNew:get/dismiss and event updates:changed; UpdateState and WhatsNew types; UpdatesApi in preload
- Move extractNotes to src/shared/release-notes.ts (shared by scripts/release and the app) with updateNotes (GitHub HTML/markdown to plain text), isNewerVersion, shouldShowWhatsNew
- Renderer: UpdateDialog, WhatsNewDialog, useUpdateState; notes render as text only; tabs are hidden while these dialogs are open; vi/en strings
- Repo made public so electron-updater can read GitHub Releases without a token
- Roadmap: installer, auto-publish and auto-update move from phase 4 into phase 1 (batches R1–R3); phase 4 keeps code signing

### Commits

#### Features

- df3f411 feat(mcp): serve MCP tools on 127.0.0.1 with token, scope filter, approval and audit
- d61c0a1 feat(ui): add the MCP screen to the sidebar with styles
- 0117235 feat(ui): add MCP settings with token, snippets and scope switches
- 6d681fd feat(ui): show the MCP audit log
- f6b94e4 feat(ui): load MCP status and log on the MCP screen
- d436932 feat(updates): check, download on consent and install updates with electron-updater
- f73eee4 feat(ui): add the update dialog and the What's New screen

#### Fixes

- 3a6c180 fix(mcp): refuse screenshots of hidden tabs and keep hidden tabs sized

#### Refactors

- ad31609 refactor(release): share release notes parsing between scripts and app

## 0.2.0 — 2026-12-18

### Developer

- Add electron-builder 26 with electron-builder.yml: NSIS x64 per-user installer `AccManager-Setup-<version>.exe`, appId `vn.trantrong.accmanager`, output in /release/, RELEASE_NOTES.md shipped as an extraResource for the R3 "Có gì mới" screen, GitHub publish config for electron-updater (app-update.yml)
- Add `npm run dist:win` to build the installer locally without publishing; renderer-only packages (react, i18next) are left out of app.asar because Vite already bundles them
- Add .github/workflows/release.yml on push to main: tag `v<version>` on the merge commit, build on windows-latest, publish the GitHub Release directly with `.exe`, `.blockmap` and `latest.yml`; body from `npm run release:notes`
- Release workflow is safe to re-run: it skips when the tag points at another commit or the release already has latest.yml, and otherwise rebuilds and overwrites assets without bumping the version
- Code signing uses the CSC_LINK and CSC_KEY_PASSWORD secrets when present; without them the build is unsigned and the run emits an "Unsigned build" warning
- Document post-merge publishing and build-failure handling in docs/conventions/release-conventions.md

## 0.1.0 — 2026-12-18

### Developer

- Add the fragment-based release process: `npm run release` (scripts/release/release.ts) bumps package.json and package-lock.json from origin/main by the highest fragment bump and prepends entries to CHANGELOG.md and RELEASE_NOTES.md; `--set-version` only for the first release
- Add `npm run release:check` (CI on every PR: version sync and X.Y.Z, higher than main, tag not taken, entries present, no pending fragments, release commit last) and `npm run release:notes -- <version>`
- Pure logic in scripts/release/lib with Vitest tests; git and file IO in scripts/release/git.ts; scripts run with tsx
- CI checks out the PR head with full history and runs release:check and release:notes on pull requests
- Merge PRs with a merge commit; conventions in docs/conventions/release-conventions.md and changes/README.md; ChatGPT now writes only the fragment "## User" section (docs/prompts/fragment-user-chatgpt.md)
- Convert the 0.0.1 headings of CHANGELOG.md and RELEASE_NOTES.md to "## 0.0.1 — 2026-12-18"
- Next: R2 adds electron-builder and .github/workflows/release.yml (tag, Windows build, GitHub Release); R3 adds the update dialog and the "Có gì mới" screen

## 0.0.1 — 2026-12-18

Phiên bản đánh số đầu tiên, gom mọi thay đổi từ đầu dự án đến hết đợt 6–7 của giai đoạn 1.

### Thêm

- Khởi tạo nền tảng Electron 45, electron-vite 6, React 19 và TypeScript 6 strict; tích hợp i18next/react-i18next với `vi.json`, `en.json` và lưu ngôn ngữ đã chọn (#4).
- Thêm SQLite thông qua `node:sqlite` (`DatabaseSync`); tạo các bảng loại tài khoản, tài khoản, settings và lớp `Repository` trong `src/main/db.ts`, `src/main/repository.ts` (#5).
- Định nghĩa hợp đồng IPC tập trung trong `src/shared/ipc-contract.ts`, kiểu dữ liệu trong `src/shared/types.ts` và kiểm tra đầu vào trong `src/shared/validation.ts` (#5).
- Thêm preload `contextBridge` cung cấp `window.api`; build preload dạng CJS (`index.cjs`) để tương thích sandbox (#5).
- Thêm thanh bên dạng cây theo loại, CRUD loại/tài khoản, tìm kiếm không dấu và xác nhận xóa loại (#5).
- Thêm quản lý tab bằng `WebContentsView`, `TabManager` (`src/main/tabs.ts`) và partition riêng `persist:acc-<uid>` trong `src/main/partitions.ts` (#8).
- Thêm thanh tab, thanh địa chỉ và các thao tác lùi, tiến, tải lại (#8).
- Thêm hỗ trợ popup/OAuth trong cùng partition bằng `createPopupWindowOptions`, `setWindowOpenHandler`; giới hạn URL ở giao thức HTTP/HTTPS (#8).
- Thêm màn Đo RAM (`src/main/metrics.ts`): lấy mẫu mỗi 5 giây theo tab, tổng ứng dụng và RAM trống; hỗ trợ mở 1–60 tab thử nghiệm (#9).
- Thêm xuất dữ liệu RAM sang CSV với BOM, CRLF và chống chèn công thức qua `csvCell` (#9).
- Thêm MCP server sử dụng Streamable HTTP (`@modelcontextprotocol/sdk`), chạy stateless trên `127.0.0.1:47821` và mặc định tắt; triển khai trong `src/main/mcp/server.ts`, `controller.ts` (#10).
- Thêm 16 MCP tool trong `src/main/mcp/tools.ts` cho CRUD loại/tài khoản, quản lý tab, đọc nội dung tab, chụp ảnh tab và lấy số liệu RAM (#10).
- Thêm giới hạn nội dung `get_tab_text` ở 20.000 ký tự và đánh dấu nội dung trang là không tin cậy; `get_tab_screenshot` chỉ hỗ trợ tab đang hiển thị (#10).
- Thêm phạm vi truy cập MCP theo loại và tài khoản thông qua cột `mcp_enabled`; tài khoản ngoài phạm vi trả về `NotFoundError` như tài khoản không tồn tại (#10).
- Thêm hàng đợi duyệt `ApprovalQueue` trong `src/main/mcp/approval.ts` cho thao tác xóa; tự động từ chối sau 60 giây (#10).
- Thêm nhật ký MCP chỉ ghi thêm với bảng `mcp_audit`; che khóa nhạy cảm và giá trị có dạng token trong `src/main/mcp/audit.ts` (#10).
- Thêm màn hình MCP cho AI gồm `McpScreen`, `McpSettings`, `McpAuditLog` và cấu hình Claude Code/Claude Desktop qua `mcp-snippets.ts`, sử dụng `npx mcp-remote` (#10).

### Sửa lỗi

- Đóng tab trước khi hủy cửa sổ chính để bảo toàn cookie khi thoát ứng dụng (#8).
- Từ chối chụp ảnh tab đang ẩn trên Windows để tránh ảnh rỗng hoặc treo; giữ nguyên kích thước tab ẩn (#10).

### Bảo mật

- Kiểm tra người gửi IPC bằng `isAppUrl` trong `registerIpc` (#5).
- Cấu hình cửa sổ chính với `contextIsolation`, `sandbox` và tắt `nodeIntegration`; giới hạn điều hướng ở file ứng dụng hoặc origin development hợp lệ (#5).
- Mặc định từ chối quyền trang; chỉ cấp `clipboard-sanitized-write`, `fullscreen` và `pointerLock`; loại bỏ chuỗi `Electron/x` khỏi user agent (#8).
- Bảo vệ MCP bằng token 32 byte, so sánh hằng thời gian, kiểm tra Host/Origin chống DNS rebinding và giới hạn request body ở 1 MB (#10).
- Khi tạo token MCP mới, vô hiệu hóa token cũ ngay lập tức; không cung cấp cookie, mật khẩu, UID hoặc partition qua MCP tool (#10).

### Hạ tầng

- Cấu hình ESLint 10 flat config, typescript-eslint `recommendedTypeChecked`, Prettier, Vitest 5 với project main/node và renderer/jsdom (#4).
- Tích hợp Husky, lint-staged và commitlint vào quy trình commit (#4).
- Thiết lập GitHub Actions trên `windows-latest` chạy lint, typecheck, test và build (#4).
- Tích hợp quét bí mật bằng gitleaks CLI qua Docker; cấu hình `.gitattributes` ép định dạng LF (#4).
- Thêm script `scripts/ds-task.mjs` gọi trực tiếp DeepSeek Flash, giới hạn mỗi tác vụ một lần gọi, đặt trần token và chặn sửa các file chỉ Claude được phép sửa (#7).
- Thêm các script E2E trên Windows: `gd1-dot3-isolation.mjs`, `gd1-dot5-metrics.mjs`, `gd1-dot6-mcp.mjs` (#8, #9, #10).
- Thêm tài liệu dự án về kế hoạch, quyết định kỹ thuật, chiến lược AI (Claude/DeepSeek), quy định Git và kế hoạch triển khai từng đợt (#2, #3, #6).
- Tách changelog thành `CHANGELOG.md` dành cho lập trình viên và `RELEASE_NOTES.md` dành cho người dùng (cả hai soạn bằng ChatGPT); đánh phiên bản sau mỗi lần merge (#11).
