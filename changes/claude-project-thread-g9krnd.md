---
bump: minor
---

## User

- Kết nối Claude Desktop trực tiếp với acc-manager mà không cần cài thêm công cụ hoặc nhập mã truy cập vào file cấu hình.
- Sao chép cấu hình dành riêng cho Claude Desktop ngay tại màn hình "MCP cho AI".
- Hiển thị thông báo lỗi rõ ràng trong Claude Desktop khi acc-manager chưa mở hoặc kết nối AI đang tắt.
- Bảo vệ mã truy cập, không để lộ ra bên ngoài.

## Developer

- Add the `--mcp-stdio` bridge (src/main/mcp/stdio-bridge.ts, stdio-main.ts): no window, Chromium session data in a temp dir, stdio JSON-RPC proxied to the running app's Streamable HTTP server on 127.0.0.1
- The bridge reads mcp.enabled, mcp.port and mcp.token read-only from data.db on each connect, follows a regenerated token, and never writes the token to stdout, stderr or logs
- Clear JSON-RPC errors (-32000) when there is no data yet, MCP is off, the app is not running, or the token is rejected; notifications get no reply
- On Windows the Electron main process sees stdin as ended, so the bridge reads fd 0 directly and exits when it closes; Electron's leading blank stdout line is skipped by MCP SDK clients
- McpStatus gains `bridge` ({ command, args }: the running exe, the app path in dev, --user-data-dir when set); the Claude Desktop snippet uses it instead of npx mcp-remote and no longer contains the token
- Add scripts/e2e/gd1-dot8-stdio.mjs (dev build or `--exe` packaged build): MCP off error, list and open a tab through the bridge, token regeneration, app closed error, no token in output
