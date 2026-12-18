import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { VaultStatus } from '../../../shared/types'

export interface LockScreenProps {
  /** `setup` hoặc `locked` (App không hiện màn này khi `unlocked`). */
  status: VaultStatus
  /** Gọi window.api.setupVault; trả trạng thái mới. */
  onSetup: (password: string) => Promise<VaultStatus>
  /** Gọi window.api.unlockVault; trả trạng thái mới (vẫn `locked` nếu sai). */
  onUnlock: (password: string) => Promise<VaultStatus>
}

/**
 * Màn khóa che toàn bộ app.
 * - Bọc ngoài: <main className="lock-screen"><form className="lock-form" …>, tiêu đề <h1>.
 * - `setup`: tiêu đề t('lock.setupTitle'), đoạn t('lock.setupHint') và t('lock.setupWarning'),
 *   hai ô type="password" có nhãn t('lock.password') và t('lock.confirm'), nút submit t('lock.create').
 *   Kiểm tra trước khi gọi onSetup: < 8 ký tự → lỗi t('lock.tooShort'); hai ô khác nhau → t('lock.mismatch').
 * - `locked`: tiêu đề t('lock.unlockTitle'), một ô type="password" nhãn t('lock.password'),
 *   nút submit t('lock.unlock'). onUnlock trả về vẫn `locked` → lỗi t('lock.wrong'), xóa ô, focus lại ô.
 *   `retryAfterMs` > 0 (từ props hoặc kết quả onUnlock) → lỗi t('lock.wait', { seconds: làm tròn lên })
 *   và khóa nút tới khi hết giờ (đếm ngược mỗi giây).
 * - Lỗi hiện trong <p role="alert" className="field-error">. Nút bị khóa trong lúc chờ kết quả.
 * - Ô mật khẩu có autoFocus, autoComplete="off".
 */
export function LockScreen({ status, onSetup, onUnlock }: LockScreenProps) {
  const { t } = useTranslation()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [remainingMs, setRemainingMs] = useState(status.retryAfterMs)
  const inputRef = useRef<HTMLInputElement>(null)

  const isSetup = status.state === 'setup'
  const waiting = remainingMs > 0

  useEffect(() => {
    if (!waiting) return
    const id = setInterval(() => {
      setRemainingMs((prev) => Math.max(0, prev - 1000))
    }, 1000)
    return () => clearInterval(id)
  }, [waiting])

  const seconds = Math.ceil(remainingMs / 1000)
  const message = waiting ? t('lock.wait', { seconds }) : error

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (busy || waiting) return
    setError(null)
    if (isSetup) {
      if (password.length < 8) {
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
        inputRef.current?.focus()
      }
    } catch {
      setError(t('form.errorGeneric'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="lock-screen">
      <form
        className="lock-form"
        onSubmit={(event) => {
          void handleSubmit(event)
        }}
      >
        <h1>{isSetup ? t('lock.setupTitle') : t('lock.unlockTitle')}</h1>
        {isSetup && (
          <>
            <p>{t('lock.setupHint')}</p>
            <p>{t('lock.setupWarning')}</p>
          </>
        )}
        <label htmlFor="lock-password">{t('lock.password')}</label>
        <input
          id="lock-password"
          ref={inputRef}
          type="password"
          autoComplete="off"
          autoFocus
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {isSetup && (
          <>
            <label htmlFor="lock-confirm">{t('lock.confirm')}</label>
            <input
              id="lock-confirm"
              type="password"
              autoComplete="off"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
            />
          </>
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
