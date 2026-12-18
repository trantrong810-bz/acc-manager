import { useEffect, useState } from 'react'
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

  return (
    <div className="app">
      <aside className="sidebar">
        <Sidebar
          types={types}
          accounts={accounts}
          selectedAccountId={snapshot.activeId}
          onSelectAccount={(account) => {
            void window.api.openTab(account.id)
          }}
          onAddType={() => setModal({ kind: 'type' })}
          onAddAccount={(type) => setModal({ kind: 'account', typeId: type.id })}
          onEditType={(type) => setModal({ kind: 'type', type })}
          onDeleteType={(type) => setModal({ kind: 'deleteType', type })}
          onEditAccount={(account) => setModal({ kind: 'account', account })}
          onDeleteAccount={(account) => setModal({ kind: 'deleteAccount', account })}
        />
        <button
          type="button"
          className="metrics-toggle"
          onClick={() => setView((prev) => (prev === 'mcp' ? 'tabs' : 'mcp'))}
        >
          {view === 'mcp' ? t('mcp.close') : t('mcp.open')}
        </button>
        <button
          type="button"
          className="metrics-toggle"
          onClick={() => setView((prev) => (prev === 'metrics' ? 'tabs' : 'metrics'))}
        >
          {view === 'metrics' ? t('metrics.close') : t('metrics.open')}
        </button>
        <button
          type="button"
          className="metrics-toggle"
          onClick={() => setView((prev) => (prev === 'security' ? 'tabs' : 'security'))}
        >
          {view === 'security' ? t('security.close') : t('security.open')}
        </button>
        <button
          type="button"
          className="metrics-toggle"
          onClick={() => {
            void window.api.lockVault().then(onVault)
          }}
        >
          {t('lock.lockNow')}
        </button>
        <LanguageSwitcher />
      </aside>
      <main className="main">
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
          <p>{t('main.placeholder')}</p>
        ) : (
          <>
            <TabBar
              snapshot={snapshot}
              labelFor={labelFor}
              onActivate={(accountId) => {
                void window.api.activateTab(accountId)
              }}
              onClose={(accountId) => {
                void window.api.closeTab(accountId)
              }}
            />
            {activeTab && (
              <AddressBar
                tab={activeTab}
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
            )}
            {activeAccount && <CredentialBar account={activeAccount} />}
            <TabArea hidden={modal !== null || whatsNew !== null || showUpdate} />
          </>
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
