import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { VaultStatus } from '../../../shared/types'
import { initI18n } from '../i18n'
import { LockScreen } from './LockScreen'

const status = (state: VaultStatus['state'], retryAfterMs = 0): VaultStatus => ({
  state,
  retryAfterMs,
  autoLockMinutes: 15,
})

async function setup(s: VaultStatus, onUnlock = vi.fn(), onSetup = vi.fn()) {
  const i18n = await initI18n()
  render(
    <I18nextProvider i18n={i18n}>
      <LockScreen status={s} onSetup={onSetup} onUnlock={onUnlock} />
    </I18nextProvider>,
  )
  return { onUnlock, onSetup }
}

describe('LockScreen', () => {
  afterEach(() => vi.useRealTimers())

  it('first run: creates the master password after checking length and match', async () => {
    const user = userEvent.setup()
    const { onSetup } = await setup(
      status('setup'),
      vi.fn(),
      vi.fn().mockResolvedValue(status('unlocked')),
    )
    expect(screen.getByRole('heading', { name: 'Tạo mật khẩu chính' })).toBeTruthy()
    expect(screen.getByText(/không lấy lại được/)).toBeTruthy()
    const pw = screen.getByLabelText('Mật khẩu chính')
    const confirm = screen.getByLabelText('Nhập lại mật khẩu chính')
    expect(pw.getAttribute('type')).toBe('password')
    expect(confirm.getAttribute('type')).toBe('password')

    await user.type(pw, 'ngan')
    await user.type(confirm, 'ngan')
    await user.click(screen.getByRole('button', { name: 'Tạo và mở app' }))
    expect(screen.getByRole('alert').textContent).toBe('Mật khẩu chính cần ít nhất 8 ký tự.')

    await user.clear(pw)
    await user.clear(confirm)
    await user.type(pw, 'mat-khau-dai')
    await user.type(confirm, 'mat-khau-khac')
    await user.click(screen.getByRole('button', { name: 'Tạo và mở app' }))
    expect(screen.getByRole('alert').textContent).toBe('Hai lần nhập không khớp.')
    expect(onSetup).not.toHaveBeenCalled()

    await user.clear(confirm)
    await user.type(confirm, 'mat-khau-dai')
    await user.click(screen.getByRole('button', { name: 'Tạo và mở app' }))
    expect(onSetup).toHaveBeenCalledWith('mat-khau-dai')
  })

  it('unlock: wrong password shows an error and clears the field', async () => {
    const user = userEvent.setup()
    const onUnlock = vi
      .fn()
      .mockResolvedValueOnce(status('locked'))
      .mockResolvedValueOnce(status('unlocked'))
    await setup(status('locked'), onUnlock)
    expect(screen.getByRole('heading', { name: 'Nhập mật khẩu chính' })).toBeTruthy()
    expect(screen.queryByLabelText('Nhập lại mật khẩu chính')).toBeNull()
    const pw = screen.getByLabelText<HTMLInputElement>('Mật khẩu chính')
    await user.type(pw, 'sai')
    await user.click(screen.getByRole('button', { name: 'Mở khóa' }))
    expect(onUnlock).toHaveBeenCalledWith('sai')
    expect(await screen.findByText('Sai mật khẩu chính.')).toBeTruthy()
    expect(pw.value).toBe('')
    await user.type(pw, 'dung-roi{Enter}')
    expect(onUnlock).toHaveBeenLastCalledWith('dung-roi')
  })

  it('after too many tries, waits and counts down before allowing another try', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const onUnlock = vi.fn().mockResolvedValue(status('locked', 2500))
    await setup(status('locked'), onUnlock)
    await user.type(screen.getByLabelText('Mật khẩu chính'), 'sai')
    await user.click(screen.getByRole('button', { name: 'Mở khóa' }))
    expect(await screen.findByText('Sai nhiều lần. Thử lại sau 3 giây.')).toBeTruthy()
    const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Mở khóa' })
    expect(button.disabled).toBe(true)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000)
    })
    expect(button.disabled).toBe(false)
  })

  it('starts in the waiting state when the status already has a delay', async () => {
    await setup(status('locked', 30_000))
    expect(screen.getByText('Sai nhiều lần. Thử lại sau 30 giây.')).toBeTruthy()
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Mở khóa' }).disabled).toBe(true)
  })
})
