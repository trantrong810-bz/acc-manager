// Kho mã hóa. CHỈ CLAUDE sửa file này.
//
// Mật khẩu chính --Argon2id--> khóa bọc (KEK) --AES-256-GCM--> khóa dữ liệu (DEK, 32 byte ngẫu nhiên).
// Mọi bí mật (mật khẩu tài khoản, khóa 2FA, token MCP) mã hóa bằng DEK, kèm "associated data" ghi
// rõ bí mật thuộc về đâu, nên không chép được bản mã của tài khoản này sang tài khoản khác.
// Đổi mật khẩu chính chỉ bọc lại DEK, không phải mã hóa lại dữ liệu.
// Không lưu mật khẩu chính hay bản băm của nó: mở được DEK (thẻ GCM khớp) nghĩa là đúng mật khẩu.
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { argon2id } from 'hash-wasm'
import { LockedError } from '../shared/ipc-contract'

/** Chỗ lưu cấu hình kho (bảng settings). */
export interface VaultStore {
  get(key: string): string | null
  set(key: string, value: string): void
}

export interface KdfCost {
  /** KiB. */
  memory: number
  passes: number
  parallelism: number
}

interface KdfParams extends KdfCost {
  alg: 'argon2id'
  salt: string
}

/** Lưu trong một khóa settings duy nhất để đổi mật khẩu là một lần ghi (không hỏng nửa chừng). */
interface StoredVault extends KdfParams {
  /** DEK đã bọc bằng KEK. */
  dek: string
}

/** 64 MiB, 3 lượt: khoảng 0,2–0,5 giây trên máy văn phòng; dò mật khẩu bằng GPU rất tốn. */
export const DEFAULT_KDF: KdfCost = { memory: 64 * 1024, passes: 3, parallelism: 1 }

const KEY_VAULT = 'vault'
const AAD_DEK = 'acc-manager:vault:dek'
const PREFIX = 'v1.'
/** Từ lần sai thứ 5 liên tiếp, mỗi lần sai phải chờ 30 giây mới thử tiếp. */
export const FREE_ATTEMPTS = 5
export const RETRY_DELAY_MS = 30_000

export class VaultError extends Error {
  override name = 'VaultError'
}

/**
 * Argon2id bằng hash-wasm (WebAssembly): Electron dùng BoringSSL nên không có `crypto.argon2` của Node
 * (lỗi ERR_CRYPTO_ARGON2_NOT_SUPPORTED), và test chạy được trên Node 22.
 */
async function deriveKey(password: string, p: KdfParams): Promise<Buffer> {
  const key = await argon2id({
    password,
    salt: Buffer.from(p.salt, 'base64'),
    parallelism: p.parallelism,
    iterations: p.passes,
    memorySize: p.memory,
    hashLength: 32,
    outputType: 'binary',
  })
  return Buffer.from(key.buffer, key.byteOffset, key.byteLength)
}

/** Bản mã: "v1." + base64url(iv 12 byte | tag 16 byte | dữ liệu). */
export function seal(key: Buffer, plain: Buffer, aad: string): string {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  cipher.setAAD(Buffer.from(aad, 'utf8'))
  const body = Buffer.concat([cipher.update(plain), cipher.final()])
  return PREFIX + Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url')
}

/** Ném lỗi nếu sai khóa, sai `aad`, hoặc bản mã bị sửa. */
export function open(key: Buffer, blob: string, aad: string): Buffer {
  if (!blob.startsWith(PREFIX)) throw new VaultError('unknown ciphertext format')
  const raw = Buffer.from(blob.slice(PREFIX.length), 'base64url')
  if (raw.length < 28) throw new VaultError('ciphertext too short')
  const decipher = createDecipheriv('aes-256-gcm', key, raw.subarray(0, 12))
  decipher.setAAD(Buffer.from(aad, 'utf8'))
  decipher.setAuthTag(raw.subarray(12, 28))
  return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()])
}

export interface VaultOptions {
  kdf?: KdfCost
  now?: () => number
}

export class Vault {
  private dek: Buffer | null = null
  private failures = 0
  private blockedUntil = 0
  private busy = false
  private readonly kdf: KdfCost
  private readonly now: () => number

  constructor(
    private readonly store: VaultStore,
    options: VaultOptions = {},
  ) {
    this.kdf = options.kdf ?? DEFAULT_KDF
    this.now = options.now ?? Date.now
  }

