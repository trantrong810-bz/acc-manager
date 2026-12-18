import { vi } from 'vitest'
import type { AppApi } from '../../shared/ipc-contract'
import type { VaultStatus } from '../../shared/types'

/** VaultStatus mẫu cho test (mặc định: đã mở khóa, chưa đặt PIN). */
export function vaultStatus(patch: Partial<VaultStatus> = {}): VaultStatus {
  return {
    state: 'unlocked',
    retryAfterMs: 0,
    autoLockMinutes: 15,
    pinSet: false,
    usernameUnlock: true,
    usernameUnlockAvailable: false,
    attemptsLeft: 5,
    ...patch,
  }
}

/** `window.api` giả cho test: mọi hàm là vi.fn, mặc định trả dữ liệu rỗng. */
export function createMockApi(overrides: Partial<AppApi> = {}): AppApi {
  return {
    listAccountTypes: vi.fn().mockResolvedValue([]),
    createAccountType: vi.fn(),
    updateAccountType: vi.fn(),
    removeAccountType: vi.fn().mockResolvedValue(undefined),
    listAccounts: vi.fn().mockResolvedValue([]),
    searchAccounts: vi.fn().mockResolvedValue([]),
    createAccount: vi.fn(),
    updateAccount: vi.fn(),
    removeAccount: vi.fn().mockResolvedValue(undefined),
    listTabs: vi.fn().mockResolvedValue({ tabs: [], activeId: null }),
    openTab: vi.fn().mockResolvedValue(undefined),
    closeTab: vi.fn().mockResolvedValue(undefined),
    activateTab: vi.fn().mockResolvedValue(undefined),
    navigateTab: vi.fn().mockResolvedValue(undefined),
    goBack: vi.fn().mockResolvedValue(undefined),
    goForward: vi.fn().mockResolvedValue(undefined),
    reload: vi.fn().mockResolvedValue(undefined),
    setTabArea: vi.fn().mockResolvedValue(undefined),
    onTabsChanged: vi.fn(() => () => undefined),
    getMetrics: vi.fn().mockResolvedValue(null),
    onMetrics: vi.fn(() => () => undefined),
    exportMetricsCsv: vi.fn().mockResolvedValue(null),
    openTestTabs: vi.fn().mockResolvedValue(0),
    setAccountTypeMcp: vi.fn(),
    setAccountMcp: vi.fn(),
    getMcpStatus: vi.fn().mockResolvedValue({
      enabled: false,
      running: false,
      port: 47821,
      url: 'http://127.0.0.1:47821/mcp',
      token: 'test-token',
      bridge: { command: 'C:\\AccManager\\AccManager.exe', args: ['--mcp-stdio'] },
      error: null,
    }),
    setMcpEnabled: vi.fn(),
    setMcpPort: vi.fn(),
    regenerateMcpToken: vi.fn(),
    listMcpAudit: vi.fn().mockResolvedValue([]),
    onDataChanged: vi.fn(() => () => undefined),
    getUpdateState: vi.fn().mockResolvedValue({ status: 'idle' }),
    onUpdateState: vi.fn(() => () => undefined),
    downloadUpdate: vi.fn().mockResolvedValue(undefined),
    installUpdate: vi.fn().mockResolvedValue(undefined),
    getWhatsNew: vi.fn().mockResolvedValue(null),
    dismissWhatsNew: vi.fn().mockResolvedValue(undefined),
    getVaultStatus: vi.fn().mockResolvedValue(vaultStatus()),
    onVaultStatus: vi.fn(() => () => undefined),
    setupVault: vi.fn(),
    unlockVault: vi.fn(),
    lockVault: vi.fn().mockResolvedValue(vaultStatus({ state: 'locked' })),
    changeMasterPassword: vi.fn().mockResolvedValue(true),
    setAutoLockMinutes: vi.fn(),
    unlockWithPin: vi.fn(),
    unlockWithUsernames: vi.fn(),
    setPin: vi.fn().mockResolvedValue(true),
    clearPin: vi.fn().mockResolvedValue(true),
    setUsernameUnlock: vi.fn(),
    setAccountSecrets: vi.fn(),
    copyAccountField: vi.fn().mockResolvedValue(undefined),
    getTotpCode: vi.fn().mockResolvedValue({ code: '123456', secondsLeft: 20 }),
    ...overrides,
  }
}
