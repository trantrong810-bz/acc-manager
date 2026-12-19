import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Account, AccountType, VaultStatus, WhatsNew } from '../../shared/types'
import { AccountForm } from './components/AccountForm'
import { AccountTypeForm } from './components/AccountTypeForm'
import { AddressBar } from './components/AddressBar'
import { ConfirmDialog } from './components/ConfirmDialog'
import { LanguageSwitcher } from './components/LanguageSwitcher'
import { McpScreen } from './components/McpScreen'
import { MetricsPanel } from './components/MetricsPanel'
import { Sidebar } from './components/Sidebar'
import { TabArea } from './components/TabArea'
import { TabBar } from './components/TabBar'
import { CommandPalette, type PaletteCommand } from './components/CommandPalette'
import { LockIcon, SearchIcon, SettingsIcon, BackIcon } from './components/icons'
import { formatMemory } from './format'
import { UpdateDialog } from './components/UpdateDialog'
import { WhatsNewDialog } from './components/WhatsNewDialog'
import { CredentialBar } from './components/CredentialBar'
import { LockScreen } from './components/LockScreen'
import { SecurityScreen } from './components/SecurityScreen'
import { useVault } from './hooks/useVault'
import { useAccountData } from './hooks/useAccountData'
import { useMetrics } from './hooks/useMetrics'
import { useTabs } from './hooks/useTabs'
import { useUpdateState } from './hooks/useUpdateState'
import { accountDisplayName } from '../../shared/account-name'

type Modal =
  | { kind: 'type'; type?: AccountType }
  | { kind: 'account'; typeId?: number; account?: Account }
  | { kind: 'deleteType'; type: AccountType }
  | { kind: 'deleteAccount'; account: Account }

/** Chưa mở khóa thì chỉ hiện màn khóa; phần app chỉ dựng (và gọi IPC) sau khi mở khóa. */
export default function App() {
  const [vault, setVault] = useVault()
  if (vault === null) return null
  if (vault.state !== 'unlocked') {
    const apply = async (next: Promise<VaultStatus>): Promise<VaultStatus> => {
      const status = await next
      setVault(status)
      return status
    }
    return (
      <LockScreen
        status={vault}
        onSetup={(password) => apply(window.api.setupVault(password))}
        onUnlock={(password) => apply(window.api.unlockVault(password))}
        onUnlockPin={(pin) => apply(window.api.unlockWithPin(pin))}
        onUnlockUsernames={(names) => apply(window.api.unlockWithUsernames(names))}
      />
    )
  }
  return <UnlockedApp vault={vault} onVault={setVault} />
}

