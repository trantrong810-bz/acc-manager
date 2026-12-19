import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { VaultStatus } from '../../../shared/types'

export interface SecurityScreenProps {
  status: VaultStatus
  /** Gọi với trạng thái mới từ main sau khi lưu tự khóa, đặt/bỏ PIN, bật/tắt mở bằng 3 tên. */
  onStatus: (status: VaultStatus) => void
}

/**
 * Màn "Bảo mật" (DeepSeek viết thân theo SecurityScreen.test.tsx).
 * - <section className="security-screen">, <h2>{t('security.title')}</h2>.
 * - Form 1 (<form aria-label={t('security.changeTitle')}>, <h3> cùng chữ): ba ô type="password"
 *   nhãn t('security.oldPassword'), t('security.newPassword'), t('security.confirmPassword');
 *   nút submit t('security.change'). Mới không đúng 6 chữ số → t('lock.tooShort'); hai ô mới khác nhau →
 *   t('lock.mismatch') (không gọi API). Gọi window.api.changeMasterPassword(cũ, mới): true → xóa
 *   ba ô, hiện t('security.changed') trong <p role="status">; false → t('security.wrongOld') trong
 *   <p role="alert" className="field-error">.
 * - Form 2: ô type="number" nhãn t('security.autoLock'), min 0, max 1440, giá trị đầu
 *   status.autoLockMinutes; nút t('security.autoLockSave'). Không phải số nguyên 0–1440 →
 *   t('security.autoLockInvalid') (role="alert"). Hợp lệ → window.api.setAutoLockMinutes(n),
 *   gọi onStatus(kết quả), hiện t('security.autoLockSaved') (role="status").
 * - Form 3 (đợt 2 GĐ2): <form aria-label={t('security.pinTitle')} noValidate>, <h3> cùng chữ,
 *   đoạn t('security.pinHint'), đoạn t(status.pinSet ? 'security.pinOn' : 'security.pinOff').
 *   Ba ô type="password": nhãn t('security.pinMaster') (autoComplete="current-password"),
 *   t('security.pinNew') và t('security.pinConfirm') (hai ô này inputMode="numeric" maxLength={6},
 *   autoComplete="off"). Nút submit t(status.pinSet ? 'security.pinChange' : 'security.pinSet'):
 *   PIN không khớp /^\d{6}$/ → t('lock.pinInvalid'); hai ô PIN khác nhau → t('security.pinMismatch')
 *   (không gọi API). window.api.setPin(master, pin): true → xóa ba ô, onStatus(await
 *   window.api.getVaultStatus()), hiện t('security.pinSaved') (role="status"); false →
 *   t('security.wrongMaster') (role="alert" className="field-error").
 *   Khi status.pinSet: thêm nút type="button" t('security.pinRemove') → window.api.clearPin(master):
 *   true → xóa ô, onStatus(await window.api.getVaultStatus()), t('security.pinRemoved') (role="status");
 *   false → t('security.wrongMaster'). Lỗi API khác → t('form.errorGeneric').
 * - Sau form 3: <label className="inline"><input type="checkbox" checked={status.usernameUnlock}>
 *   {t('security.usernameUnlock')}</label> và <p className="hint">{t('security.usernameUnlockHint')}</p>.
 *   Đổi ô → onStatus(await window.api.setUsernameUnlock(checked)).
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
  const [pinMaster, setPinMaster] = useState('')
  const [pinNew, setPinNew] = useState('')
  const [pinConfirm, setPinConfirm] = useState('')
  const [pinError, setPinError] = useState<string | null>(null)
  const [pinMessage, setPinMessage] = useState<string | null>(null)

  async function changePassword() {
    setChanged(false)
    if (!/^\d{6}$/.test(newPassword)) {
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

  async function savePin() {
    setPinError(null)
    setPinMessage(null)
    if (!/^\d{6}$/.test(pinNew)) {
      setPinError(t('lock.pinInvalid'))
      return
    }
    if (pinNew !== pinConfirm) {
      setPinError(t('security.pinMismatch'))
      return
    }
    try {
      const ok = await window.api.setPin(pinMaster, pinNew)
      if (ok) {
        setPinMaster('')
        setPinNew('')
        setPinConfirm('')
        onStatus(await window.api.getVaultStatus())
        setPinMessage(t('security.pinSaved'))
      } else {
        setPinError(t('security.wrongMaster'))
      }
    } catch {
      setPinError(t('form.errorGeneric'))
    }
  }

  async function removePin() {
    setPinError(null)
    setPinMessage(null)
    try {
      const ok = await window.api.clearPin(pinMaster)
      if (ok) {
        setPinMaster('')
        setPinNew('')
        setPinConfirm('')
        onStatus(await window.api.getVaultStatus())
        setPinMessage(t('security.pinRemoved'))
      } else {
        setPinError(t('security.wrongMaster'))
      }
    } catch {
      setPinError(t('form.errorGeneric'))
    }
  }

  async function toggleUsernameUnlock(enabled: boolean) {
    try {
      onStatus(await window.api.setUsernameUnlock(enabled))
    } catch {
      // Không đổi được; giữ nguyên trạng thái hiện tại.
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

  function onPinSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void savePin()
  }

  function onRemovePin() {
    void removePin()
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
            inputMode="numeric"
            maxLength={6}
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
        </label>
        <label>
          {t('security.confirmPassword')}
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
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

      <form aria-label={t('security.pinTitle')} noValidate onSubmit={onPinSubmit}>
        <h3>{t('security.pinTitle')}</h3>
        <p>{t('security.pinHint')}</p>
        <p>{t(status.pinSet ? 'security.pinOn' : 'security.pinOff')}</p>
        <label>
          {t('security.pinMaster')}
          <input
            type="password"
            autoComplete="current-password"
            value={pinMaster}
            onChange={(event) => setPinMaster(event.target.value)}
          />
        </label>
        <label>
          {t('security.pinNew')}
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            autoComplete="off"
            value={pinNew}
            onChange={(event) => setPinNew(event.target.value)}
          />
        </label>
        <label>
          {t('security.pinConfirm')}
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            autoComplete="off"
            value={pinConfirm}
            onChange={(event) => setPinConfirm(event.target.value)}
          />
        </label>
        <button type="submit">{t(status.pinSet ? 'security.pinChange' : 'security.pinSet')}</button>
        {status.pinSet && (
          <button type="button" onClick={onRemovePin}>
            {t('security.pinRemove')}
          </button>
        )}
        {pinError && (
          <p role="alert" className="field-error">
            {pinError}
          </p>
        )}
        {pinMessage && <p role="status">{pinMessage}</p>}
      </form>

      <label className="inline">
        <input
          type="checkbox"
          checked={status.usernameUnlock}
          onChange={(event) => void toggleUsernameUnlock(event.target.checked)}
        />
        {t('security.usernameUnlock')}
      </label>
      <p className="hint">{t('security.usernameUnlockHint')}</p>
    </section>
  )
}
