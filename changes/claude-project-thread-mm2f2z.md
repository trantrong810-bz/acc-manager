---
bump: patch
---

## User

- Ngăn mở nhiều cửa sổ AccManager cùng lúc trên cùng dữ liệu, tránh nguy cơ làm hỏng phiên đăng nhập. Nếu mở app lần nữa, cửa sổ đang chạy sẽ được đưa lên trước.

## Developer

- Hold the single-instance lock in the main app (`app.requestSingleInstanceLock`): a second launch on the same data directory quits at once and the existing window is restored and focused; the `--mcp-stdio` bridge does not take the lock
- Add scripts/e2e/gd1-dot9-single-instance.mjs (second instance exits, closing the main window also closes OAuth popups and quits)
- Add docs/huong-dan-thu-gd1.md (owner test guide with the phase 1 criteria status) and docs/ra-soat-gd1.md (final phase 1 review: fixes, checked areas, remaining risks)
- Link both from README.md and CLAUDE.md; update the project status
