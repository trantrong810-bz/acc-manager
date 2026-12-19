import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { VaultStatus } from '../../../shared/types'
import { PIN_LENGTH, PinInput } from './PinInput'

export interface SecurityScreenProps {
  status: VaultStatus
  /** Gọi với trạng thái mới từ main sau khi lưu tự khóa, đổi PIN, bật/tắt mở bằng 3 tên. */
  onStatus: (status: VaultStatus) => void
}

type PinStep = 'old' | 'new' | 'confirm'

/**
 * Màn "Bảo mật".
 * - <section className="security-screen">, <h2>{t('security.title')}</h2>.
 * - Đổi mã PIN (<form aria-label={t('security.pinTitle')}>, <h3> cùng chữ): dùng chung ô 6 số
 *   (PinInput) qua ba bước: PIN hiện tại → PIN mới → nhập lại PIN mới (nhãn bước t('security.step*')).
 *   Nút t('lock.next') ở hai bước đầu, t('security.pinChange') ở bước cuối. Hai lần PIN mới khác nhau →
 *   t('lock.mismatch'), quay lại bước PIN mới. window.api.changePin(cũ, mới): true → về bước đầu,
 *   t('security.pinChanged') (role="status"); false → t('security.wrongOld') và quay lại bước đầu.
 * - Tự khóa: ô số phút (0–1440), nút t('security.autoLockSave').
 * - Công tắc mở khóa tạm bằng 3 tên đăng nhập.
 */
export function SecurityScreen({ status, onStatus }: SecurityScreenProps) {
  const { t } = useTranslation()
  const [step, setStep] = useState<PinStep>('old')
  const [pinValue, setPinValue] = useState('')
  const [oldPin, setOldPin] = useState('')
  const [newPin, setNewPin] = useState('')
  const [pinError, setPinError] = useState<string | null>(null)
  const [pinChanged, setPinChanged] = useState(false)
  const [pinBusy, setPinBusy] = useState(false)
  const [autoLock, setAutoLock] = useState(String(status.autoLockMinutes))
  const [autoLockError, setAutoLockError] = useState<string | null>(null)
  const [autoLockSaved, setAutoLockSaved] = useState(false)

  function resetPinFlow() {
    setStep('old')
    setPinValue('')
    setOldPin('')
    setNewPin('')
  }

  async function nextPinStep() {
    if (pinBusy || pinValue.length !== PIN_LENGTH) return
    setPinError(null)
    setPinChanged(false)
    if (step === 'old') {
      setOldPin(pinValue)
      setPinValue('')
      setStep('new')
      return
    }
    if (step === 'new') {
      setNewPin(pinValue)
      setPinValue('')
      setStep('confirm')
      return
    }
    if (pinValue !== newPin) {
      setPinError(t('lock.mismatch'))
      setPinValue('')
      setNewPin('')
      setStep('new')
      return
    }
    setPinBusy(true)
    try {
      const ok = await window.api.changePin(oldPin, newPin)
      resetPinFlow()
      if (ok) setPinChanged(true)
      else setPinError(t('security.wrongOld'))
      onStatus(await window.api.getVaultStatus())
    } catch {
      setPinError(t('form.errorGeneric'))
    } finally {
      setPinBusy(false)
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

  async function toggleUsernameUnlock(enabled: boolean) {
    try {
      onStatus(await window.api.setUsernameUnlock(enabled))
    } catch {
      // Không đổi được; giữ nguyên trạng thái hiện tại.
    }
  }

  function onPinSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void nextPinStep()
  }

  function onAutoLockSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void saveAutoLock()
  }

  const stepLabel =
    step === 'old'
      ? t('security.stepOld')
      : step === 'new'
        ? t('security.stepNew')
        : t('security.stepConfirm')

  return (
    <section className="security-screen">
      <h2>{t('security.title')}</h2>

      <form
        className="pin-change"
        aria-label={t('security.pinTitle')}
        noValidate
        onSubmit={onPinSubmit}
      >
        <h3>{t('security.pinTitle')}</h3>
        <p className="hint">{t('security.pinHint')}</p>
        <p id="security-pin-step">{stepLabel}</p>
        <PinInput
          key={step}
          id="security-pin"
          label={stepLabel}
          value={pinValue}
          onChange={setPinValue}
          disabled={pinBusy}
          invalid={Boolean(pinError)}
          describedBy={pinError ? 'security-pin-error' : 'security-pin-step'}
        />
        <button
          type="submit"
          className="primary"
          disabled={pinBusy || pinValue.length !== PIN_LENGTH}
          aria-busy={pinBusy || undefined}
        >
          {step === 'confirm' ? t('security.pinChange') : t('lock.next')}
        </button>
        {pinError && (
          <p id="security-pin-error" role="alert" className="field-error">
            {pinError}
          </p>
        )}
        {pinChanged && <p role="status">{t('security.pinChanged')}</p>}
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
