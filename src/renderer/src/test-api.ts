import { vi } from 'vitest'
import type { AppApi } from '../../shared/ipc-contract'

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
      error: null,
    }),
    setMcpEnabled: vi.fn(),
    setMcpPort: vi.fn(),
    regenerateMcpToken: vi.fn(),
    listMcpAudit: vi.fn().mockResolvedValue([]),
    onDataChanged: vi.fn(() => () => undefined),
    ...overrides,
  }
}
