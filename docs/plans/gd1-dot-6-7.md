# Giai đoạn 1 · Đợt 6–7: MCP server để Claude và AI agent điều khiển app

> **Cách chạy (theo `docs/chien-luoc-ai.md` mục 5a):** Claude tự viết toàn bộ lõi bảo mật (file chỉ Claude được sửa), hợp đồng IPC, chữ, file khung và **test đang đỏ**. DeepSeek (`deepseek-flash`, không model khác) chỉ viết thân 3 component giao diện, **mỗi task một lệnh** `node scripts/ds-task.mjs`, tối đa 3 lần gọi; không xanh thì Claude làm nốt. Chạy DeepSeek sau 17:00 giờ Việt Nam (ngoài giờ giá gấp đôi). Trần chi phí cả đợt: 0,10 USD.
>
> **Không được sửa** (Claude viết): `src/shared/*`, `src/preload/index.ts`, `src/main/*` (gồm `src/main/mcp/*`), `src/renderer/src/env.d.ts`, `test-api.ts`, `test-setup.ts`, `mcp-snippets.ts`, mọi `*.test.ts(x)`, `i18n/*.json`.

**Mục tiêu:** theo `docs/giai-doan-1.md` mục 7. Claude Code / Claude Desktop kết nối vào app trên máy (chỉ 127.0.0.1, có token) để quản lý loại/tài khoản, mở/đóng/chuyển tab, đọc chữ và ảnh trang, xem RAM. Tắt mặc định, bật theo loại/tài khoản, xóa phải được duyệt trên app, mọi lệnh vào nhật ký.

**Claude đã làm:**
- `src/main/mcp/server.ts`: HTTP ở `127.0.0.1`, kiểm tra đường dẫn `/mcp`, Host (chống DNS rebinding), Origin (chặn trang web), `Authorization: Bearer` so sánh an toàn thời gian, chỉ POST, body tối đa 1 MB; MCP SDK kiểu stateless.
- `src/main/mcp/tools.ts`: 16 tool (`list_account_types`, `list_accounts`, `search_accounts`, `create_account_type`, `create_account`, `update_account`, `delete_account`, `delete_account_type`, `list_tabs`, `open_account_tab`, `switch_tab`, `close_tab`, `navigate_tab`, `get_tab_text`, `get_tab_screenshot`, `get_memory_metrics`), bộ lọc `visibleScope`, kiểm tra đầu vào bằng `shared/validation`, không trả uid/cookie/mật khẩu.
- `src/main/mcp/approval.ts`: hỏi lần lượt, 60 giây tự Từ chối, lỗi = Từ chối. `src/main/mcp/audit.ts`: nhật ký chỉ thêm, che bí mật.
- `src/main/mcp/controller.ts`: bật/tắt, cổng, token (bảng `settings`, migration 2).
- IPC `mcp:*`, `accountTypes:setMcp`, `accounts:setMcp`, sự kiện `data:changed` (agent đổi dữ liệu → thanh bên tải lại); preload; `useAccountData` nghe sự kiện.
- Renderer: `mcp-snippets.ts` (lệnh Claude Code, cấu hình Claude Desktop qua `mcp-remote`), chữ vi/en `mcp.*`, file khung + test đỏ.

---

## Task 1: `McpSettings`
`node scripts/ds-task.mjs --plan docs/plans/gd1-dot-6-7.md --task 1 --write src/renderer/src/components/McpSettings.tsx --read src/shared/types.ts,src/renderer/src/components/McpSettings.test.tsx,src/renderer/src/mcp-snippets.ts,src/renderer/src/i18n/vi.json --test src/renderer/src/components/McpSettings.test.tsx`
- Theo chú thích trong file khung. Mỗi ô chọn bọc trong `<label>` để có tên. Class: `mcp-settings`, `mcp-state`, `mcp-token`, `mcp-snippet`, `mcp-scope`, `mcp-note`.

## Task 2: `McpAuditLog`
`node scripts/ds-task.mjs --plan docs/plans/gd1-dot-6-7.md --task 2 --write src/renderer/src/components/McpAuditLog.tsx --read src/shared/types.ts,src/renderer/src/components/McpAuditLog.test.tsx,src/renderer/src/i18n/vi.json --test src/renderer/src/components/McpAuditLog.test.tsx`
- Theo chú thích trong file khung.

## Task 3: `McpScreen`
`node scripts/ds-task.mjs --plan docs/plans/gd1-dot-6-7.md --task 3 --write src/renderer/src/components/McpScreen.tsx --read src/shared/ipc-contract.ts,src/renderer/src/components/McpScreen.test.tsx,src/renderer/src/components/McpSettings.tsx,src/renderer/src/components/McpAuditLog.tsx,src/renderer/src/hooks/useMetrics.ts --test src/renderer/src/components/McpScreen.test.tsx`
- Theo chú thích trong file khung. Mẫu nạp dữ liệu không vi phạm `react-hooks/set-state-in-effect`: xem `useMetrics.ts`.

## Task 4 (Claude): nối vào App, CSS, kiểm tra trên app thật
- `App.tsx`: màn chính có 3 chế độ (tab / đo RAM / MCP); nút "MCP cho AI" ở thanh bên.
- CSS cho các class trên.
- App thật, thư mục dữ liệu tạm, trang thử trên 127.0.0.1 (không đăng nhập trang thật): bật MCP, client MCP (SDK) gọi tool bằng token; token sai và Origin lạ bị chặn; xóa phải duyệt (Cho phép, Từ chối, hết giờ); nhật ký có dòng đã che. Ảnh `docs/screenshots/gd1-dot6-*.png`.

## Điều kiện xong đợt
- [ ] Lệnh kiểm tra chuẩn xanh.
- [ ] App thật: các kiểm tra trên đạt.
- [ ] Báo cáo: commit (ai viết), token và USD DeepSeek (số dư trước/sau), việc chưa làm (cầu nối `--mcp-stdio` → đợt 8).
