// Mật khẩu chính, khóa/mở app, tự khóa, và thao tác với bí mật của tài khoản. CHỈ CLAUDE sửa file này.
import { NotFoundError, type Repository } from '../shared/ipc-contract'
import type {
  Account,
  AccountSecretsPatch,
  CopyField,
  TotpCode,
  VaultStatus,
} from '../shared/types'
import type { ClipboardGuard } from './clipboard'
import type { AccountSecrets } from './secrets'
import type { Vault, VaultStore } from './vault'

const KEY_AUTO_LOCK = 'vault.autoLockMinutes'
export const DEFAULT_AUTO_LOCK_MINUTES = 15
/** Kiểm tra máy rảnh mỗi 30 giây. */
export const IDLE_CHECK_MS = 30_000

export interface SecurityDeps {
  vault: Vault
  settings: VaultStore
  secrets: AccountSecrets
  repo: Pick<Repository, 'listAccounts'>
  clipboard: ClipboardGuard
  /** Số giây máy không có thao tác chuột/bàn phím (powerMonitor.getSystemIdleTime). */
  idleSeconds(): number
  /** Gọi mỗi lần trạng thái đổi (renderer hiện/bỏ màn khóa). */
  publish(status: VaultStatus): void
  /** Sau khi mở khóa (lần đầu hoặc sau khi khóa). */
  onUnlocked(): void | Promise<void>
  /** Sau khi khóa: ẩn trang web, xóa clipboard. */
  onLocked(): void
  now?: () => number
}

export class Security {
  private timer: ReturnType<typeof setInterval> | null = null

  constructor(private readonly deps: SecurityDeps) {}

  private get now(): number {
    return (this.deps.now ?? Date.now)()
  }

  autoLockMinutes(): number {
    const raw = this.deps.settings.get(KEY_AUTO_LOCK)
    const n = raw === null ? DEFAULT_AUTO_LOCK_MINUTES : Number(raw)
    return Number.isInteger(n) && n >= 0 ? n : DEFAULT_AUTO_LOCK_MINUTES
  }

  status(): VaultStatus {
    const { vault } = this.deps
    return {
      state: !vault.isSetUp() ? 'setup' : vault.isUnlocked() ? 'unlocked' : 'locked',
      retryAfterMs: vault.retryAfterMs(),
      autoLockMinutes: this.autoLockMinutes(),
    }
  }

  isUnlocked(): boolean {
    return this.deps.vault.isUnlocked()
  }

  /** Bắt đầu kiểm tra máy rảnh để tự khóa. */
  start(): void {
    this.stop()
    this.timer = setInterval(() => this.checkIdle(), IDLE_CHECK_MS)
    this.timer.unref?.()
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
  }

  /** Khóa nếu đang mở và máy đã rảnh quá số phút cài đặt. */
  checkIdle(): void {
    const minutes = this.autoLockMinutes()
    if (minutes === 0 || !this.isUnlocked()) return
    if (this.deps.idleSeconds() >= minutes * 60) this.lock()
  }

  async setup(password: string): Promise<VaultStatus> {
    await this.deps.vault.setup(password)
    await this.deps.onUnlocked()
    return this.changed()
  }

  async unlock(password: string): Promise<VaultStatus> {
    if (this.isUnlocked()) return this.status()
    if (await this.deps.vault.unlock(password)) {
      await this.deps.onUnlocked()
      return this.changed()
    }
    return this.status()
  }

  lock(): VaultStatus {
    if (!this.isUnlocked()) return this.status()
    this.deps.vault.lock()
    void this.deps.clipboard.clearNow().catch(() => undefined)
    this.deps.onLocked()
    return this.changed()
  }

  changePassword(oldPassword: string, newPassword: string): Promise<boolean> {
    return this.deps.vault.changePassword(oldPassword, newPassword)
  }

  setAutoLockMinutes(minutes: number): VaultStatus {
    this.deps.settings.set(KEY_AUTO_LOCK, String(minutes))
    return this.changed()
  }

  setSecrets(accountId: number, patch: AccountSecretsPatch): Account {
    this.deps.secrets.set(accountId, patch)
    return this.account(accountId)
  }

  async copy(accountId: number, field: CopyField): Promise<void> {
    let value: string | null
    if (field === 'username') value = this.account(accountId).username
    else if (field === 'password') value = this.deps.secrets.reveal(accountId, 'password')
    else value = this.deps.secrets.totpCode(accountId, this.now).code
    if (value === null || value === '')
      throw new NotFoundError(`account ${accountId} has no ${field}`)
    await this.deps.clipboard.copy(value)
  }

  totp(accountId: number): TotpCode {
    return this.deps.secrets.totpCode(accountId, this.now)
  }

  private account(accountId: number): Account {
    const account = this.deps.repo.listAccounts().find((a) => a.id === accountId)
    if (!account) throw new NotFoundError(`account ${accountId} not found`)
    return account
  }

  private changed(): VaultStatus {
    const status = this.status()
    this.deps.publish(status)
    return status
  }
}
