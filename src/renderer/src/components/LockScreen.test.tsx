import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { VaultStatus } from '../../../shared/types'
import { initI18n } from '../i18n'
import { vaultStatus } from '../test-api'
import { LockScreen } from './LockScreen'

const status = (state: VaultStatus['state'], retryAfterMs = 0): VaultStatus =>
  vaultStatus({ state, retryAfterMs })

const pinStatus = (patch: Partial<VaultStatus> = {}): VaultStatus =>
  vaultStatus({ state: 'pin', pinSet: true, usernameUnlockAvailable: true, ...patch })

async function setup(
  s: VaultStatus,
  onUnlock = vi.fn(),
  onSetup = vi.fn(),
  onUnlockPin = vi.fn(),
  onUnlockUsernames = vi.fn(),
) {
  const i18n = await initI18n()
  const view = (st: VaultStatus) => (
    <I18nextProvider i18n={i18n}>
      <LockScreen
        status={st}
        onSetup={onSetup}
        onUnlock={onUnlock}
        onUnlockPin={onUnlockPin}
        onUnlockUsernames={onUnlockUsernames}
      />
    </I18nextProvider>
  )
  const { rerender } = render(view(s))
  return {
    onUnlock,
    onSetup,
    onUnlockPin,
    onUnlockUsernames,
    rerender: (st: VaultStatus) => rerender(view(st)),
  }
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

    expect(pw.getAttribute('inputmode')).toBe('numeric')
    expect(pw.getAttribute('maxlength')).toBe('6')
    for (const bad of ['12345', '12a456']) {
      await user.clear(pw)
      await user.clear(confirm)
      await user.type(pw, bad)
      await user.type(confirm, bad)
      await user.click(screen.getByRole('button', { name: 'Tạo và mở app' }))
      expect(screen.getByRole('alert').textContent).toBe('Mật khẩu chính phải gồm đúng 6 chữ số.')
    }

    await user.clear(pw)
    await user.clear(confirm)
    await user.type(pw, '123456')
    await user.type(confirm, '654321')
    await user.click(screen.getByRole('button', { name: 'Tạo và mở app' }))
    expect(screen.getByRole('alert').textContent).toBe('Hai lần nhập không khớp.')
    expect(onSetup).not.toHaveBeenCalled()

    await user.clear(confirm)
    await user.type(confirm, '123456')
    await user.click(screen.getByRole('button', { name: 'Tạo và mở app' }))
    expect(onSetup).toHaveBeenCalledWith('123456')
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

  describe('PIN lock', () => {
    it('asks for the 6-digit PIN first and checks it before calling', async () => {
      const user = userEvent.setup()
      const onUnlockPin = vi
        .fn()
        .mockResolvedValueOnce(pinStatus({ attemptsLeft: 4 }))
        .mockResolvedValueOnce(status('unlocked'))
      await setup(pinStatus(), vi.fn(), vi.fn(), onUnlockPin)
      expect(screen.getByRole('heading', { name: 'App đang khóa tạm' })).toBeTruthy()
      expect(screen.getByText(/Các tab vẫn chạy/)).toBeTruthy()
      expect(screen.queryByLabelText('Mật khẩu chính')).toBeNull()
      const pin = screen.getByLabelText<HTMLInputElement>('PIN 6 số')
      expect(pin.getAttribute('type')).toBe('password')
      expect(pin.getAttribute('inputmode')).toBe('numeric')
      expect(pin.getAttribute('maxlength')).toBe('6')

      await user.type(pin, '12a45')
      await user.click(screen.getByRole('button', { name: 'Mở khóa' }))
      expect(screen.getByRole('alert').textContent).toBe('PIN gồm đúng 6 chữ số.')
      expect(onUnlockPin).not.toHaveBeenCalled()

      await user.clear(pin)
      await user.type(pin, '000000{Enter}')
      expect(onUnlockPin).toHaveBeenCalledWith('000000')
      expect(await screen.findByText('Không đúng. Còn 4 lần thử.')).toBeTruthy()
      expect(pin.value).toBe('')
      await user.type(pin, '123456{Enter}')
      expect(onUnlockPin).toHaveBeenLastCalledWith('123456')
    })

    it('unlocks with 3 usernames when available', async () => {
      const user = userEvent.setup()
      const onUnlockUsernames = vi.fn().mockResolvedValue(pinStatus({ attemptsLeft: 3 }))
      await setup(pinStatus(), vi.fn(), vi.fn(), vi.fn(), onUnlockUsernames)
      await user.click(screen.getByRole('button', { name: 'Mở bằng 3 tên đăng nhập' }))
      expect(screen.queryByLabelText('PIN 6 số')).toBeNull()
      const n1 = screen.getByLabelText<HTMLInputElement>('Tên đăng nhập 1')
      expect(n1.getAttribute('type')).toBe('text')
      await user.type(n1, 'a@x.vn')
      await user.type(screen.getByLabelText('Tên đăng nhập 2'), 'b@x.vn')
      await user.type(screen.getByLabelText('Tên đăng nhập 3'), 'c@x.vn')
      await user.click(screen.getByRole('button', { name: 'Mở khóa' }))
      expect(onUnlockUsernames).toHaveBeenCalledWith(['a@x.vn', 'b@x.vn', 'c@x.vn'])
      expect(await screen.findByText('Không đúng. Còn 3 lần thử.')).toBeTruthy()
      await user.click(screen.getByRole('button', { name: 'Mở bằng PIN' }))
      expect(screen.getByLabelText('PIN 6 số')).toBeTruthy()
    })

    it('hides the 3-username option when it is off or not possible', async () => {
      await setup(pinStatus({ usernameUnlockAvailable: false }))
      expect(screen.queryByRole('button', { name: 'Mở bằng 3 tên đăng nhập' })).toBeNull()
      expect(screen.getByRole('button', { name: 'Mở bằng mật khẩu chính' })).toBeTruthy()
    })

    it('the master password also works from the PIN lock', async () => {
      const user = userEvent.setup()
      const onUnlock = vi.fn().mockResolvedValue(pinStatus())
      await setup(pinStatus(), onUnlock)
      await user.click(screen.getByRole('button', { name: 'Mở bằng mật khẩu chính' }))
      await user.type(screen.getByLabelText('Mật khẩu chính'), 'sai-mat-khau{Enter}')
      expect(onUnlock).toHaveBeenCalledWith('sai-mat-khau')
      expect(await screen.findByText('Sai mật khẩu chính.')).toBeTruthy()
    })

    it('after the 5th wrong try, switches to the master password form with a message', async () => {
      const user = userEvent.setup()
      const onUnlockPin = vi.fn().mockResolvedValue(status('locked'))
      const { rerender } = await setup(
        pinStatus({ attemptsLeft: 1 }),
        vi.fn(),
        vi.fn(),
        onUnlockPin,
      )
      await user.type(screen.getByLabelText('PIN 6 số'), '999999{Enter}')
      expect(await screen.findByText('Sai 5 lần. Hãy nhập mật khẩu chính.')).toBeTruthy()
      rerender(status('locked'))
      expect(screen.getByRole('heading', { name: 'Nhập mật khẩu chính' })).toBeTruthy()
      expect(screen.getByLabelText('Mật khẩu chính')).toBeTruthy()
      expect(screen.getByText('Sai 5 lần. Hãy nhập mật khẩu chính.')).toBeTruthy()
    })
  })
})
