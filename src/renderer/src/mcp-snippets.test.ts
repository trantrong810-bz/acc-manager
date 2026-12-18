import { describe, expect, it } from 'vitest'
import { mcpSnippets } from './mcp-snippets'

describe('mcpSnippets', () => {
  it('builds a Claude Code command and a Claude Desktop config with the token', () => {
    const s = mcpSnippets('http://127.0.0.1:47821/mcp', 'abc')
    expect(s.claudeCode).toBe(
      'claude mcp add --transport http acc-manager http://127.0.0.1:47821/mcp --header "Authorization: Bearer abc"',
    )
    expect(JSON.parse(s.claudeDesktop)).toEqual({
      mcpServers: {
        'acc-manager': {
          command: 'npx',
          args: [
            '-y',
            'mcp-remote',
            'http://127.0.0.1:47821/mcp',
            '--header',
            'Authorization: Bearer abc',
          ],
        },
      },
    })
  })
})
