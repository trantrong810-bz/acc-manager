import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { describe, expect, it, vi } from 'vitest'
import type { McpAuditEntry } from '../../../shared/types'
import { initI18n } from '../i18n'
import { McpAuditLog } from './McpAuditLog'

const entries: McpAuditEntry[] = [
  {
    id: 2,
    at: '2026-12-18T10:00:05.000Z',
    client: null,
    tool: 'delete_account',
    args: '{"account_id":3}',
    result: 'denied',
  },
  {
    id: 1,
    at: '2026-12-18T10:00:00.000Z',
    client: 'claude-code/2.0',
    tool: 'list_accounts',
    args: '{}',
    result: 'ok',
  },
]

async function setup(list = entries) {
  const i18n = await initI18n()
  const onRefresh = vi.fn()
  render(
    <I18nextProvider i18n={i18n}>
      <McpAuditLog entries={list} onRefresh={onRefresh} />
    </I18nextProvider>,
  )
  return { onRefresh, user: userEvent.setup() }
}

describe('McpAuditLog', () => {
  it('shows an empty message', async () => {
    await setup([])
    expect(screen.getByRole('heading', { name: 'Nhật ký' })).toBeTruthy()
    expect(screen.getByText('Chưa có lệnh nào.')).toBeTruthy()
    expect(screen.getByText('Chỉ giữ 90 ngày gần nhất, cũ hơn tự xóa.')).toBeTruthy()
  })

  it('lists entries newest first with tool, client, args and result', async () => {
    await setup()
    const rows = screen.getAllByRole('row').slice(1)
    expect(rows).toHaveLength(2)
    expect(within(rows[0]!).getByText('delete_account')).toBeTruthy()
    expect(within(rows[0]!).getByText('—')).toBeTruthy()
    expect(within(rows[0]!).getByText('denied')).toBeTruthy()
    expect(rows[0]!.className).toContain('mcp-audit-bad')
    expect(within(rows[1]!).getByText('claude-code/2.0')).toBeTruthy()
    expect(within(rows[1]!).getByText('{}').tagName).toBe('CODE')
    expect(rows[1]!.className).not.toContain('mcp-audit-bad')
    expect(screen.getByRole('columnheader', { name: 'Lệnh' })).toBeTruthy()
  })

  it('refreshes on request', async () => {
    const { user, onRefresh } = await setup()
    await user.click(screen.getByRole('button', { name: 'Tải lại' }))
    expect(onRefresh).toHaveBeenCalled()
  })
})
