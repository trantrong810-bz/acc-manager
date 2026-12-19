---
bump: minor
---

## User

- Tab không dùng một lúc sẽ tự ngủ (mặc định sau 20 phút) để đỡ tốn máy; bấm vào là chạy lại ngay.
- Tab không dùng lâu hơn sẽ tự đóng để trả RAM (mặc định sau 60 phút) nhưng vẫn nằm trong danh sách tab và vẫn giữ đăng nhập; bấm vào là mở lại đúng trang cũ.
- Có thể đánh dấu tài khoản “Luôn chạy” để luôn nhận tin nhắn: không bao giờ ngủ hay tự đóng, và tự mở sẵn khi mở app.
- Mỗi tài khoản có thể đặt riêng thời gian ngủ và đóng trong hộp Sửa tài khoản.
- Thêm mục Cài đặt “Tab và RAM” để chỉnh thời gian ngủ, thời gian đóng, mức RAM tối đa app được dùng và chu kỳ luân phiên.
- Khi app dùng quá mức RAM cho phép, các tab lâu không dùng nhất sẽ được đóng trước.
- Khi riêng các tài khoản luôn chạy đã vượt mức RAM, app cho chúng lần lượt chạy để nhận tin; tab đang chờ hiện chữ “chờ lượt”.
- Danh sách tab hiện rõ tab nào đang ngủ, đã đóng hay luôn chạy; màn Đo RAM hiện mức RAM tối đa và số tab theo từng trạng thái.

## Developer

- Add TabState.status (active/running/sleeping/unloaded); TabManager gains sleep/wake/unload/reloadInBackground/openInBackground/ensureRunning/usage and keeps unloaded tabs in the list with their last URL/title.
- Sleep freezes the page via webContents.debugger Page.setWebLifecycleState (src/main/freeze.ts), muted, after HeapProfiler.collectGarbage; MCP reads wake sleeping tabs and throw TabUnloadedError on unloaded ones.
- New src/main/lifecycle.ts: pure planLifecycle (idle sleep/close, RAM cap with 90% target, always-on rotation queue, refill under 80%) run every 30 s by TabLifecycle; always-on accounts open staggered on unlock.
- Migration 6: accounts.always_on, sleep_after, close_after; Repository.setAccountLifecycle; settings keys tabs.sleepAfterMinutes/closeAfterMinutes/ramCapPercent/rotationMinutes.
- IPC tabs:lifecycleGet, tabs:lifecycleSet, accounts:setLifecycle with validateTabLifecycleSettings / validateAccountLifecyclePatch; MetricsSample gains ramCapKB and rotating.
- UI: Settings section "Tab và RAM" (TabSettings), lifecycle fields in AccountForm, TabBar status text and pin icon, MetricsPanel counts by state; sidebar green dot only for running tabs.
- E2E scripts/e2e/gd2-dot4-lifecycle.mjs (Playwright, TABBY_E2E_MINUTE_MS/TICK_MS/TOTAL_MB honoured only when unpackaged) and scripts/e2e/gd2-dot4-freeze.mjs (plain Electron, because Playwright forces pages visible so Chromium never freezes them).
