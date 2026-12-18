// Kiểm tra dữ liệu từ renderer trước khi vào main. CHỈ CLAUDE sửa file này.
import type { AccountPatch, AccountTypePatch, NewAccount, NewAccountType, Rect } from './types'

export class ValidationError extends Error {
  override name = 'ValidationError'
  constructor(
    readonly field: string,
    message: string,
  ) {
    super(`${field}: ${message}`)
  }
}

const MAX_NAME = 100
const MAX_USERNAME = 200
const MAX_QUERY = 100
const MAX_URL = 2048

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function onlyKeys(v: Record<string, unknown>, allowed: string[], field: string): void {
  for (const k of Object.keys(v)) {
    if (!allowed.includes(k)) throw new ValidationError(field, `unknown key "${k}"`)
  }
}

export function validateId(v: unknown, field = 'id'): number {
  if (typeof v !== 'number' || !Number.isSafeInteger(v) || v <= 0) {
    throw new ValidationError(field, 'must be a positive integer')
  }
  return v
}

function text(v: unknown, field: string, max: number): string {
  if (typeof v !== 'string') throw new ValidationError(field, 'must be a string')
  const s = v.trim()
  if (s.length === 0) throw new ValidationError(field, 'must not be empty')
  if (s.length > max) throw new ValidationError(field, `must be at most ${max} characters`)
  return s
}

function optionalText(v: unknown, field: string, max: number): string | null {
  if (v === undefined || v === null) return null
  if (typeof v !== 'string') throw new ValidationError(field, 'must be a string')
  const s = v.trim()
  if (s.length === 0) return null
  if (s.length > max) throw new ValidationError(field, `must be at most ${max} characters`)
  return s
}

/** Chỉ nhận http/https, không có tên đăng nhập/mật khẩu trong URL. Trả URL đã chuẩn hóa. */
export function validateHomeUrl(v: unknown, field = 'homeUrl'): string {
  const raw = text(v, field, MAX_URL)
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    throw new ValidationError(field, 'must be a valid URL')
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new ValidationError(field, 'must use http or https')
  }
  if (url.username || url.password) throw new ValidationError(field, 'must not contain credentials')
  return url.toString()
}

function color(v: unknown, field: string): string | null {
  if (v === undefined || v === null || v === '') return null
  if (typeof v !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(v)) {
    throw new ValidationError(field, 'must look like #RRGGBB')
  }
  return v.toLowerCase()
}

export function validateNewAccountType(v: unknown): Required<NewAccountType> {
  if (!isRecord(v)) throw new ValidationError('accountType', 'must be an object')
  onlyKeys(v, ['name', 'homeUrl', 'color'], 'accountType')
  return {
    name: text(v['name'], 'name', MAX_NAME),
    homeUrl: validateHomeUrl(v['homeUrl']),
    color: color(v['color'], 'color'),
  }
}

export function validateAccountTypePatch(v: unknown): AccountTypePatch {
  if (!isRecord(v)) throw new ValidationError('patch', 'must be an object')
  onlyKeys(v, ['name', 'homeUrl', 'color'], 'patch')
  const out: AccountTypePatch = {}
  if ('name' in v) out.name = text(v['name'], 'name', MAX_NAME)
  if ('homeUrl' in v) out.homeUrl = validateHomeUrl(v['homeUrl'])
  if ('color' in v) out.color = color(v['color'], 'color')
  return out
}

export function validateNewAccount(v: unknown): Required<NewAccount> {
  if (!isRecord(v)) throw new ValidationError('account', 'must be an object')
  onlyKeys(v, ['typeId', 'label', 'username'], 'account')
  return {
    typeId: validateId(v['typeId'], 'typeId'),
    label: text(v['label'], 'label', MAX_NAME),
    username: optionalText(v['username'], 'username', MAX_USERNAME),
  }
}

export function validateAccountPatch(v: unknown): AccountPatch {
  if (!isRecord(v)) throw new ValidationError('patch', 'must be an object')
  onlyKeys(v, ['label', 'username'], 'patch')
  const out: AccountPatch = {}
  if ('label' in v) out.label = text(v['label'], 'label', MAX_NAME)
  if ('username' in v) out.username = optionalText(v['username'], 'username', MAX_USERNAME)
  return out
}

/** Chuỗi tìm kiếm: cắt khoảng trắng, tối đa 100 ký tự, cho phép rỗng. */
export function validateQuery(v: unknown): string {
  if (typeof v !== 'string') throw new ValidationError('query', 'must be a string')
  const s = v.trim()
  if (s.length > MAX_QUERY)
    throw new ValidationError('query', `must be at most ${MAX_QUERY} characters`)
  return s
}

export function validateOptionalTypeId(v: unknown): number | undefined {
  return v === undefined || v === null ? undefined : validateId(v, 'typeId')
}

/** URL người dùng gõ vào thanh địa chỉ: thiếu scheme thì thêm https://; chỉ http/https. */
export function validateNavUrl(v: unknown): string {
  if (typeof v !== 'string') throw new ValidationError('url', 'must be a string')
  const s = v.trim()
  const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(s) ? s : `https://${s}`
  return validateHomeUrl(withScheme, 'url')
}

export const MAX_TEST_TABS = 60

/** Số tab thử: số nguyên 1..60. */
export const MIN_MCP_PORT = 1024
export const MAX_MCP_PORT = 65535

export function validatePort(v: unknown): number {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < MIN_MCP_PORT || v > MAX_MCP_PORT) {
    throw new ValidationError('port', `must be an integer ${MIN_MCP_PORT}–${MAX_MCP_PORT}`)
  }
  return v
}

export function validateBoolean(v: unknown, field = 'enabled'): boolean {
  if (typeof v !== 'boolean') throw new ValidationError(field, 'must be true or false')
  return v
}

/** undefined → 200; còn lại phải là số nguyên 1–1000. */
export function validateAuditLimit(v: unknown): number {
  if (v === undefined) return 200
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 1 || v > 1000) {
    throw new ValidationError('limit', 'must be an integer 1–1000')
  }
  return v
}

export function validateTestTabCount(v: unknown): number {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 1 || v > MAX_TEST_TABS) {
    throw new ValidationError('count', `must be an integer from 1 to ${MAX_TEST_TABS}`)
  }
  return v
}

const MAX_PX = 100_000

/** Vùng hiển thị tab, hoặc null để ẩn. Làm tròn về số nguyên, không âm. */
export function validateRect(v: unknown): Rect | null {
  if (v === null) return null
  if (!isRecord(v)) throw new ValidationError('rect', 'must be an object or null')
  onlyKeys(v, ['x', 'y', 'width', 'height'], 'rect')
  const out = {} as Rect
  for (const k of ['x', 'y', 'width', 'height'] as const) {
    const n = v[k]
    if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n > MAX_PX) {
      throw new ValidationError('rect', `${k} must be a number from 0 to ${MAX_PX}`)
    }
    out[k] = Math.round(n)
  }
  return out
}
