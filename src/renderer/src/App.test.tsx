import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { initI18n } from './i18n'
import type { AccApi } from '../../shared/ipc-contract'
import type { Account, AccountType } from '../../shared/types'

function makeType(overrides: Partial<AccountType> = {}): AccountType {
  return {
    id: 1,
    name: 'Facebook',
    homeUrl: 'https://facebook.com',
    color: '#1877f2',
    sortOrder: 0,
    mcpEnabled: false,
    updatedAt: '2026-12-18T00:00:00.000Z',
    ...overrides,
  }
}

function makeAccount(overrides: Partial<Account> = {}): Account {
  return {
    id: 10,
    typeId: 1,
    uid: 'acc-10',
    label: 'acc1',
    username: 'user1',
    sortOrder: 0,
    mcpEnabled: false,
    updatedAt: '2026-12-18T00:00:00.000Z',
    ...overrides,
  }
}

describe('App', () => {
  beforeEach(() => {
    window.api = {
      listAccountTypes: vi.fn(),
      listAccounts: vi.fn(),
      searchAccounts: vi.fn(),
    } as unknown as AccApi
  })

  it('renders the shell in vietnamese by default', async () => {
    vi.mocked(window.api.listAccountTypes).mockResolvedValue([])
    vi.mocked(window.api.listAccounts).mockResolvedValue([])
    const i18n = await initI18n()
    render(
      <I18nextProvider i18n={i18n}>
        <App />
      </I18nextProvider>,
    )
    expect(screen.getByRole('heading', { name: 'Quản lý tài khoản' })).toBeTruthy()
    expect(await screen.findByText('Chưa có loại tài khoản nào.')).toBeTruthy()
    expect(screen.getByText('Chọn một tài khoản ở thanh bên để mở.')).toBeTruthy()
  })

  it('switches to english', async () => {
    vi.mocked(window.api.listAccountTypes).mockResolvedValue([])
    vi.mocked(window.api.listAccounts).mockResolvedValue([])
    const i18n = await initI18n()
    const user = userEvent.setup()
    render(
      <I18nextProvider i18n={i18n}>
        <App />
      </I18nextProvider>,
    )
    await user.selectOptions(screen.getByLabelText('Ngôn ngữ'), 'en')
    expect(await screen.findByRole('heading', { name: 'Account Manager' })).toBeTruthy()
  })

  it('shows the selected account details in the main area', async () => {
    const type = makeType({ id: 1, name: 'Facebook' })
    const account = makeAccount({ id: 10, typeId: 1, label: 'acc1', username: 'u1' })
    vi.mocked(window.api.listAccountTypes).mockResolvedValue([type])
    vi.mocked(window.api.listAccounts).mockResolvedValue([account])

    const i18n = await initI18n()
    const user = userEvent.setup()
    render(
      <I18nextProvider i18n={i18n}>
        <App />
      </I18nextProvider>,
    )

    await screen.findByText('acc1')
    await user.click(screen.getByText('acc1'))

    const main = screen.getByRole('main')
    expect(await within(main).findByText('acc1')).toBeTruthy()
    expect(within(main).getByText('Facebook')).toBeTruthy()
    expect(within(main).getByText('Mở tài khoản thành tab sẽ có ở đợt 3.')).toBeTruthy()
  })
})
