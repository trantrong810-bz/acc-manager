import { Fragment, useEffect, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { VaultStatus } from '../../../shared/types'

/** Mật khẩu chính: đúng 6 chữ số (giống `validateMasterPassword` ở main). */
const SIX_DIGITS = /^\d{6}$/

export interface LockScreenProps {
  /** `setup`, `locked` hoặc `pin` (App không hiện màn này khi `unlocked`). */
  status: VaultStatus
  /** Gọi window.api.setupVault; trả trạng thái mới. */
  onSetup: (password: string) => Promise<VaultStatus>
  /** Gọi window.api.unlockVault; trả trạng thái mới (vẫn `locked` nếu sai). */
  onUnlock: (password: string) => Promise<VaultStatus>
  /** Gọi window.api.unlockWithPin; trả trạng thái mới (`pin` nếu sai, `locked` nếu sai lần thứ 5). */
  onUnlockPin: (pin: string) => Promise<VaultStatus>
  /** Gọi window.api.unlockWithUsernames với đúng 3 tên; trả trạng thái mới như onUnlockPin. */
  onUnlockUsernames: (usernames: string[]) => Promise<VaultStatus>
}

type PinMode = 'pin' | 'names' | 'master'

/**
 * Màn khóa che toàn bộ app.
 * - Bọc ngoài: <main className="lock-screen"><form className="lock-form" …>, tiêu đề <h1>.
 * - `setup`: tiêu đề t('lock.setupTitle'), đoạn t('lock.setupHint') và t('lock.setupWarning'),
 *   hai ô type="password" có nhãn t('lock.password') và t('lock.confirm'), nút submit t('lock.create').
 *   Kiểm tra trước khi gọi onSetup: không đúng 6 chữ số → lỗi t('lock.tooShort'); hai ô khác nhau → t('lock.mismatch').
 * - `locked`: tiêu đề t('lock.unlockTitle'), một ô type="password" nhãn t('lock.password'),
 *   nút submit t('lock.unlock'). onUnlock trả về vẫn `locked` → lỗi t('lock.wrong'), xóa ô, focus lại ô.
 *   `retryAfterMs` > 0 (từ props hoặc kết quả onUnlock) → lỗi t('lock.wait', { seconds: làm tròn lên })
 *   và khóa nút tới khi hết giờ (đếm ngược mỗi giây).
 * - `pin` (khóa tạm, đợt 2 GĐ2): tiêu đề t('lock.pinTitle'), đoạn t('lock.pinHint'). Ba cách mở,
 *   mặc định 'pin'; các nút type="button" để chuyển cách (chỉ hiện nút của cách KHÁC cách đang dùng):
 *   t('lock.usePin'), t('lock.useNames') (chỉ khi status.usernameUnlockAvailable), t('lock.useMaster').
 *   Chuyển cách thì xóa lỗi và các ô.
 *   · 'pin': một ô type="password" inputMode="numeric" maxLength={6} nhãn t('lock.pin'), autoFocus.
 *     Không khớp /^\d{6}$/ → lỗi t('lock.pinInvalid'), không gọi API. Gọi onUnlockPin(pin).
 *   · 'names': đoạn t('lock.namesHint'), ba ô type="text" nhãn t('lock.username1'..'lock.username3'),
 *     autoComplete="off". Gọi onUnlockUsernames([n1, n2, n3]) (giữ nguyên chuỗi người dùng gõ).
 *   · 'master': ô mật khẩu chính như `locked`, gọi onUnlock; sai → t('lock.wrong'); retryAfterMs như `locked`.
 *   Kết quả 'pin'/'names': state `pin` → lỗi t('lock.wrongTries', { count: next.attemptsLeft }), xóa ô;
 *   state `locked` → lỗi t('lock.tooMany') (giữ lỗi này khi App đổi status sang `locked`, tức là KHÔNG
 *   xóa lỗi khi props.status đổi). Nút submit t('lock.unlock').
 * - Lỗi hiện trong <p role="alert" className="field-error">. Nút bị khóa trong lúc chờ kết quả.
 * - Ô mật khẩu có autoFocus, autoComplete="off".
 */
export function LockScreen({
  status,
  onSetup,
  onUnlock,
  onUnlockPin,
  onUnlockUsernames,
}: LockScreenProps) {
  const { t } = useTranslation()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [pin, setPin] = useState('')
  const [names, setNames] = useState<[string, string, string]>(['', '', ''])
  const [mode, setMode] = useState<PinMode>('pin')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [remainingMs, setRemainingMs] = useState(status.retryAfterMs)
  const passwordRef = useRef<HTMLInputElement>(null)
  const pinRef = useRef<HTMLInputElement>(null)

  const isSetup = status.state === 'setup'
  const isPinStatus = status.state === 'pin'
  const usePassword = status.state === 'locked' || (isPinStatus && mode === 'master')
  const waiting = usePassword && remainingMs > 0

  useEffect(() => {
    if (!waiting) return
    const id = setInterval(() => {
      setRemainingMs((prev) => Math.max(0, prev - 1000))
    }, 1000)
    return () => clearInterval(id)
  }, [waiting])

  const seconds = Math.ceil(remainingMs / 1000)
  const message = waiting ? t('lock.wait', { seconds }) : error

  function switchMode(next: PinMode) {
    setMode(next)
    setError(null)
    setPassword('')
    setPin('')
    setNames(['', '', ''])
  }

  function setName(index: 0 | 1 | 2, value: string) {
    setNames((prev) => {
      const next: [string, string, string] = [prev[0], prev[1], prev[2]]
      next[index] = value
      return next
    })
  }

  function applyTemporaryResult(next: VaultStatus) {
    if (next.state === 'locked') {
      setError(t('lock.tooMany'))
      return
    }
    if (next.state !== 'unlocked') {
      setError(t('lock.wrongTries', { count: next.attemptsLeft }))
      setPin('')
      setNames(['', '', ''])
      pinRef.current?.focus()
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (busy || waiting) return
    setError(null)
    if (isSetup) {
      if (!SIX_DIGITS.test(password)) {
        setError(t('lock.tooShort'))
        return
      }
      if (password !== confirm) {
        setError(t('lock.mismatch'))
        return
      }
      setBusy(true)
      try {
        await onSetup(password)
      } catch {
        setError(t('form.errorGeneric'))
      } finally {
        setBusy(false)
      }
      return
    }
    if (isPinStatus && mode === 'pin') {
      if (!/^\d{6}$/.test(pin)) {
        setError(t('lock.pinInvalid'))
        return
      }
      setBusy(true)
      try {
        applyTemporaryResult(await onUnlockPin(pin))
      } catch {
        setError(t('form.errorGeneric'))
      } finally {
        setBusy(false)
      }
      return
    }
    if (isPinStatus && mode === 'names') {
      setBusy(true)
      try {
        applyTemporaryResult(await onUnlockUsernames([names[0], names[1], names[2]]))
      } catch {
        setError(t('form.errorGeneric'))
      } finally {
        setBusy(false)
      }
      return
    }
    setBusy(true)
    try {
      const next = await onUnlock(password)
      if (next.state !== 'unlocked') {
        setPassword('')
        if (next.retryAfterMs > 0) {
          setRemainingMs(next.retryAfterMs)
        } else {
          setError(t('lock.wrong'))
        }
        passwordRef.current?.focus()
      }
    } catch {
      setError(t('form.errorGeneric'))
    } finally {
      setBusy(false)
    }
  }

  const nameField = (index: 0 | 1 | 2, labelKey: string) => (
    <Fragment>
      <label htmlFor={`lock-username-${index + 1}`}>{t(labelKey)}</label>
      <input
        id={`lock-username-${index + 1}`}
        type="text"
        autoComplete="off"
        autoFocus={index === 0}
        value={names[index]}
        onChange={(event) => setName(index, event.target.value)}
      />
    </Fragment>
  )

  const title = isSetup
    ? t('lock.setupTitle')
    : isPinStatus
      ? t('lock.pinTitle')
      : t('lock.unlockTitle')

  return (
    <main className="lock-screen">
      <form
        className="lock-form"
        onSubmit={(event) => {
          void handleSubmit(event)
        }}
      >
        <h1>{title}</h1>
        {isSetup && (
          <>
            <p>{t('lock.setupHint')}</p>
            <p>{t('lock.setupWarning')}</p>
            <label htmlFor="lock-password">{t('lock.password')}</label>
            <input
              id="lock-password"
              ref={passwordRef}
              type="password"
              inputMode="numeric"
              maxLength={6}
              autoComplete="off"
              autoFocus
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <label htmlFor="lock-confirm">{t('lock.confirm')}</label>
            <input
              id="lock-confirm"
              type="password"
              inputMode="numeric"
              maxLength={6}
              autoComplete="off"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
            />
          </>
        )}
        {isPinStatus && <p>{t('lock.pinHint')}</p>}
        {isPinStatus && mode === 'pin' && (
          <>
            <label htmlFor="lock-pin">{t('lock.pin')}</label>
            <input
              id="lock-pin"
              ref={pinRef}
              type="password"
              inputMode="numeric"
              maxLength={6}
              autoComplete="off"
              autoFocus
              value={pin}
              onChange={(event) => setPin(event.target.value)}
            />
          </>
        )}
        {isPinStatus && mode === 'names' && (
          <>
            <p>{t('lock.namesHint')}</p>
            {nameField(0, 'lock.username1')}
            {nameField(1, 'lock.username2')}
            {nameField(2, 'lock.username3')}
          </>
        )}
        {usePassword && (
          <>
            <label htmlFor="lock-password">{t('lock.password')}</label>
            <input
              id="lock-password"
              ref={passwordRef}
              type="password"
              autoComplete="off"
              autoFocus
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </>
        )}
        {isPinStatus && (
          <div className="lock-modes">
            {mode !== 'pin' && (
              <button type="button" onClick={() => switchMode('pin')}>
                {t('lock.usePin')}
              </button>
            )}
            {mode !== 'names' && status.usernameUnlockAvailable && (
              <button type="button" onClick={() => switchMode('names')}>
                {t('lock.useNames')}
              </button>
            )}
            {mode !== 'master' && (
              <button type="button" onClick={() => switchMode('master')}>
                {t('lock.useMaster')}
              </button>
            )}
          </div>
        )}
        {message && (
          <p role="alert" className="field-error">
            {message}
          </p>
        )}
        <button type="submit" disabled={busy || waiting}>
          {isSetup ? t('lock.create') : t('lock.unlock')}
        </button>
      </form>
    </main>
  )
}
