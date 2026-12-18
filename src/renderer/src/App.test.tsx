import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { createMockApi } from './test-api'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { initI18n } from './i18n'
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
    window.api = createMockApi({
      listAccountTypes: vi.fn(),
      listAccounts: vi.fn(),
      searchAccounts: vi.fn(),
    })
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

  it('opens a tab when an account is clicked', async () => {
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
    await user.click(await screen.findByText('acc1'))
    expect(window.api.openTab).toHaveBeenCalledWith(10)
  })

  it('shows the tab bar, address bar and page area for open tabs', async () => {
    const type = makeType({ id: 1, name: 'Facebook' })
    const account = makeAccount({ id: 10, typeId: 1, label: 'acc1', username: 'u1' })
    vi.mocked(window.api.listAccountTypes).mockResolvedValue([type])
    vi.mocked(window.api.listAccounts).mockResolvedValue([account])
    vi.mocked(window.api.listTabs).mockResolvedValue({
      tabs: [
        {
          id: 10,
          url: 'https://www.facebook.com/',
          title: 'Facebook',
          loading: false,
          canGoBack: true,
          canGoForward: false,
        },
      ],
      activeId: 10,
    })
    const i18n = await initI18n()
    const user = userEvent.setup()
    render(
      <I18nextProvider i18n={i18n}>
        <App />
      </I18nextProvider>,
    )
    const main = screen.getByRole('main')
    expect(await within(main).findByRole('tab', { name: 'acc1' })).toBeTruthy()
    expect(screen.queryByText('Chọn một tài khoản ở thanh bên để mở.')).toBeNull()
    expect(within(main).getByTestId('tab-area')).toBeTruthy()

    await user.click(within(main).getByRole('button', { name: 'Lùi' }))
    expect(window.api.goBack).toHaveBeenCalledWith(10)
    await user.click(within(main).getByRole('button', { name: 'Tải lại' }))
    expect(window.api.reload).toHaveBeenCalledWith(10)
    const input = within(main).getByLabelText('Địa chỉ trang')
    await user.clear(input)
    await user.type(input, 'muse.ai{Enter}')
    expect(window.api.navigateTab).toHaveBeenCalledWith(10, 'muse.ai')
    await user.click(within(main).getByRole('button', { name: 'Đóng tab acc1' }))
    expect(window.api.closeTab).toHaveBeenCalledWith(10)
  })

  it('hides the page while a dialog is open', async () => {
    vi.mocked(window.api.listAccountTypes).mockResolvedValue([])
    vi.mocked(window.api.listAccounts).mockResolvedValue([])
    vi.mocked(window.api.listTabs).mockResolvedValue({
      tabs: [
        {
          id: 10,
          url: 'https://x/',
          title: 'x',
          loading: false,
          canGoBack: false,
          canGoForward: false,
        },
      ],
      activeId: 10,
    })
    const i18n = await initI18n()
    const user = userEvent.setup()
    render(
      <I18nextProvider i18n={i18n}>
        <App />
      </I18nextProvider>,
    )
    await screen.findByTestId('tab-area')
    await user.click(screen.getAllByRole('button', { name: 'Thêm loại tài khoản' })[0]!)
    expect(window.api.setTabArea).toHaveBeenLastCalledWith(null)
  })

  it('switches between tabs and the RAM screen', async () => {
    vi.mocked(window.api.listAccountTypes).mockResolvedValue([])
    vi.mocked(window.api.listAccounts).mockResolvedValue([])
    vi.mocked(window.api.listTabs).mockResolvedValue({
      tabs: [
        {
          id: 10,
          url: 'https://x/',
          title: 'x',
          loading: false,
          canGoBack: false,
          canGoForward: false,
        },
      ],
      activeId: 10,
    })
    vi.mocked(window.api.openTestTabs).mockResolvedValue(2)
    const i18n = await initI18n()
    const user = userEvent.setup()
    render(
      <I18nextProvider i18n={i18n}>
        <App />
      </I18nextProvider>,
    )
    await screen.findByTestId('tab-area')
    await user.click(screen.getByRole('button', { name: 'Đo RAM' }))
    const main = screen.getByRole('main')
    expect(within(main).getByRole('heading', { name: 'Đo RAM' })).toBeTruthy()
    expect(screen.queryByTestId('tab-area')).toBeNull()
    expect(window.api.setTabArea).toHaveBeenLastCalledWith(null)

    await user.click(within(main).getByRole('button', { name: 'Mở 10 tab thử' }))
    expect(window.api.openTestTabs).toHaveBeenCalledWith(10)
    await user.click(within(main).getByRole('button', { name: 'Xuất CSV' }))
    expect(window.api.exportMetricsCsv).toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Quay lại tab' }))
    expect(await screen.findByTestId('tab-area')).toBeTruthy()
  })

  it('opens the MCP screen and goes back to tabs', async () => {
    vi.mocked(window.api.listAccountTypes).mockResolvedValue([])
    vi.mocked(window.api.listAccounts).mockResolvedValue([])
    vi.mocked(window.api.listTabs).mockResolvedValue({
      tabs: [
        {
          id: 10,
          url: 'https://x/',
          title: 'x',
          loading: false,
          canGoBack: false,
          canGoForward: false,
        },
      ],
      activeId: 10,
    })
    const i18n = await initI18n()
    const user = userEvent.setup()
    render(
      <I18nextProvider i18n={i18n}>
        <App />
      </I18nextProvider>,
    )
    await screen.findByTestId('tab-area')
    await user.click(screen.getByRole('button', { name: 'MCP cho AI' }))
    const main = screen.getByRole('main')
    expect(main.querySelector('.mcp-screen')).toBeTruthy()
    expect(screen.queryByTestId('tab-area')).toBeNull()
    expect(window.api.setTabArea).toHaveBeenLastCalledWith(null)
    await user.click(screen.getByRole('button', { name: 'Quay lại tab' }))
    expect(await screen.findByTestId('tab-area')).toBeTruthy()
  })
})
