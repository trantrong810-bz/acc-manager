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
    ...overrides,
  }
}
