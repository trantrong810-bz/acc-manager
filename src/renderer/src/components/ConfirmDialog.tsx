import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Dialog } from './Dialog'

interface ConfirmDialogProps {
  title: string
  message: string
  onConfirm: () => Promise<void>
  onCancel: () => void
}

export function ConfirmDialog({ title, message, onConfirm, onCancel }: ConfirmDialogProps) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const confirm = async (): Promise<void> => {
    setBusy(true)
    setFailed(false)
    try {
      await onConfirm()
    } catch {
      setFailed(true)
      setBusy(false)
    }
  }

  return (
    <Dialog title={title} onClose={onCancel}>
      <p>{message}</p>
      {failed && (
        <p className="field-error" role="alert">
          {t('form.errorGeneric')}
        </p>
      )}
      <div className="form-actions">
        <button type="button" onClick={onCancel}>
          {t('common.cancel')}
        </button>
        <button type="button" className="danger" disabled={busy} onClick={() => void confirm()}>
          {t('common.delete')}
        </button>
      </div>
    </Dialog>
  )
}
