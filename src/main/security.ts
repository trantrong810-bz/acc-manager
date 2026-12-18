// Mật khẩu chính, khóa/mở app, tự khóa, và thao tác với bí mật của tài khoản. CHỈ CLAUDE sửa file này.
import { timingSafeEqual } from 'node:crypto'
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
/** PIN mã hóa bằng khóa dữ liệu: không có mật khẩu chính thì không dò được PIN từ file. */
const KEY_PIN = 'pin.enc'
const PIN_AAD = 'pin'
const KEY_USERNAME_UNLOCK = 'pin.usernameUnlock'
/** Sai PIN / 3 tên tổng cộng 5 lần liên tiếp → khóa hẳn, đòi mật khẩu chính. */
export const PIN_ATTEMPTS = 5
export const DEFAULT_AUTO_LOCK_MINUTES = 15
/** Kiểm tra máy rảnh mỗi 30 giây. */
export const IDLE_CHECK_MS = 30_000

export interface SecurityDeps {
  vault: Vault
  settings: VaultStore & { delete(key: string): void }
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
  /** Khóa tạm bằng PIN: khóa dữ liệu vẫn trong bộ nhớ, nhưng giao diện, IPC và MCP bị chặn. */
  private pinLocked = false
  private pinFailures = 0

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
    const state = !vault.isSetUp()
      ? 'setup'
      : !vault.isUnlocked()
        ? 'locked'
        : this.pinLocked
          ? 'pin'
          : 'unlocked'
    const usernameUnlock = this.deps.settings.get(KEY_USERNAME_UNLOCK) !== '0'
    return {
      state,
      retryAfterMs: vault.retryAfterMs(),
      autoLockMinutes: this.autoLockMinutes(),
      pinSet: this.pinSet(),
      usernameUnlock,
      usernameUnlockAvailable: usernameUnlock && this.usernames().size >= 3,
      attemptsLeft: PIN_ATTEMPTS - this.pinFailures,
    }
  }

  /** Dùng được app (đã mở khóa và không đang khóa PIN). IPC và MCP dựa vào hàm này. */
  isUnlocked(): boolean {
    return this.deps.vault.isUnlocked() && !this.pinLocked
  }

  pinSet(): boolean {
    return this.deps.settings.get(KEY_PIN) !== null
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
    if (this.pinLocked) {
      // Đang khóa PIN: mật khẩu chính luôn mở được.
      if (await this.deps.vault.verify(password)) return this.leavePin()
      return this.status()
    }
    if (await this.deps.vault.unlock(password)) {
      await this.deps.onUnlocked()
      return this.changed()
    }
    return this.status()
  }

  /** Khóa: có PIN thì khóa tạm (giữ khóa dữ liệu), không thì khóa hẳn. */
  lock(): VaultStatus {
    if (!this.isUnlocked()) return this.status()
    if (this.pinSet()) {
      this.pinLocked = true
      this.pinFailures = 0
      this.afterLock()
      return this.changed()
    }
    return this.hardLock()
  }

  /** Khóa hẳn: xóa khóa dữ liệu khỏi bộ nhớ, lần mở sau phải nhập mật khẩu chính. */
  hardLock(): VaultStatus {
    if (!this.deps.vault.isUnlocked()) return this.status()
    const wasUsable = this.isUnlocked()
    this.deps.vault.lock()
    this.pinLocked = false
    this.pinFailures = 0
    if (wasUsable) this.afterLock()
    return this.changed()
  }

  async unlockWithPin(pin: string): Promise<VaultStatus> {
    if (!this.pinLocked) return this.status()
    const stored = this.deps.settings.get(KEY_PIN)
    const expected = stored === null ? null : this.deps.vault.decrypt(stored, PIN_AAD)
    if (expected !== null && sameText(pin, expected)) return this.leavePin()
    return this.failPin()
  }

  async unlockWithUsernames(names: string[]): Promise<VaultStatus> {
    if (!this.pinLocked) return this.status()
    const status = this.status()
    if (!status.usernameUnlockAvailable) return status
    const known = this.usernames()
    const given = new Set(names.map(normalizeName))
    const ok = given.size === 3 && [...given].every((n) => n !== '' && known.has(n))
    return ok ? this.leavePin() : this.failPin()
  }

  /** Đặt hoặc đổi PIN; cần mật khẩu chính. */
  async setPin(masterPassword: string, pin: string): Promise<boolean> {
    if (!(await this.deps.vault.verify(masterPassword))) return false
    this.deps.settings.set(KEY_PIN, this.deps.vault.encrypt(pin, PIN_AAD))
    this.changed()
    return true
  }

  async clearPin(masterPassword: string): Promise<boolean> {
    if (!(await this.deps.vault.verify(masterPassword))) return false
    this.deps.settings.delete(KEY_PIN)
    this.changed()
    return true
  }

  setUsernameUnlock(enabled: boolean): VaultStatus {
    this.deps.settings.set(KEY_USERNAME_UNLOCK, enabled ? '1' : '0')
    return this.changed()
  }

  private afterLock(): void {
    void this.deps.clipboard.clearNow().catch(() => undefined)
    this.deps.onLocked()
  }

  private async leavePin(): Promise<VaultStatus> {
    this.pinLocked = false
    this.pinFailures = 0
    await this.deps.onUnlocked()
    return this.changed()
  }

  private failPin(): VaultStatus {
    this.pinFailures += 1
    if (this.pinFailures >= PIN_ATTEMPTS) return this.hardLock()
    return this.changed()
  }

  /** Tên đăng nhập (chữ thường, bỏ khoảng trắng hai đầu) của các tài khoản đang có (không tính Thùng rác). */
  private usernames(): Set<string> {
    const names = new Set<string>()
    for (const a of this.deps.repo.listAccounts()) {
      const n = normalizeName(a.username ?? '')
      if (n !== '') names.add(n)
    }
    return names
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

function normalizeName(s: string): string {
  return s.trim().toLowerCase()
}

/** So sánh không lộ thời gian (độ dài khác nhau thì sai luôn; PIN luôn 6 ký tự). */
function sameText(a: string, b: string): boolean {
  const x = Buffer.from(a, 'utf8')
  const y = Buffer.from(b, 'utf8')
  return x.length === y.length && timingSafeEqual(x, y)
}