  isSetUp(): boolean {
    return this.store.get(KEY_VAULT) !== null
  }

  isUnlocked(): boolean {
    return this.dek !== null
  }

  /** Mili giây còn phải chờ trước lần thử mật khẩu tiếp theo (0 = thử được ngay). */
  retryAfterMs(): number {
    return Math.max(0, this.blockedUntil - this.now())
  }

  /** Tạo kho lần đầu với mật khẩu chính đã kiểm tra độ dài, và mở khóa luôn. */
  async setup(password: string): Promise<void> {
    if (this.isSetUp()) throw new VaultError('vault already set up')
    const dek = randomBytes(32)
    await this.wrap(password, dek)
    this.dek = dek
  }

  /** true nếu đúng. Sai nhiều lần thì phải chờ (`retryAfterMs`); thử trong lúc chờ trả false ngay. */
  async unlock(password: string): Promise<boolean> {
    const dek = await this.check(password)
    if (!dek) return false
    this.dek?.fill(0)
    this.dek = dek
    return true
  }

  /** Xóa khóa khỏi bộ nhớ. */
  lock(): void {
    this.dek?.fill(0)
    this.dek = null
  }

  /** Bọc lại khóa dữ liệu bằng mật khẩu mới. false nếu mật khẩu cũ sai (tính như một lần sai). */
  async changePassword(oldPassword: string, newPassword: string): Promise<boolean> {
    const dek = await this.check(oldPassword)
    if (!dek) return false
    try {
      await this.wrap(newPassword, dek)
      return true
    } finally {
      dek.fill(0)
    }
  }

  /** Kiểm tra mật khẩu chính mà không đổi trạng thái khóa (cùng giới hạn số lần sai). */
  async verify(password: string): Promise<boolean> {
    const dek = await this.check(password)
    if (!dek) return false
    dek.fill(0)
    return true
  }

  /** Mở khóa dữ liệu bằng mật khẩu; tính lần sai, chặn khi đang phải chờ. Trả DEK hoặc null. */
  private async check(password: string): Promise<Buffer | null> {
    if (!this.isSetUp()) throw new VaultError('vault not set up')
    if (this.retryAfterMs() > 0 || this.busy) return null
    this.busy = true
    try {
      const dek = await this.unwrap(password)
      if (!dek) {
        this.failures += 1
        if (this.failures >= FREE_ATTEMPTS) this.blockedUntil = this.now() + RETRY_DELAY_MS
        return null
      }
      this.failures = 0
      this.blockedUntil = 0
      return dek
    } finally {
      this.busy = false
    }
  }

  encrypt(plain: string, aad: string): string {
    return seal(this.key(), Buffer.from(plain, 'utf8'), aad)
  }

  decrypt(blob: string, aad: string): string {
    return open(this.key(), blob, aad).toString('utf8')
  }

  private key(): Buffer {
    if (!this.dek) throw new LockedError()
    return this.dek
  }

  private async wrap(password: string, dek: Buffer): Promise<void> {
    const params: KdfParams = {
      alg: 'argon2id',
      salt: randomBytes(16).toString('base64'),
      ...this.kdf,
    }
    const kek = await deriveKey(password, params)
    try {
      const stored: StoredVault = { ...params, dek: seal(kek, dek, AAD_DEK) }
      this.store.set(KEY_VAULT, JSON.stringify(stored))
    } finally {
      kek.fill(0)
    }
  }

  private async unwrap(password: string): Promise<Buffer | null> {
    const stored = this.stored()
    const kek = await deriveKey(password, stored)
    try {
      return open(kek, stored.dek, AAD_DEK)
    } catch {
      return null
    } finally {
      kek.fill(0)
    }
  }

  private stored(): StoredVault {
    const raw = this.store.get(KEY_VAULT)
    let p: Partial<StoredVault> = {}
    try {
      p = raw ? (JSON.parse(raw) as Partial<StoredVault>) : {}
    } catch {
      // rơi xuống lỗi bên dưới
    }
    if (
      p.alg !== 'argon2id' ||
      typeof p.dek !== 'string' ||
      typeof p.salt !== 'string' ||
      !Number.isInteger(p.memory) ||
      !Number.isInteger(p.passes) ||
      !Number.isInteger(p.parallelism)
    ) {
      throw new VaultError('vault settings are damaged')
    }
    return p as StoredVault
  }
}
