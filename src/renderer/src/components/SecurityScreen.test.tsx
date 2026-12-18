import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { VaultStatus } from '../../../shared/types'
import { initI18n } from '../i18n'
import { createMockApi, vaultStatus } from '../test-api'
import { SecurityScreen } from './SecurityScreen'

const status: VaultStatus = vaultStatus()

async function setup(s: VaultStatus = status) {
  const i18n = await initI18n()
  const onStatus = vi.fn()
  render(
    <I18nextProvider i18n={i18n}>
      <SecurityScreen status={s} onStatus={onStatus} />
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

  describe('PIN', () => {
    it('sets a PIN after checking it, using the master password, then refreshes the status', async () => {
      const after = vaultStatus({ pinSet: true })
      window.api = createMockApi({ getVaultStatus: vi.fn().mockResolvedValue(after) })
      const { user, onStatus } = await setup()
      const form = screen.getByRole('form', { name: 'Khóa tạm bằng PIN' })
      const f = within(form)
      expect(f.getByRole('heading', { name: 'Khóa tạm bằng PIN' })).toBeTruthy()
      expect(f.getByText('Chưa đặt PIN: khóa app luôn đòi mật khẩu chính.')).toBeTruthy()
      expect(f.queryByRole('button', { name: 'Bỏ PIN' })).toBeNull()
      const master = f.getByLabelText<HTMLInputElement>('Mật khẩu chính (để xác nhận)')
      const pin = f.getByLabelText<HTMLInputElement>('PIN mới (6 số)')
      const again = f.getByLabelText<HTMLInputElement>('Nhập lại PIN')
      for (const el of [master, pin, again]) expect(el.type).toBe('password')
      expect(pin.getAttribute('inputmode')).toBe('numeric')
      expect(pin.getAttribute('maxlength')).toBe('6')

      await user.type(master, 'mat-khau-chinh')
      await user.type(pin, '12345')
      await user.type(again, '12345')
      await user.click(f.getByRole('button', { name: 'Đặt PIN' }))
      expect(f.getByRole('alert').textContent).toBe('PIN gồm đúng 6 chữ số.')
      await user.type(pin, '6')
      await user.type(again, '7')
      await user.click(f.getByRole('button', { name: 'Đặt PIN' }))
      expect(f.getByRole('alert').textContent).toBe('Hai lần nhập PIN không khớp.')
      expect(window.api.setPin).not.toHaveBeenCalled()

      await user.clear(again)
      await user.type(again, '123456')
      await user.click(f.getByRole('button', { name: 'Đặt PIN' }))
      expect(window.api.setPin).toHaveBeenCalledWith('mat-khau-chinh', '123456')
      expect((await f.findByRole('status')).textContent).toBe('Đã lưu PIN.')
      expect(master.value + pin.value + again.value).toBe('')
      expect(onStatus).toHaveBeenCalledWith(after)
    })

    it('says when the master password is wrong', async () => {
      window.api = createMockApi({ setPin: vi.fn().mockResolvedValue(false) })
      const { user, onStatus } = await setup()
      const f = within(screen.getByRole('form', { name: 'Khóa tạm bằng PIN' }))
      await user.type(f.getByLabelText('Mật khẩu chính (để xác nhận)'), 'sai-mat-khau')
      await user.type(f.getByLabelText('PIN mới (6 số)'), '123456')
      await user.type(f.getByLabelText('Nhập lại PIN'), '123456')
      await user.click(f.getByRole('button', { name: 'Đặt PIN' }))
      expect((await f.findByRole('alert')).textContent).toBe('Mật khẩu chính không đúng.')
      expect(onStatus).not.toHaveBeenCalled()
    })

    it('changes or removes an existing PIN', async () => {
      const after = vaultStatus({ pinSet: false })
      window.api = createMockApi({ getVaultStatus: vi.fn().mockResolvedValue(after) })
      const { user, onStatus } = await setup(vaultStatus({ pinSet: true }))
      const f = within(screen.getByRole('form', { name: 'Khóa tạm bằng PIN' }))
      expect(f.getByText('Đang bật PIN.')).toBeTruthy()
      expect(f.getByRole('button', { name: 'Đổi PIN' })).toBeTruthy()
      await user.type(f.getByLabelText('Mật khẩu chính (để xác nhận)'), 'mat-khau-chinh')
      await user.click(f.getByRole('button', { name: 'Bỏ PIN' }))
      expect(window.api.clearPin).toHaveBeenCalledWith('mat-khau-chinh')
      expect((await f.findByRole('status')).textContent).toBe('Đã bỏ PIN.')
      expect(onStatus).toHaveBeenCalledWith(after)
    })

    it('turns the 3-username unlock on and off', async () => {
      const off = vaultStatus({ usernameUnlock: false })
      window.api = createMockApi({ setUsernameUnlock: vi.fn().mockResolvedValue(off) })
      const { user, onStatus } = await setup()
      const box = screen.getByLabelText<HTMLInputElement>(
        'Cho mở khóa tạm bằng 3 tên đăng nhập đã lưu',
      )
      expect(box.type).toBe('checkbox')
      expect(box.checked).toBe(true)
      expect(screen.getByText(/Tắt nếu máy dùng chung/)).toBeTruthy()
      await user.click(box)
      expect(window.api.setUsernameUnlock).toHaveBeenCalledWith(false)
      expect(onStatus).toHaveBeenCalledWith(off)
    })
  })
})
