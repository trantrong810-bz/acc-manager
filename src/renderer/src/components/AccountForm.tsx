import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { Account, AccountSecretsPatch, AccountType } from '../../../shared/types'
import { validateTotpSecret } from '../../../shared/validation'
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
  const [notes, setNotes] = useState(account?.notes ?? '')
  const [tagsInput, setTagsInput] = useState((account?.tags ?? []).join(', '))
  const [password, setPassword] = useState('')
  const [totpSecret, setTotpSecret] = useState('')
  const [clearPassword, setClearPassword] = useState(false)
  const [clearTotp, setClearTotp] = useState(false)
  const [selectedTypeId, setSelectedTypeId] = useState(
    account?.typeId ?? typeId ?? types[0]?.id ?? 0,
  )
  const [error, setError] = useState<{ field: FormField | null } | null>(null)
  const [saving, setSaving] = useState(false)

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault()
    if (totpSecret.trim() !== '') {
      try {
        validateTotpSecret(totpSecret)
      } catch {
        setError({ field: 'totpSecret' })
        return
      }
    }
    setSaving(true)
    setError(null)
    try {
      const tags = tagsInput
        .split(',')
        .map((tag) => tag.trim())
        .filter((tag) => tag !== '')
      const data = { label, username, notes, tags }
      let accountId: number
      if (account) {
        await window.api.updateAccount(account.id, data)
        accountId = account.id
      } else {
        const created = await window.api.createAccount({ typeId: selectedTypeId, ...data })
        accountId = created.id
      }
      const secrets: AccountSecretsPatch = {}
      if (password !== '') secrets.password = password
      else if (clearPassword) secrets.password = null
      if (totpSecret.trim() !== '') secrets.totpSecret = totpSecret
      else if (clearTotp) secrets.totpSecret = null
      if (Object.keys(secrets).length > 0) await window.api.setAccountSecrets(accountId, secrets)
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
            maxLength={100}
            autoComplete="off"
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
            spellCheck={false}
          />
        </label>
        {fieldError('username')}
        <label>
          {t('form.notes')}
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={5000} />
        </label>
        {fieldError('notes')}
        <label>
          {t('form.tags')}
          <input
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        {fieldError('tags')}
        <label>
          {t('form.password')}
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            maxLength={1000}
          />
        </label>
        {fieldError('password')}
        {account?.hasPassword && <p className="hint">{t('form.passwordSaved')}</p>}
        {account?.hasPassword && (
          <label className="inline">
            <input
              type="checkbox"
              checked={clearPassword}
              onChange={(e) => setClearPassword(e.target.checked)}
            />
            {t('form.clearPassword')}
          </label>
        )}
        <label>
          {t('form.totpSecret')}
          <input
            value={totpSecret}
            onChange={(e) => setTotpSecret(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        {fieldError('totpSecret')}
        {account?.hasTotp && <p className="hint">{t('form.totpSaved')}</p>}
        {account?.hasTotp && (
          <label className="inline">
            <input
              type="checkbox"
              checked={clearTotp}
              onChange={(e) => setClearTotp(e.target.checked)}
            />
            {t('form.clearTotp')}
          </label>
        )}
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
