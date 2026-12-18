// Đoạn cấu hình để chủ dự án dán vào Claude Code / Claude Desktop.

export interface McpSnippets {
  claudeCode: string
  claudeDesktop: string
}

/**
 * Claude Code nói chuyện HTTP trực tiếp. Claude Desktop chỉ chạy MCP kiểu stdio cho máy cục bộ,
 * nên dùng cầu nối `mcp-remote` (npx tải về lần đầu).
 */
export function mcpSnippets(url: string, token: string): McpSnippets {
  const claudeCode = `claude mcp add --transport http acc-manager ${url} --header "Authorization: Bearer ${token}"`
  const claudeDesktop = JSON.stringify(
    {
      mcpServers: {
        'acc-manager': {
          command: 'npx',
          args: ['-y', 'mcp-remote', url, '--header', `Authorization: Bearer ${token}`],
        },
      },
    },
    null,
    2,
  )
  return { claudeCode, claudeDesktop }
}

/** Che mã khi hiển thị (vẫn sao chép bản thật). */
export const MASKED_TOKEN = '••••••••'
