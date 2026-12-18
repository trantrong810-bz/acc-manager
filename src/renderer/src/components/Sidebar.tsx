import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Account, AccountType } from '../../../shared/types'

interface SidebarProps {
  types: AccountType[]
  accounts: Account[]
  selectedAccountId: number | null
  onSelectAccount: (account: Account) => void
  onAddType: () => void
  onAddAccount: (type: AccountType) => void
  onEditType: (type: AccountType) => void
  onDeleteType: (type: AccountType) => void
  onEditAccount: (account: Account) => void
  onDeleteAccount: (account: Account) => void
}

export function Sidebar(props: SidebarProps) {
  const {
    types,
    accounts,
    selectedAccountId,
    onSelectAccount,
    onAddType,
    onAddAccount,
    onEditType,
    onDeleteType,
    onEditAccount,
    onDeleteAccount,
  } = props

  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Account[]>([])
  const [collapsedTypes, setCollapsedTypes] = useState<Set<number>>(() => new Set())
  const [openMenu, setOpenMenu] = useState<string | null>(null)

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed === '') return
    let cancelled = false
    const timeout = setTimeout(() => {
      void window.api.searchAccounts(trimmed).then((results) => {
        if (!cancelled) {
          setSearchResults(results)
        }
      })
    }, 200)
    return () => {
      cancelled = true
      clearTimeout(timeout)
    }
  }, [query])

  const searching = query.trim() !== ''

  const toggleType = (id: number): void => {
    setCollapsedTypes((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const toggleMenu = (key: string): void => {
    setOpenMenu((prev) => (prev === key ? null : key))
  }

  const renderAccountRow = (account: Account) => (
    <button type="button" className="account-row" onClick={() => onSelectAccount(account)}>
      <span className="account-label">{account.label}</span>
      {account.username !== null && <span className="account-username">{account.username}</span>}
    </button>
  )

  return (
    <div className="sidebar-content">
      <div className="sidebar-header">
        <h1>{t('app.title')}</h1>
        <button
          type="button"
          className="add-type"
          aria-label={t('sidebar.addType')}
          onClick={onAddType}
        >
          +
        </button>
      </div>

      <input
        type="search"
        className="sidebar-search"
        aria-label={t('search.placeholder')}
        placeholder={t('search.placeholder')}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          if (event.target.value.trim() === '') setSearchResults([])
        }}
      />

      {searching ? (
        <ul className="search-results">
          {searchResults.map((account) => (
            <li key={account.id}>{renderAccountRow(account)}</li>
          ))}
        </ul>
      ) : types.length === 0 ? (
        <div className="sidebar-empty-wrap">
          <p className="sidebar-empty">{t('sidebar.empty')}</p>
          <button type="button" className="add-type-empty" onClick={onAddType}>
            {t('sidebar.addType')}
          </button>
        </div>
      ) : (
        <ul className="type-list">
          {types.map((type) => {
            const isExpanded = !collapsedTypes.has(type.id)
            const typeAccounts = accounts.filter((account) => account.typeId === type.id)
            const menuKey = `type:${type.id}`
            return (
              <li key={type.id} className="tree-type">
                <div className="type-row">
                  <button
                    type="button"
                    className="toggle"
                    aria-label={isExpanded ? t('sidebar.collapse') : t('sidebar.expand')}
                    aria-expanded={isExpanded}
                    onClick={() => toggleType(type.id)}
                  >
                    {isExpanded ? '▾' : '▸'}
                  </button>
                  {type.color !== null && (
                    <span
                      className="color-dot"
                      style={{ backgroundColor: type.color }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="type-name">{type.name}</span>
                  <span className="type-count">{typeAccounts.length}</span>
                  <button
                    type="button"
                    className="add-account"
                    aria-label={t('sidebar.addAccount')}
                    onClick={() => onAddAccount(type)}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="more-actions"
                    aria-label={t('sidebar.moreActions')}
                    onClick={() => toggleMenu(menuKey)}
                  >
                    ⋯
                  </button>
                  {openMenu === menuKey && (
                    <div className="menu">
                      <button
                        type="button"
                        onClick={() => {
                          onEditType(type)
                          setOpenMenu(null)
                        }}
                      >
                        {t('common.edit')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteType(type)
                          setOpenMenu(null)
                        }}
                      >
                        {t('common.delete')}
                      </button>
                    </div>
                  )}
                </div>
                {isExpanded && (
                  <ul className="type-accounts">
                    {typeAccounts.map((account) => {
                      const accountMenuKey = `account:${account.id}`
                      const selected = account.id === selectedAccountId
                      return (
                        <li
                          key={account.id}
                          className={selected ? 'account-item selected' : 'account-item'}
                        >
                          {renderAccountRow(account)}
                          <button
                            type="button"
                            className="more-actions"
                            aria-label={t('sidebar.moreActions')}
                            onClick={() => toggleMenu(accountMenuKey)}
                          >
                            ⋯
                          </button>
                          {openMenu === accountMenuKey && (
                            <div className="menu">
                              <button
                                type="button"
                                onClick={() => {
                                  onEditAccount(account)
                                  setOpenMenu(null)
                                }}
                              >
                                {t('common.edit')}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteAccount(account)
                                  setOpenMenu(null)
                                }}
                              >
                                {t('common.delete')}
                              </button>
                            </div>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
