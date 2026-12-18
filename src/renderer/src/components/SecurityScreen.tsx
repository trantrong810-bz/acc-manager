import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { VaultStatus } from '../../../shared/types'

export interface SecurityScreenProps {
  status: VaultStatus
  /** Gọi khi lưu số phút tự khóa xong, với trạng thái mới từ main. */
  onStatus: (status: VaultStatus) => void
}

/**
 * Màn "Bảo mật" (DeepSeek viết thân theo SecurityScreen.test.tsx).
 * - <section className="security-screen">, <h2>{t('security.title')}</h2>.
 * - Form 1 (<form aria-label={t('security.changeTitle')}>, <h3> cùng chữ): ba ô type="password"
 *   nhãn t('security.oldPassword'), t('security.newPassword'), t('security.confirmPassword');
 *   nút submit t('security.change'). Mới < 8 ký tự → t('lock.tooShort'); hai ô mới khác nhau →
 *   t('lock.mismatch') (không gọi API). Gọi window.api.changeMasterPassword(cũ, mới): true → xóa
 *   ba ô, hiện t('security.changed') trong <p role="status">; false → t('security.wrongOld') trong
 *   <p role="alert" className="field-error">.
 * - Form 2: ô type="number" nhãn t('security.autoLock'), min 0, max 1440, giá trị đầu
 *   status.autoLockMinutes; nút t('security.autoLockSave'). Không phải số nguyên 0–1440 →
 *   t('security.autoLockInvalid') (role="alert"). Hợp lệ → window.api.setAutoLockMinutes(n),
 *   gọi onStatus(kết quả), hiện t('security.autoLockSaved') (role="status").
 */
export function SecurityScreen({ status, onStatus }: SecurityScreenProps) {
  const { t } = useTranslation()
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [changeError, setChangeError] = useState<string | null>(null)
  const [changed, setChanged] = useState(false)
  const [autoLock, setAutoLock] = useState(String(status.autoLockMinutes))
  const [autoLockError, setAutoLockError] = useState<string | null>(null)
  const [autoLockSaved, setAutoLockSaved] = useState(false)

  async function changePassword() {
    setChanged(false)
    if (newPassword.length < 8) {
      setChangeError(t('lock.tooShort'))
      return
    }
    if (newPassword !== confirmPassword) {
      setChangeError(t('lock.mismatch'))
      return
    }
    setChangeError(null)
    try {
      const ok = await window.api.changeMasterPassword(oldPassword, newPassword)
      if (ok) {
        setOldPassword('')
        setNewPassword('')
        setConfirmPassword('')
        setChanged(true)
      } else {
        setChangeError(t('security.wrongOld'))
      }
    } catch {
      setChangeError(t('form.errorGeneric'))
    }
  }

  async function saveAutoLock() {
    setAutoLockSaved(false)
    const trimmed = autoLock.trim()
    const minutes = trimmed === '' ? Number.NaN : Number(trimmed)
    if (!Number.isInteger(minutes) || minutes < 0 || minutes > 1440) {
      setAutoLockError(t('security.autoLockInvalid'))
      return
    }
    setAutoLockError(null)
    try {
      const next = await window.api.setAutoLockMinutes(minutes)
      onStatus(next)
      setAutoLockSaved(true)
    } catch {
      setAutoLockError(t('form.errorGeneric'))
    }
  }

  function onChangeSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void changePassword()
  }

  function onAutoLockSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void saveAutoLock()
  }

  return (
    <section className="security-screen">
      <h2>{t('security.title')}</h2>

      <form aria-label={t('security.changeTitle')} noValidate onSubmit={onChangeSubmit}>
        <h3>{t('security.changeTitle')}</h3>
        <label>
          {t('security.oldPassword')}
          <input
            type="password"
            autoComplete="current-password"
            value={oldPassword}
            onChange={(event) => setOldPassword(event.target.value)}
          />
        </label>
        <label>
          {t('security.newPassword')}
          <input
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
        </label>
        <label>
          {t('security.confirmPassword')}
          <input
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </label>
        <button type="submit">{t('security.change')}</button>
        {changeError && (
          <p role="alert" className="field-error">
            {changeError}
          </p>
        )}
        {changed && <p role="status">{t('security.changed')}</p>}
      </form>

      <form noValidate onSubmit={onAutoLockSubmit}>
        <label>
          {t('security.autoLock')}
          <input
            type="number"
            min={0}
            max={1440}
            value={autoLock}
            onChange={(event) => setAutoLock(event.target.value)}
          />
        </label>
        <button type="submit">{t('security.autoLockSave')}</button>
        {autoLockError && (
          <p role="alert" className="field-error">
            {autoLockError}
          </p>
        )}
        {autoLockSaved && <p role="status">{t('security.autoLockSaved')}</p>}
      </form>
    </section>
  )
}
