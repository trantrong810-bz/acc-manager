---
bump: patch
---

## User

- Giao diện đổi sang bảng màu mới "Than chì" (xanh mòng két), chữ gọn hơn. Bố cục các màn giữ nguyên; các màn sẽ được làm lại lần lượt ở bản sau.

## Developer

- UI wave UI-3: design system "Than chì". New tokens in `:root` of styles.css (content, accent, status, sidebar, overlay/shadow, type scale, sizes, focus, motion); every colour literal outside `:root` replaced by a token
- Shared component classes: .btn (+ primary/danger/ghost/icon/sm, aria-busy), .field/.input, .check, .menu-list/.menu-item, .table, .notice, .empty-state, .spinner, .kbd, .nav-row/.nav-heading, .palette (Ctrl+K); .theme-sidebar remaps tokens for dark areas
- Add scripts/checks/styles.test.ts (no colour literal outside :root, no undeclared token)
- Add DESIGN.md and component gallery docs/design/ui-3/gallery.html (+ gallery.png); tabby-ui skill sections 1-3 rewritten; CLAUDE.md, plan, to-do updated
