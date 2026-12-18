import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { VaultStatus } from '../../../shared/types'
import { initI18n } from '../i18n'
import { createMockApi } from '../test-api'
import { SecurityScreen } from './SecurityScreen'

const status: VaultStatus = { state: 'unlocked', retryAfterMs: 0, autoLockMinutes: 15 }

async function setup() {
  const i18n = await initI18n()
  const onStatus = vi.fn()
  render(
    <I18nextProvider i18n={i18n}>
      <SecurityScreen status={status} onStatus={onStatus} />
    </I18nextProvider>,
  )
  return { onStatus, user: userEvent.setup() }
}

describe('SecurityScreen', () => {
  beforeEach(() => {
    window.api = createMockApi({
      setAutoLockMinutes: vi.fn().mockResolvedValue({ ...status, autoLockMinutes: 5 }),
    })
  })

  it('changes the master password after local checks', async () => {
    const { user } = await setup()
    expect(screen.getByRole('heading', { name: 'Bảo mật' })).toBeTruthy()
    const form = screen.getByRole('form', { name: 'Đổi mật khẩu chính' })
    const f = within(form)
    const old = f.getByLabelText<HTMLInputElement>('Mật khẩu chính hiện tại')
    const next = f.getByLabelText<HTMLInputElement>('Mật khẩu chính mới')
    const again = f.getByLabelText<HTMLInputElement>('Nhập lại mật khẩu chính mới')
    for (const el of [old, next, again]) expect(el.type).toBe('password')

    await user.type(old, 'mat-khau-cu')
    await user.type(next, 'ngan')
    await user.type(again, 'ngan')
    await user.click(f.getByRole('button', { name: 'Đổi mật khẩu' }))
    expect(f.getByRole('alert').textContent).toBe('Mật khẩu chính cần ít nhất 8 ký tự.')

    await user.clear(next)
    await user.clear(again)
    await user.type(next, 'mat-khau-moi')
    await user.type(again, 'mat-khau-moi')
    await user.click(f.getByRole('button', { name: 'Đổi mật khẩu' }))
    expect(window.api.changeMasterPassword).toHaveBeenCalledWith('mat-khau-cu', 'mat-khau-moi')
    expect((await f.findByRole('status')).textContent).toBe('Đã đổi mật khẩu chính.')
    expect(old.value + next.value + again.value).toBe('')
  })

  it('says when the current password is wrong', async () => {
    window.api = createMockApi({ changeMasterPassword: vi.fn().mockResolvedValue(false) })
    const { user } = await setup()
    const f = within(screen.getByRole('form', { name: 'Đổi mật khẩu chính' }))
    await user.type(f.getByLabelText('Mật khẩu chính hiện tại'), 'sai-roi-nhe')
    await user.type(f.getByLabelText('Mật khẩu chính mới'), 'mat-khau-moi')
    await user.type(f.getByLabelText('Nhập lại mật khẩu chính mới'), 'mat-khau-moi')
    await user.click(f.getByRole('button', { name: 'Đổi mật khẩu' }))
    expect((await f.findByRole('alert')).textContent).toBe('Mật khẩu chính hiện tại không đúng.')
  })

  it('saves the auto-lock minutes', async () => {
    const { user, onStatus } = await setup()
    const input = screen.getByLabelText<HTMLInputElement>(
      'Tự khóa khi máy không dùng (phút, 0 = tắt)',
    )
    expect(input.value).toBe('15')
    await user.clear(input)
    await user.type(input, '2000')
    await user.click(screen.getByRole('button', { name: 'Lưu' }))
    expect(screen.getByText('Nhập số phút từ 0 đến 1440.')).toBeTruthy()
    expect(window.api.setAutoLockMinutes).not.toHaveBeenCalled()
    await user.clear(input)
    await user.type(input, '5')
    await user.click(screen.getByRole('button', { name: 'Lưu' }))
    expect(window.api.setAutoLockMinutes).toHaveBeenCalledWith(5)
    expect(onStatus).toHaveBeenCalledWith({ ...status, autoLockMinutes: 5 })
    expect(await screen.findByText('Đã lưu.')).toBeTruthy()
  })
})
