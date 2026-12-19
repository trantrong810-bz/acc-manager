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

  it('changes the PIN in 3 steps with the shared 6-digit input', async () => {
    const after = vaultStatus()
    window.api = createMockApi({ getVaultStatus: vi.fn().mockResolvedValue(after) })
    const { user, onStatus } = await setup()
    expect(screen.getByRole('heading', { name: 'Bảo mật' })).toBeTruthy()
    expect(screen.queryByText(/mật khẩu chính/i)).toBeNull()
    const f = within(screen.getByRole('form', { name: 'Đổi mã PIN' }))
    const boxes = (label: string) =>
      f.getAllByLabelText<HTMLInputElement>(new RegExp(`^${label} \\d/6$`))
    const type = async (label: string, pin: string) => {
      await user.click(boxes(label)[0]!)
      await user.keyboard(pin)
    }
    expect(boxes('Nhập mã PIN hiện tại')).toHaveLength(6)
    const next = f.getByRole<HTMLButtonElement>('button', { name: 'Tiếp tục' })
    expect(next.disabled).toBe(true)
    await type('Nhập mã PIN hiện tại', '111111')
    await user.click(next)
    await type('Nhập mã PIN mới', '246810')
    await user.click(f.getByRole('button', { name: 'Tiếp tục' }))
    // Nhập lại khác → quay lại bước PIN mới.
    await type('Nhập lại mã PIN mới', '246811')
    await user.click(f.getByRole('button', { name: 'Đổi mã PIN' }))
    expect(f.getByRole('alert').textContent).toMatch(/không khớp/)
    expect(window.api.changePin).not.toHaveBeenCalled()
    await type('Nhập mã PIN mới', '246810')
    await user.click(f.getByRole('button', { name: 'Tiếp tục' }))
    await type('Nhập lại mã PIN mới', '246810')
    await user.click(f.getByRole('button', { name: 'Đổi mã PIN' }))
    expect(window.api.changePin).toHaveBeenCalledWith('111111', '246810')
    expect((await f.findByRole('status')).textContent).toBe('Đã đổi mã PIN.')
    expect(boxes('Nhập mã PIN hiện tại').every((b) => b.value === '')).toBe(true)
    expect(onStatus).toHaveBeenCalledWith(after)
  })

  it('says when the current PIN is wrong and starts over', async () => {
    window.api = createMockApi({ changePin: vi.fn().mockResolvedValue(false) })
    const { user } = await setup()
    const f = within(screen.getByRole('form', { name: 'Đổi mã PIN' }))
    for (const [label, pin, button] of [
      ['Nhập mã PIN hiện tại', '000000', 'Tiếp tục'],
      ['Nhập mã PIN mới', '123456', 'Tiếp tục'],
      ['Nhập lại mã PIN mới', '123456', 'Đổi mã PIN'],
    ] as const) {
      await user.click(f.getAllByLabelText(new RegExp(`^${label} \\d/6$`))[0]!)
      await user.keyboard(pin)
      await user.click(f.getByRole('button', { name: button }))
    }
    expect((await f.findByRole('alert')).textContent).toBe('Mã PIN hiện tại không đúng.')
    expect(f.getAllByLabelText(/^Nhập mã PIN hiện tại \d\/6$/)).toHaveLength(6)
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

  describe('3-username unlock', () => {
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
