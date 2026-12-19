// Kiểu dữ liệu dùng chung giữa main, preload và renderer. CHỈ CLAUDE sửa file này.

export interface AccountType {
  id: number
  name: string
  homeUrl: string
  color: string | null
  sortOrder: number
  mcpEnabled: boolean
  updatedAt: string
}

export interface Account {
  id: number
  typeId: number
  /** Mã ngẫu nhiên, dùng làm tên partition `persist:acc-<uid>` và khi đồng bộ. Không bao giờ đổi. */
  uid: string
  /** Tên hiển thị, '' nếu không đặt. Hiện bằng `accountDisplayName`. */
  label: string
  username: string | null
  /** Ghi chú, chữ thường (không mã hóa, để tìm kiếm được). */
  notes: string
  /** Nhãn, đã cắt khoảng trắng, không trùng. */
  tags: string[]
  /** Đã lưu mật khẩu (mật khẩu không bao giờ gửi sang giao diện). */
  hasPassword: boolean
  /** Đã lưu khóa 2FA (TOTP). */
  hasTotp: boolean
  sortOrder: number
  mcpEnabled: boolean
  updatedAt: string
}

export interface NewAccountType {
  name: string
  homeUrl: string
  color?: string | null
}

export type AccountTypePatch = Partial<NewAccountType>

export interface NewAccount {
  typeId: number
  /** Tên hiển thị, không bắt buộc ('' = không có). */
  label?: string
  username?: string | null
  notes?: string
  tags?: string[]
}

export type AccountPatch = Partial<Omit<NewAccount, 'typeId'>>

/** Một tab = một tài khoản đang mở. `id` chính là `accountId` (mỗi tài khoản tối đa một tab). */
export interface TabState {
  id: number
  url: string
  title: string
  loading: boolean
  canGoBack: boolean
  canGoForward: boolean
}

export interface TabsSnapshot {
  /** Theo thứ tự mở. */
  tabs: TabState[]
  activeId: number | null
}

/** Vùng hiển thị trang web trong cửa sổ, đơn vị px CSS (= DIP khi không zoom). */
export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

/** RAM của một tab (tiến trình trang web của tài khoản), KB. */
export interface TabMemory {
  accountId: number
  label: string
  /** null nếu trang chưa có tiến trình (đang tạo). */
  pid: number | null
  memoryKB: number
}

/** Một lần đo (mỗi 5 giây). Đơn vị KB. */
export interface MetricsSample {
  /** ISO 8601. */
  time: string
  tabCount: number
  tabs: TabMemory[]
  /** Tổng RAM mọi tiến trình của app (gồm giao diện, GPU, các tab). */
  appMemoryKB: number
  freeSystemKB: number
  totalSystemKB: number
}

/** Trạng thái MCP server cho màn Cài đặt. */
export interface McpStatus {
  enabled: boolean
  /** Server đang nghe (enabled mà không chạy được thì xem `error`). */
  running: boolean
  port: number
  /** http://127.0.0.1:<port>/mcp */
  url: string
  /** Mã truy cập; agent gửi trong header `Authorization: Bearer <token>`. */
  token: string
  error: string | null
  /** Lệnh cầu nối stdio cho Claude Desktop (không chứa token: cầu nối tự đọc trên máy). */
  bridge: { command: string; args: string[] }
}

/** Một dòng nhật ký MCP (tham số đã che bí mật). */
export interface McpAuditEntry {
  id: number
  /** ISO 8601. */
  at: string
  client: string | null
  tool: string
  /** JSON tham số đã che. */
  args: string
  /** 'ok' | 'denied' | 'error: …' */
  result: string
}

/**
 * Trạng thái cập nhật app (chỉ bản cài; khi chạy dev luôn `idle`).
 * `notes` là chữ thường (đã bỏ HTML), giao diện hiện như văn bản.
 */
export type UpdateState =
  | { status: 'idle' }
  /** `manual`: bản cài MSI, không tự cập nhật được; nút "Cập nhật" mở trang tải file .msi. */
  | { status: 'available'; version: string; notes: string[]; manual?: boolean }
  | { status: 'downloading'; version: string; notes: string[]; percent: number }
  | { status: 'downloaded'; version: string }
  | { status: 'error'; version: string; notes: string[]; message: string }

/** Mục "Có gì mới" của version đang chạy, lấy từ RELEASE_NOTES.md đi kèm app. */
export interface WhatsNew {
  version: string
  notes: string[]
}

/**
 * Đổi bí mật của tài khoản (main mã hóa trước khi ghi). Không có khóa = giữ nguyên,
 * `null` hoặc chuỗi rỗng = xóa. `totpSecret` nhận khóa base32 hoặc link `otpauth://`.
 */
export interface AccountSecretsPatch {
  password?: string | null
  totpSecret?: string | null
}

/** Trường được sao chép; main tự ghi clipboard và xóa sau 30 giây. */
export type CopyField = 'username' | 'password' | 'totp'

/** Mã 2FA hiện tại. */
export interface TotpCode {
  code: string
  /** Số giây mã còn dùng được (1–30). */
  secondsLeft: number
}

/**
 * Trạng thái khóa app.
 * - `setup`: chưa có mật khẩu chính (lần đầu mở app).
 * - `locked`: phải nhập mật khẩu chính. `retryAfterMs` > 0 khi sai nhiều lần, phải chờ.
 * - `pin`: khóa tạm (khóa vẫn trong bộ nhớ): mở bằng PIN, 3 tên đăng nhập hoặc mật khẩu chính.
 *   Sai 5 lần liên tiếp → `locked`.
 * - `unlocked`: đang dùng.
 */
export interface VaultStatus {
  state: 'setup' | 'locked' | 'pin' | 'unlocked'
  retryAfterMs: number
  /** Tự khóa sau N phút máy không được dùng; 0 = tắt. */
  autoLockMinutes: number
  /** Đã đặt PIN (khóa app sẽ là khóa tạm bằng PIN). */
  pinSet: boolean
  /** Công tắc "mở bằng 3 tên đăng nhập" (mặc định bật). */
  usernameUnlock: boolean
  /** Khi `pin`: mở bằng 3 tên được không (công tắc bật và có ít nhất 3 tên đăng nhập khác nhau). */
  usernameUnlockAvailable: boolean
  /** Khi `pin`: còn bao nhiêu lần thử trước khi phải nhập mật khẩu chính. */
  attemptsLeft: number
}

/** Tài khoản trong Thùng rác. */
export interface TrashAccount extends Account {
  deletedAt: string
  typeName: string
  /** Loại của tài khoản cũng đang trong Thùng rác (khôi phục tài khoản sẽ khôi phục cả loại). */
  typeDeleted: boolean
}

/** Loại tài khoản trong Thùng rác. */
export interface TrashType extends AccountType {
  deletedAt: string
  /** Số tài khoản của loại (đều đang trong Thùng rác). */
  accountCount: number
}

export interface Trash {
  types: TrashType[]
  accounts: TrashAccount[]
}
