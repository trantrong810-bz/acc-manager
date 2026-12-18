// KHUNG – DeepSeek viết thân. Không đổi tên/props.
import type { Account, AccountType } from '../../../shared/types'

export interface McpScreenProps {
  types: AccountType[]
  accounts: Account[]
  /** Gọi sau khi bật/tắt MCP cho loại/tài khoản để App tải lại danh sách. */
  onDataChanged: () => void
}

/**
 * <div className="mcp-screen">. Khi mở: window.api.getMcpStatus() và window.api.listMcpAudit()
 * (chỉ setState trong .then, không gọi setState trực tiếp trong useEffect). Chưa có trạng thái → <p> t('mcp.loading').
 * Có → <McpSettings> rồi <McpAuditLog>:
 * - onSetEnabled / onSetPort / onRegenerateToken: gọi window.api.setMcpEnabled / setMcpPort / regenerateMcpToken,
 *   kết quả là trạng thái mới → setState.
 * - onSetTypeMcp / onSetAccountMcp: window.api.setAccountTypeMcp / setAccountMcp rồi onDataChanged().
 * - onCopy: navigator.clipboard.writeText(text) rồi hiện <p role="status"> t('mcp.copied').
 * - McpAuditLog onRefresh: window.api.listMcpAudit() → setState.
 */
export function McpScreen(props: McpScreenProps) {
  void props
  return null
}
