import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Account, AccountType } from '../../../shared/types'
import { accountDisplayName } from '../../../shared/account-name'
import { ChevronDownIcon, ChevronRightIcon, MoreIcon, PlusIcon } from './icons'

interface SidebarProps {
  types: AccountType[]
  accounts: Account[]
  selectedAccountId: number | null
  /** Tài khoản đang có tab mở (chấm "đang chạy" ở cuối hàng). */
  openAccountIds?: ReadonlySet<number>
  /** Phần đặt giữa đầu thanh bên và cây tài khoản (ô tìm nhanh, tab đang mở). */
  children?: ReactNode
  onSelectAccount: (account: Account) => void
  onAddType: () => void
  onAddAccount: (type: AccountType) => void
  onEditType: (type: AccountType) => void
  onDeleteType: (type: AccountType) => void
  onEditAccount: (account: Account) => void
  onDeleteAccount: (account: Account) => void
}

/** Thanh bên tối: tên app + nút thêm loại, phần giữa (children), rồi "Tất cả tài khoản" nhóm theo loại. */
export function Sidebar(props: SidebarProps) {
  const {
    types,
    accounts,
    selectedAccountId,
    openAccountIds,
    children,
    onSelectAccount,
    onAddType,
    onAddAccount,
    onEditType,
    onDeleteType,
    onEditAccount,
    onDeleteAccount,
  } = props

  const { t } = useTranslation()
  const [collapsedTypes, setCollapsedTypes] = useState<Set<number>>(() => new Set())
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  // Bấm ra ngoài hoặc Esc thì đóng menu.
  useEffect(() => {
    if (openMenu === null) return
    const onPointer = (event: PointerEvent): void => {
      const menu = rootRef.current?.querySelector('[data-open-menu]')
      if (menu && !menu.contains(event.target as Node)) setOpenMenu(null)
    }
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setOpenMenu(null)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [openMenu])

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

  const renderMenu = (key: string, onEdit: () => void, onDelete: () => void) => (
    <div className="row-menu" data-open-menu={openMenu === key ? '' : undefined}>
      <button
        type="button"
        className="btn btn-icon btn-sm more-actions"
        aria-label={t('sidebar.moreActions')}
        title={t('sidebar.moreActions')}
        aria-expanded={openMenu === key}
        onClick={() => toggleMenu(key)}
      >
        <MoreIcon />
      </button>
      {openMenu === key && (
        <div className="menu menu-list">
          <button
            type="button"
            className="menu-item"
            onClick={() => {
              onEdit()
              setOpenMenu(null)
            }}
          >
            {t('common.edit')}
          </button>
          <button
            type="button"
            className="menu-item menu-item-danger"
            onClick={() => {
              onDelete()
              setOpenMenu(null)
            }}
          >
            {t('common.delete')}
          </button>
        </div>
      )}
    </div>
  )

  return (
    <div className="sidebar-content" ref={rootRef}>
      <div className="sidebar-header">
        <h1>{t('app.title')}</h1>
        <button
          type="button"
          className="btn btn-icon btn-sm add-type"
          aria-label={t('sidebar.addType')}
          title={t('sidebar.addType')}
          onClick={onAddType}
        >
          <PlusIcon />
        </button>
      </div>

      {children}

      <section className="account-tree" aria-labelledby="all-accounts-heading">
        <h2 className="nav-heading" id="all-accounts-heading">
          {t('sidebar.allAccounts')}
        </h2>
        {types.length === 0 ? (
          <div className="sidebar-empty-wrap">
            <p className="sidebar-empty">{t('sidebar.empty')}</p>
            <button type="button" className="btn btn-primary add-type-empty" onClick={onAddType}>
              {t('sidebar.addType')}
            </button>
          </div>
        ) : (
          <ul className="type-list">
            {types.map((type) => {
              const isExpanded = !collapsedTypes.has(type.id)
              const typeAccounts = accounts.filter((account) => account.typeId === type.id)
              return (
                <li key={type.id} className="tree-type">
                  <div className="type-row">
                    <button
                      type="button"
                      className="nav-row type-toggle"
                      title={isExpanded ? t('sidebar.collapse') : t('sidebar.expand')}
                      aria-expanded={isExpanded}
                      onClick={() => toggleType(type.id)}
                    >
                      {isExpanded ? <ChevronDownIcon /> : <ChevronRightIcon />}
                      {type.color !== null && (
                        <span
                          className="type-mark"
                          style={{ backgroundColor: type.color }}
                          aria-hidden="true"
                        />
                      )}
                      <span className="nav-row-label type-name">{type.name}</span>
                      <span className="nav-row-meta type-count">{typeAccounts.length}</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-icon btn-sm add-account"
                      aria-label={t('sidebar.addAccount')}
                      title={t('sidebar.addAccount')}
                      onClick={() => onAddAccount(type)}
                    >
                      <PlusIcon />
                    </button>
                    {renderMenu(
                      `type:${type.id}`,
                      () => onEditType(type),
                      () => onDeleteType(type),
                    )}
                  </div>
                  {isExpanded && (
                    <ul className="type-accounts">
                      {typeAccounts.map((account) => {
                        const selected = account.id === selectedAccountId
                        const running = openAccountIds?.has(account.id) ?? false
                        return (
                          <li
                            key={account.id}
                            className={selected ? 'account-item selected' : 'account-item'}
                          >
                            <button
                              type="button"
                              className="nav-row account-row"
                              aria-current={selected ? 'true' : undefined}
                              onClick={() => onSelectAccount(account)}
                            >
                              <span className="nav-row-label account-label">
                                {accountDisplayName(account)}
                              </span>
                              {running && (
                                <span
                                  className="status-dot"
                                  role="img"
                                  aria-label={t('palette.tabOpen')}
                                />
                              )}
                            </button>
                            {renderMenu(
                              `account:${account.id}`,
                              () => onEditAccount(account),
                              () => onDeleteAccount(account),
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
      </section>
    </div>
  )
}
