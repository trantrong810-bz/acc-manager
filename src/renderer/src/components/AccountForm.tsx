import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { Account, AccountType } from '../../../shared/types'
import { Dialog } from './Dialog'
import { fieldFromError, type FormField } from './form-error'

interface AccountFormProps {
  types: AccountType[]
  /** Loại chọn sẵn khi thêm. */
  typeId?: number
  /** Có thì là sửa (không đổi được loại), không thì là thêm. */
  account?: Account
  onDone: () => void
  onCancel: () => void
}

export function AccountForm({ types, typeId, account, onDone, onCancel }: AccountFormProps) {
  const { t } = useTranslation()
  const [label, setLabel] = useState(account?.label ?? '')
  const [username, setUsername] = useState(account?.username ?? '')
  const [selectedTypeId, setSelectedTypeId] = useState(
    account?.typeId ?? typeId ?? types[0]?.id ?? 0,
  )
  const [error, setError] = useState<{ field: FormField | null } | null>(null)
  const [saving, setSaving] = useState(false)

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      if (account) await window.api.updateAccount(account.id, { label, username })
      else await window.api.createAccount({ typeId: selectedTypeId, label, username })
      onDone()
    } catch (err) {
      setError({ field: fieldFromError(err) })
    } finally {
      setSaving(false)
    }
  }

  const fieldError = (field: FormField) =>
    error?.field === field ? (
      <p className="field-error" role="alert">
        {t(`form.errors.${field}`)}
      </p>
    ) : null

  return (
    <Dialog title={account ? t('account.editTitle') : t('account.addTitle')} onClose={onCancel}>
      <form className="form" onSubmit={(e) => void submit(e)} noValidate>
        <label>
          {t('form.label')}
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            required
            maxLength={100}
          />
        </label>
        {fieldError('label')}
        <label>
          {t('form.username')}
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            maxLength={200}
            autoComplete="off"
          />
        </label>
        {fieldError('username')}
        {!account && (
          <label>
            {t('form.type')}
            <select
              value={selectedTypeId}
              onChange={(e) => setSelectedTypeId(Number(e.target.value))}
            >
              {types.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {error && error.field === null && (
          <p className="field-error" role="alert">
            {t('form.errorGeneric')}
          </p>
        )}
        <div className="form-actions">
          <button type="button" onClick={onCancel}>
            {t('common.cancel')}
          </button>
          <button type="submit" className="primary" disabled={saving}>
            {t('common.save')}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
