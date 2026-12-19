---
bump: patch
---

## User

- Nhật ký lệnh MCP chỉ giữ 90 ngày gần nhất, cũ hơn tự xóa, để dữ liệu app không phình mãi
- Thêm hướng dẫn thử giai đoạn 2 và kết quả rà soát cuối giai đoạn 2

## Developer

- `AuditLog.prune()` deletes `mcp_audit` rows older than 90 days; run at startup and daily (`AUDIT_PRUNE_INTERVAL_MS`); MCP screen shows the retention note
- Add `docs/huong-dan-thu-gd2.md` (owner test guide) and `docs/ra-soat-gd2.md` (phase 2 security review and remaining risks)