function UnlockedApp({
  vault,
  onVault,
}: {
  vault: VaultStatus
  onVault: (status: VaultStatus) => void
}) {
  const { t, i18n } = useTranslation()
  const { types, accounts, reload } = useAccountData()
  const snapshot = useTabs()
  const metricsSample = useMetrics()
  const [modal, setModal] = useState<Modal | null>(null)
  // Vùng chính: tab, màn đo RAM hoặc màn MCP (hai màn sau ẩn trang web).
  const [view, setView] = useState<'tabs' | 'metrics' | 'mcp' | 'security'>('tabs')
  const update = useUpdateState()
  // "Để sau" giấu hộp thoại cập nhật tới khi có bản khác hoặc tải xong.
  const [dismissedUpdate, setDismissedUpdate] = useState<string | null>(null)
  const [whatsNew, setWhatsNew] = useState<WhatsNew | null>(null)

  useEffect(() => {
    document.documentElement.lang = i18n.language
  }, [i18n.language])

  useEffect(() => {
    if (view !== 'tabs') void window.api.setTabArea(null)
  }, [view])

  useEffect(() => {
    void window.api
      .getWhatsNew()
      .then(setWhatsNew)
      .catch(() => undefined)
  }, [])

  const updateKey =
    update.status === 'idle'
      ? null
      : `${update.version}:${update.status === 'downloaded' ? 'ready' : 'offer'}`
  const showUpdate =
    update.status !== 'idle' && updateKey !== dismissedUpdate && modal === null && whatsNew === null

  const activeTab = snapshot.tabs.find((tab) => tab.id === snapshot.activeId) ?? null
  const activeAccount = activeTab
    ? (accounts.find((account) => account.id === activeTab.id) ?? null)
    : null
  const labelFor = (accountId: number): string =>
    accountDisplayName(
      accounts.find((account) => account.id === accountId) ?? {
        id: accountId,
        label: '',
        username: null,
      },
    )

  const close = (): void => setModal(null)
  const done = (): void => {
    setModal(null)
    void reload()
  }

  const [paletteOpen, setPaletteOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const settingsRef = useRef<HTMLDivElement>(null)

  // Ctrl+K: trong giao diện bắt bằng keydown, trong trang web thì main chuyển qua onShortcut.
  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (
        (event.ctrlKey || event.metaKey) &&
        !event.altKey &&
        !event.shiftKey &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault()
        setPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    const unsubscribe = window.api.onShortcut(() => setPaletteOpen(true))
    return () => {
      window.removeEventListener('keydown', onKey)
      unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!settingsOpen) return
    const onPointer = (event: PointerEvent): void => {
      if (!settingsRef.current?.contains(event.target as Node)) setSettingsOpen(false)
    }
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setSettingsOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [settingsOpen])

  const lock = (): void => {
    void window.api.lockVault().then(onVault)
  }
  const openView = (next: 'metrics' | 'mcp' | 'security'): void => {
    setSettingsOpen(false)
    setView(next)
  }

  const openIds = useMemo(() => snapshot.tabs.map((tab) => tab.id), [snapshot.tabs])
  const openIdSet = useMemo(() => new Set(openIds), [openIds])
  const colorFor = (accountId: number): string | null => {
    const account = accounts.find((a) => a.id === accountId)
    return types.find((type) => type.id === account?.typeId)?.color ?? null
  }

  const commands: PaletteCommand[] = [
    { id: 'add-type', label: t('sidebar.addType'), run: () => setModal({ kind: 'type' }) },
    { id: 'lock', label: t('lock.lockNow'), run: lock },
    { id: 'mcp', label: t('mcp.open'), run: () => setView('mcp') },
    { id: 'metrics', label: t('metrics.open'), run: () => setView('metrics') },
    { id: 'security', label: t('security.open'), run: () => setView('security') },
  ]

  const pageHidden = modal !== null || whatsNew !== null || showUpdate || paletteOpen

  return (
    <div className="app">
      <aside className="sidebar theme-sidebar">
        <Sidebar
          types={types}
          accounts={accounts}
          selectedAccountId={snapshot.activeId}
          openAccountIds={openIdSet}
          onSelectAccount={(account) => {
            setView('tabs')
            void window.api.openTab(account.id)
          }}
          onAddType={() => setModal({ kind: 'type' })}
          onAddAccount={(type) => setModal({ kind: 'account', typeId: type.id })}
          onEditType={(type) => setModal({ kind: 'type', type })}
          onDeleteType={(type) => setModal({ kind: 'deleteType', type })}
          onEditAccount={(account) => setModal({ kind: 'account', account })}
          onDeleteAccount={(account) => setModal({ kind: 'deleteAccount', account })}
        >
          <button
            type="button"
            className="btn palette-trigger"
            aria-keyshortcuts="Control+K"
            onClick={() => setPaletteOpen(true)}
          >
            <SearchIcon />
            <span className="palette-trigger-label">{t('palette.open')}</span>
            <kbd className="kbd">Ctrl K</kbd>
          </button>
          {snapshot.tabs.length > 0 && (
            <TabBar
              snapshot={snapshot}
              labelFor={labelFor}
              colorFor={colorFor}
              onActivate={(accountId) => {
                setView('tabs')
                void window.api.activateTab(accountId)
              }}
              onClose={(accountId) => {
                void window.api.closeTab(accountId)
              }}
            />
          )}
        </Sidebar>
        <div className="sidebar-footer">
          <span className="sidebar-ram">
            {metricsSample
              ? t('sidebar.ram', { value: formatMemory(metricsSample.appMemoryKB, i18n.language) })
              : ''}
          </span>
          <button
            type="button"
            className="btn btn-icon"
            aria-label={t('lock.lockNow')}
            title={t('lock.lockNow')}
            onClick={lock}
          >
            <LockIcon />
          </button>
          <div className="settings-menu" ref={settingsRef}>
            <button
              type="button"
              className="btn btn-icon"
              aria-label={t('sidebar.settings')}
              title={t('sidebar.settings')}
              aria-expanded={settingsOpen}
              onClick={() => setSettingsOpen((prev) => !prev)}
            >
              <SettingsIcon />
            </button>
            {settingsOpen && (
              <div className="menu-list settings-popover">
                <button type="button" className="menu-item" onClick={() => openView('mcp')}>
                  {t('mcp.open')}
                </button>
                <button type="button" className="menu-item" onClick={() => openView('metrics')}>
                  {t('metrics.open')}
                </button>
                <button type="button" className="menu-item" onClick={() => openView('security')}>
                  {t('security.open')}
                </button>
                <div className="menu-separator" role="separator" />
                <LanguageSwitcher />
              </div>
            )}
          </div>
        </div>
      </aside>
      <main className="main">
        {view !== 'tabs' && (
          <div className="view-header">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setView('tabs')}>
              <BackIcon />
              {t('mcp.close')}
            </button>
          </div>
        )}
        {view === 'security' ? (
          <SecurityScreen status={vault} onStatus={onVault} />
        ) : view === 'mcp' ? (
          <McpScreen
            types={types}
            accounts={accounts}
            onDataChanged={() => {
              void reload()
            }}
          />
        ) : view === 'metrics' ? (
          <MetricsPanel
            sample={metricsSample}
            onOpenTestTabs={(n) => window.api.openTestTabs(n)}
            onExport={() => window.api.exportMetricsCsv()}
          />
        ) : snapshot.tabs.length === 0 ? (
          <div className="empty-state main-empty">
            <p className="empty-state-title">{t('main.emptyTitle')}</p>
            <p>{t('main.placeholder')}</p>
            <p className="field-hint">{t('main.paletteHint')}</p>
          </div>
        ) : (
          <>
            {activeTab && (
              <div className="toolbar">
                <AddressBar
                  tab={activeTab}
                  accountLabel={labelFor(activeTab.id)}
                  accountColor={colorFor(activeTab.id)}
                  onBack={() => {
                    void window.api.goBack(activeTab.id)
                  }}
                  onForward={() => {
                    void window.api.goForward(activeTab.id)
                  }}
                  onReload={() => {
                    void window.api.reload(activeTab.id)
                  }}
                  onNavigate={(url) => {
                    void window.api.navigateTab(activeTab.id, url)
                  }}
                />
                {activeAccount && <CredentialBar account={activeAccount} />}
              </div>
            )}
            <TabArea hidden={pageHidden} />
          </>
        )}
      </main>

      {paletteOpen && (
        <CommandPalette
          types={types}
          accounts={accounts}
          openAccountIds={openIds}
          commands={commands}
          onOpenAccount={(account) => {
            setView('tabs')
            void window.api.openTab(account.id)
          }}
          onClose={() => setPaletteOpen(false)}
        />
      )}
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
          message={t('confirm.deleteAccount', { name: accountDisplayName(modal.account) })}
          onConfirm={async () => {
            await window.api.removeAccount(modal.account.id)
            done()
          }}
          onCancel={close}
        />
      )}
      {whatsNew && (
        <WhatsNewDialog
          whatsNew={whatsNew}
          onClose={() => {
            setWhatsNew(null)
            void window.api.dismissWhatsNew()
          }}
        />
      )}
      {showUpdate && (
        <UpdateDialog
          state={update}
          onDownload={() => {
            void window.api.downloadUpdate()
          }}
          onInstall={() => {
            void window.api.installUpdate()
          }}
          onDismiss={() => setDismissedUpdate(updateKey)}
        />
      )}
    </div>
  )
}
