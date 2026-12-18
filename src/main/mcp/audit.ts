// Nhật ký MCP: chỉ thêm, không sửa/xóa; che bí mật trước khi ghi. CHỈ CLAUDE sửa file này.
import type { DatabaseSync } from 'node:sqlite'
import type { McpAuditEntry } from '../../shared/types'

export const REDACTED = '[đã che]'
const SECRET_KEY = /pass|token|secret|cookie|auth|otp|2fa|totp|session|bearer|api.?key|private/i
/** Chuỗi trông như khóa/token: dài, không khoảng trắng, nhiều ký tự base64/hex. */
const SECRET_VALUE = /^(bearer\s+)?[A-Za-z0-9_\-+/=.]{32,}$/i
const MAX_STRING = 300
const MAX_ITEMS = 50
const MAX_DEPTH = 5

/** Bản sao đã che: khóa nhạy cảm, giá trị giống token, chuỗi quá dài, cấu trúc quá sâu. */
export function redact(value: unknown, depth = 0): unknown {
  if (depth > MAX_DEPTH) return '[…]'
  if (typeof value === 'string') {
    if (SECRET_VALUE.test(value.trim())) return REDACTED
    return value.length > MAX_STRING ? `${value.slice(0, MAX_STRING)}…(${value.length})` : value
  }
  if (Array.isArray(value)) {
    const items = value.slice(0, MAX_ITEMS).map((v) => redact(v, depth + 1))
    return value.length > MAX_ITEMS ? [...items, `…(${value.length})`] : items
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value)) {
      out[k] = SECRET_KEY.test(k) ? REDACTED : redact(v, depth + 1)
    }
    return out
  }
  return value
}

export interface AuditRecord {
  client: string | null
  tool: string
  args: unknown
  result: string
}

export class AuditLog {
  constructor(private readonly db: DatabaseSync) {}

  record(entry: AuditRecord, now = new Date()): void {
    const client = entry.client === null ? null : String(redact(entry.client.slice(0, 100)))
    this.db
      .prepare('INSERT INTO mcp_audit (at, client, tool, args_json, result) VALUES (?, ?, ?, ?, ?)')
      .run(
        now.toISOString(),
        client,
        entry.tool.slice(0, 64),
        JSON.stringify(redact(entry.args ?? {})),
        String(redact(entry.result)).slice(0, MAX_STRING),
      )
  }

  /** Mới nhất trước. */
  list(limit = 200): McpAuditEntry[] {
    const n = Math.max(1, Math.min(1000, Math.floor(limit)))
    return this.db
      .prepare(
        'SELECT id, at, client, tool, args_json, result FROM mcp_audit ORDER BY id DESC LIMIT ?',
      )
      .all(n)
      .map((r) => ({
        id: Number(r.id),
        at: String(r.at),
        client: r.client === null ? null : String(r.client),
        tool: String(r.tool),
        args: String(r.args_json),
        result: String(r.result),
      }))
  }
}
