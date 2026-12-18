// KHUNG – DeepSeek viết thân. Không đổi tên/props.
import type { Account, AccountType, McpStatus } from '../../../shared/types'

export interface McpSettingsProps {
  status: McpStatus
  types: AccountType[]
  accounts: Account[]
  onSetEnabled: (enabled: boolean) => void
  /** Chỉ gọi với số nguyên 1024–65535. */
  onSetPort: (port: number) => void
  onRegenerateToken: () => void
  onSetTypeMcp: (typeId: number, enabled: boolean) => void
  onSetAccountMcp: (accountId: number, enabled: boolean) => void
  onCopy: (text: string) => void
}

/**
 * <section className="mcp-settings" aria-labelledby=…> gồm, theo thứ tự:
 * 1. <h2> t('mcp.title').
 * 2. Ô chọn (checkbox) nhãn t('mcp.enable'), checked = status.enabled, đổi → onSetEnabled(checked).
 *    Dòng trạng thái <p className="mcp-state">: running → t('mcp.running', { url });
 *    enabled && !running → t('mcp.error', { error: status.error ?? '' }); còn lại t('mcp.stopped').
 * 3. Ô số nhãn t('mcp.port') (mặc định String(status.port)) + nút t('mcp.savePort'): bấm → onSetPort(số);
 *    nút bị disabled khi không phải số nguyên 1024–65535 hoặc bằng status.port.
 * 4. Mã truy cập: nhãn t('mcp.token'), hiện MASKED_TOKEN (từ ../mcp-snippets) cho tới khi bấm
 *    nút t('mcp.showToken') (bấm lại: t('mcp.hideToken')). Nút t('mcp.regenerate') → onRegenerateToken().
 * 5. <h3> t('mcp.connect'); hai khối: nhãn t('mcp.claudeCode') và t('mcp.claudeDesktop'), mỗi khối một <pre>
 *    hiện đoạn từ mcpSnippets(status.url, mã) — khi đang che thì dùng MASKED_TOKEN làm mã —
 *    và nút t('mcp.copy') (aria-label `${t('mcp.copy')}: ${nhãn khối}`) → onCopy(đoạn với mã THẬT).
 * 6. <h3> t('mcp.scope'), <p> t('mcp.scopeHint'). Không có loại → t('mcp.noTypes').
 *    Mỗi loại: checkbox nhãn type.name, checked type.mcpEnabled → onSetTypeMcp(type.id, checked);
 *    bên dưới, mỗi tài khoản của loại (theo thứ tự `accounts`): checkbox nhãn account.label,
 *    checked account.mcpEnabled, disabled khi loại chưa bật → onSetAccountMcp(account.id, checked).
 * 7. <p className="mcp-note"> t('mcp.note').
 */
export function McpSettings(props: McpSettingsProps) {
  void props
  return null
}
