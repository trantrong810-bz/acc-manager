// Hợp đồng IPC giữa renderer và main. CHỈ CLAUDE sửa file này.
import type {
  Account,
  AccountPatch,
  AccountType,
  AccountTypePatch,
  NewAccount,
  NewAccountType,
  MetricsSample,
  Rect,
  TabsSnapshot,
} from './types'

export const IPC = {
  accountTypesList: 'accountTypes:list',
  accountTypesCreate: 'accountTypes:create',
  accountTypesUpdate: 'accountTypes:update',
  accountTypesRemove: 'accountTypes:remove',
  accountsList: 'accounts:list',
  accountsSearch: 'accounts:search',
  accountsCreate: 'accounts:create',
  accountsUpdate: 'accounts:update',
  accountsRemove: 'accounts:remove',
  tabsList: 'tabs:list',
  tabsOpen: 'tabs:open',
  tabsClose: 'tabs:close',
  tabsActivate: 'tabs:activate',
  tabsNavigate: 'tabs:navigate',
  tabsBack: 'tabs:back',
  tabsForward: 'tabs:forward',
  tabsReload: 'tabs:reload',
  tabsSetArea: 'tabs:setArea',
  tabsOpenTest: 'tabs:openTest',
  metricsLatest: 'metrics:latest',
  metricsExportCsv: 'metrics:exportCsv',
} as const

/** Kênh main → renderer (không phải invoke). */
export const IPC_EVENTS = {
  tabsChanged: 'tabs:changed',
  metricsSample: 'metrics:sample',
} as const

/**
 * Thao tác dữ liệu, chạy đồng bộ trong main (src/main/db.ts hiện thực).
 * Mọi hàm chỉ thấy bản ghi chưa xóa mềm (deleted_at IS NULL).
 */
export interface Repository {
  listAccountTypes(): AccountType[]
  createAccountType(input: NewAccountType): AccountType
  /** Ném NotFoundError nếu không có hoặc đã xóa. */
  updateAccountType(id: number, patch: AccountTypePatch): AccountType
  /** Xóa mềm loại và mọi tài khoản của nó. Ném NotFoundError nếu không có. */
  removeAccountType(id: number): void
  /** Không truyền typeId thì trả mọi tài khoản. Sắp theo sort_order rồi id. */
  listAccounts(typeId?: number): Account[]
  /** Tìm không phân biệt hoa thường, có dấu hay không dấu, trong label và username. */
  searchAccounts(query: string): Account[]
  /** Ném NotFoundError nếu typeId không có hoặc đã xóa. */
  createAccount(input: NewAccount): Account
  updateAccount(id: number, patch: AccountPatch): Account
  removeAccount(id: number): void
}

/** API renderer gọi qua `window.api` (preload). Giống Repository nhưng bất đồng bộ. */
export type AccApi = {
  [K in keyof Repository]: (
    ...args: Parameters<Repository[K]>
  ) => Promise<ReturnType<Repository[K]>>
}

/** Điều khiển tab từ giao diện. Mọi id là accountId. */
export interface TabsApi {
  listTabs: () => Promise<TabsSnapshot>
  /** Mở tab cho tài khoản (đã mở thì chỉ chuyển sang) và đưa lên trước. */
  openTab: (accountId: number) => Promise<void>
  closeTab: (accountId: number) => Promise<void>
  activateTab: (accountId: number) => Promise<void>
  /** url không có http(s):// thì main thêm https://. Chỉ nhận http và https. */
  navigateTab: (accountId: number, url: string) => Promise<void>
  goBack: (accountId: number) => Promise<void>
  goForward: (accountId: number) => Promise<void>
  reload: (accountId: number) => Promise<void>
  /** Vùng đặt trang web; null = ẩn trang (ví dụ khi đang mở hộp thoại). */
  setTabArea: (rect: Rect | null) => Promise<void>
  /** Trả hàm hủy đăng ký. */
  onTabsChanged: (listener: (snapshot: TabsSnapshot) => void) => () => void
}

/** Đo RAM. */
export interface MetricsApi {
  /** Lần đo mới nhất (null nếu chưa đo lần nào). */
  getMetrics: () => Promise<MetricsSample | null>
  /** Mỗi 5 giây main gửi một lần đo. Trả hàm hủy đăng ký. */
  onMetrics: (listener: (sample: MetricsSample) => void) => () => void
  /** Mở hộp thoại lưu file và ghi lịch sử đo (tối đa 1 giờ gần nhất) ra CSV. Trả đường dẫn, hoặc null nếu người dùng hủy. */
  exportMetricsCsv: () => Promise<string | null>
  /** Mở tab cho tối đa n tài khoản đang có mà chưa mở (theo thứ tự ở thanh bên), n từ 1 đến 60. Trả số tab đã mở thêm. */
  openTestTabs: (n: number) => Promise<number>
}

/** Toàn bộ `window.api`. */
export type AppApi = AccApi & TabsApi & MetricsApi

export class NotFoundError extends Error {
  override name = 'NotFoundError'
}
