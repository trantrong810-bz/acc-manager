import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Account, AccountType } from '../../shared/types'
import { AccountForm } from './components/AccountForm'
import { AccountTypeForm } from './components/AccountTypeForm'
import { ConfirmDialog } from './components/ConfirmDialog'
import { LanguageSwitcher } from './components/LanguageSwitcher'
import { Sidebar } from './components/Sidebar'
import { useAccountData } from './hooks/useAccountData'

type Modal =
  | { kind: 'type'; type?: AccountType }
  | { kind: 'account'; typeId?: number; account?: Account }
  | { kind: 'deleteType'; type: AccountType }
  | { kind: 'deleteAccount'; account: Account }

export default function App() {
  const { t, i18n } = useTranslation()
  const { types, accounts, reload } = useAccountData()
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [modal, setModal] = useState<Modal | null>(null)

  useEffect(() => {
    document.documentElement.lang = i18n.language
  }, [i18n.language])

  // Lấy bản mới nhất sau mỗi lần nạp lại; tài khoản đã xóa thì tự bỏ chọn.
  const selectedAccount = accounts.find((a) => a.id === selectedId) ?? null
  const selectedType = selectedAccount
    ? types.find((type) => type.id === selectedAccount.typeId)
    : undefined

  const close = (): void => setModal(null)
  const done = (): void => {
    setModal(null)
    void reload()
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <Sidebar
          types={types}
          accounts={accounts}
          selectedAccountId={selectedAccount?.id ?? null}
          onSelectAccount={(account) => setSelectedId(account.id)}
          onAddType={() => setModal({ kind: 'type' })}
          onAddAccount={(type) => setModal({ kind: 'account', typeId: type.id })}
          onEditType={(type) => setModal({ kind: 'type', type })}
          onDeleteType={(type) => setModal({ kind: 'deleteType', type })}
          onEditAccount={(account) => setModal({ kind: 'account', account })}
          onDeleteAccount={(account) => setModal({ kind: 'deleteAccount', account })}
        />
        <LanguageSwitcher />
      </aside>
      <main className="main">
        {selectedAccount ? (
          <div className="account-detail">
            <h2>{selectedAccount.label}</h2>
            {selectedType && <p>{selectedType.name}</p>}
            <p>{t('main.tabsComingSoon')}</p>
          </div>
        ) : (
          <p>{t('main.placeholder')}</p>
        )}
      </main>

      {modal?.kind === 'type' && (
        <AccountTypeForm type={modal.type} onDone={done} onCancel={close} />
      )}
      {modal?.kind === 'account' && (
        <AccountForm
          types={types}
          typeId={modal.typeId}
          account={modal.account}
          onDone={done}
          onCancel={close}
        />
      )}
      {modal?.kind === 'deleteType' && (
        <ConfirmDialog
          title={t('confirm.deleteTypeTitle')}
          message={t('confirm.deleteType', {
            name: modal.type.name,
            count: accounts.filter((a) => a.typeId === modal.type.id).length,
          })}
          onConfirm={async () => {
            await window.api.removeAccountType(modal.type.id)
            done()
          }}
          onCancel={close}
        />
      )}
      {modal?.kind === 'deleteAccount' && (
        <ConfirmDialog
          title={t('confirm.deleteAccountTitle')}
          message={t('confirm.deleteAccount', { name: modal.account.label })}
          onConfirm={async () => {
            await window.api.removeAccount(modal.account.id)
            done()
          }}
          onCancel={close}
        />
      )}
    </div>
  )
}
