import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Account, CopyField, TotpCode } from '../../../shared/types'

export interface CredentialBarProps {
  /** Tài khoản của tab đang xem. */
  account: Account
}

/**
 * Thanh nhỏ dưới thanh địa chỉ để chép thông tin đăng nhập (DeepSeek viết thân theo CredentialBar.test.tsx).
 * - Không có username, không hasPassword, không hasTotp → trả null.
 * - <div className="credential-bar" role="group" aria-label={t('credentials.label')}>.
 * - Nút t('credentials.copyUsername') (khi có username), t('credentials.copyPassword') (khi hasPassword):
 *   gọi window.api.copyAccountField(account.id, 'username' | 'password'). Mật khẩu không bao giờ hiện.
 * - hasTotp: gọi window.api.getTotpCode(account.id) lúc đầu và mỗi giây (setInterval 1000, dọn khi
 *   unmount hoặc đổi account); hiện mã trong <code className="totp-code"> và
 *   <span>{t('credentials.totpLeft', { seconds })}</span>; nút t('credentials.copyTotp') gọi
 *   copyAccountField(account.id, 'totp'). Lỗi khi lấy mã thì bỏ qua (giữ mã cũ).
 * - Chép xong: hiện <span role="status">{t('credentials.copied')}</span> trong 3 giây.
 */
export function CredentialBar({ account }: CredentialBarProps) {
  const { t } = useTranslation()
  const [totp, setTotp] = useState<TotpCode | null>(null)
  const [copied, setCopied] = useState(false)
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const accountId = account.id
  const hasUsername = Boolean(account.username)
  const hasPassword = account.hasPassword
  const hasTotp = account.hasTotp

  useEffect(() => {
    if (!hasTotp) return
    let cancelled = false
    const load = (): void => {
      void window.api.getTotpCode(accountId).then(
        (next) => {
          if (!cancelled) setTotp(next)
        },
        () => {
          // Bỏ qua lỗi, giữ mã cũ.
        },
      )
    }
    load()
    const timer = setInterval(load, 1000)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [accountId, hasTotp])

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current)
    }
  }, [])

  if (!hasUsername && !hasPassword && !hasTotp) return null

  const copy = async (field: CopyField): Promise<void> => {
    try {
      await window.api.copyAccountField(accountId, field)
    } catch {
      return
    }
    setCopied(true)
    if (copyTimer.current) clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopied(false), 3000)
  }

  return (
    <div className="credential-bar" role="group" aria-label={t('credentials.label')}>
      {hasUsername && (
        <button type="button" className="btn btn-sm" onClick={() => void copy('username')}>
          {t('credentials.copyUsername')}
        </button>
      )}
      {hasPassword && (
        <button type="button" className="btn btn-sm" onClick={() => void copy('password')}>
          {t('credentials.copyPassword')}
        </button>
      )}
      {hasTotp && (
        <>
          {totp && (
            <>
              <code className="totp-code">{totp.code}</code>
              <span>{t('credentials.totpLeft', { seconds: totp.secondsLeft })}</span>
            </>
          )}
          <button type="button" className="btn btn-sm" onClick={() => void copy('totp')}>
            {t('credentials.copyTotp')}
          </button>
        </>
      )}
      {copied && (
        <span role="status" className="credential-copied">
          {t('credentials.copied')}
        </span>
      )}
    </div>
  )
}
