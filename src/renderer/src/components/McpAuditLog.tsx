// KHUNG – DeepSeek viết thân. Không đổi tên/props.
import type { McpAuditEntry } from '../../../shared/types'

export interface McpAuditLogProps {
  /** Mới nhất trước (giữ nguyên thứ tự). */
  entries: McpAuditEntry[]
  onRefresh: () => void
}

/**
 * <section className="mcp-audit" aria-labelledby=…>: <h3> t('mcp.audit') + nút t('mcp.refresh') → onRefresh().
 * Không có dòng → <p> t('mcp.auditEmpty'). Có → <table> cột: t('mcp.time'), t('mcp.client'), t('mcp.tool'),
 * t('mcp.args'), t('mcp.result'). Thời điểm: new Date(at).toLocaleString(i18n.language).
 * client null → '—'. Tham số trong <code>. Dòng có result khác 'ok' thêm className "mcp-audit-bad".
 */
export function McpAuditLog(props: McpAuditLogProps) {
  void props
  return null
}
