import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { createMockApi } from '../test-api'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { initI18n } from '../i18n'
import type { Account, AccountType } from '../../../shared/types'

const fb: AccountType = {
  id: 1,
  name: 'Facebook',
  homeUrl: 'https://www.facebook.com/',
  color: '#1877f2',
  sortOrder: 1,
  mcpEnabled: false,
  updatedAt: '2026-12-18T00:00:00.000Z',
}

const acc = (id: number, label: string): Account => ({
  id,
  typeId: 1,
  uid: `uid-${id}`,
  label,
  username: null,
  sortOrder: id,
  mcpEnabled: false,
  updatedAt: '2026-12-18T00:00:00.000Z',
})

async function renderApp(): Promise<void> {
  const i18n = await initI18n()
  render(
    <I18nextProvider i18n={i18n}>
      <App />
    </I18nextProvider>,
  )
  await screen.findByText('Facebook')
}

describe('account forms', () => {
  beforeEach(() => {
    window.api = createMockApi({
      listAccountTypes: vi.fn().mockResolvedValue([fb]),
      listAccounts: vi.fn().mockResolvedValue([acc(10, 'Tài khoản 1'), acc(11, 'Tài khoản 2')]),
      searchAccounts: vi.fn().mockResolvedValue([]),
      createAccountType: vi.fn().mockResolvedValue(fb),
      updateAccountType: vi.fn().mockResolvedValue(fb),
      removeAccountType: vi.fn().mockResolvedValue(undefined),
      createAccount: vi.fn().mockResolvedValue(acc(12, 'x')),
      updateAccount: vi.fn().mockResolvedValue(acc(10, 'x')),
      removeAccount: vi.fn().mockResolvedValue(undefined),
    })
  })

  it('adds an account type with the entered data', async () => {
    const user = userEvent.setup()
    await renderApp()
    await user.click(screen.getAllByRole('button', { name: 'Thêm loại tài khoản' })[0]!)
    const dialog = screen.getByRole('dialog', { name: 'Thêm loại tài khoản' })
    await user.type(within(dialog).getByLabelText('Tên loại'), 'Muse')
    const url = within(dialog).getByLabelText('Trang chủ')
    await user.clear(url)
    await user.type(url, 'https://muse.ai')
    await user.click(within(dialog).getByLabelText('Dùng màu'))
    await user.click(within(dialog).getByRole('button', { name: 'Lưu' }))
    expect(window.api.createAccountType).toHaveBeenCalledWith({
      name: 'Muse',
      homeUrl: 'https://muse.ai',
      color: null,
    })
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('edits an account', async () => {
    const user = userEvent.setup()
    await renderApp()
    const row = screen.getByText('Tài khoản 1').closest('li')!
    await user.click(within(row).getByRole('button', { name: 'Thao tác khác' }))
    await user.click(within(row).getByRole('button', { name: 'Sửa' }))
    const dialog = screen.getByRole('dialog', { name: 'Sửa tài khoản' })
    expect(within(dialog).queryByLabelText('Loại')).toBeNull()
    const label = within(dialog).getByLabelText('Tên hiển thị')
    await user.clear(label)
    await user.type(label, 'Tài khoản chính')
    await user.type(within(dialog).getByLabelText('Tên đăng nhập (không bắt buộc)'), 'me@x.vn')
    await user.click(within(dialog).getByRole('button', { name: 'Lưu' }))
    expect(window.api.updateAccount).toHaveBeenCalledWith(10, {
      label: 'Tài khoản chính',
      username: 'me@x.vn',
    })
  })

  it('warns how many accounts go with a deleted type and deletes only after confirming', async () => {
    const user = userEvent.setup()
    await renderApp()
    const typeRow = screen.getByText('Facebook').closest<HTMLElement>('.type-row')!
    await user.click(within(typeRow).getByRole('button', { name: 'Thao tác khác' }))
    await user.click(within(typeRow).getByRole('button', { name: 'Xóa' }))
    const dialog = screen.getByRole('dialog', { name: 'Xóa loại tài khoản' })
    expect(dialog.textContent).toContain('cả 2 tài khoản')
    expect(window.api.removeAccountType).not.toHaveBeenCalled()
    await user.click(within(dialog).getByRole('button', { name: 'Xóa' }))
    expect(window.api.removeAccountType).toHaveBeenCalledWith(1)
  })

  it('shows a URL error under the home page field', async () => {
    vi.mocked(window.api.createAccountType).mockRejectedValue(
      new Error(
        "Error invoking remote method 'accountTypes:create': ValidationError: homeUrl: must be a valid URL",
      ),
    )
    const user = userEvent.setup()
    await renderApp()
    await user.click(screen.getAllByRole('button', { name: 'Thêm loại tài khoản' })[0]!)
    const dialog = screen.getByRole('dialog', { name: 'Thêm loại tài khoản' })
    await user.type(within(dialog).getByLabelText('Tên loại'), 'Bad')
    await user.click(within(dialog).getByRole('button', { name: 'Lưu' }))
    expect(await within(dialog).findByRole('alert')).toHaveProperty(
      'textContent',
      'Trang chủ phải là địa chỉ http:// hoặc https:// hợp lệ.',
    )
    expect(screen.getByRole('dialog')).toBeTruthy()
  })
})
