import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Account } from '../../shared/types'
import { LanguageSwitcher } from './components/LanguageSwitcher'
import { Sidebar } from './components/Sidebar'
import { useAccountData } from './hooks/useAccountData'

export default function App() {
  const { t, i18n } = useTranslation()
  const { types, accounts } = useAccountData()
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null)

  useEffect(() => {
    document.documentElement.lang = i18n.language
  }, [i18n.language])

  const selectedType = selectedAccount
    ? types.find((type) => type.id === selectedAccount.typeId)
    : undefined

  return (
    <div className="app">
      <aside className="sidebar">
        <Sidebar
          types={types}
          accounts={accounts}
          selectedAccountId={selectedAccount?.id ?? null}
          onSelectAccount={setSelectedAccount}
          onAddType={() => undefined}
          onAddAccount={() => undefined}
          onEditType={() => undefined}
          onDeleteType={() => undefined}
          onEditAccount={() => undefined}
          onDeleteAccount={() => undefined}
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
    </div>
  )
}
