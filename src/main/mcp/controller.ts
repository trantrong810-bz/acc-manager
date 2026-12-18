// Bật/tắt, cổng, token của MCP server; lưu trong bảng settings. CHỈ CLAUDE sửa file này.
import { randomBytes } from 'node:crypto'
import type { Server } from 'node:http'
import type { DatabaseSync } from 'node:sqlite'
import type { McpStatus } from '../../shared/types'
import { MCP_HOST, MCP_PATH } from './server'

export const DEFAULT_MCP_PORT = 47821

const KEY_ENABLED = 'mcp.enabled'
const KEY_PORT = 'mcp.port'
const KEY_TOKEN = 'mcp.token'

export function newToken(): string {
  return randomBytes(32).toString('base64url')
}

export class Settings {
  constructor(private readonly db: DatabaseSync) {}
  get(key: string): string | null {
    const row = this.db.prepare('SELECT value FROM settings WHERE key = ?').get(key)
    return row ? String(row.value) : null
  }
  set(key: string, value: string): void {
    this.db
      .prepare(
        'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
      )
      .run(key, value)
  }
}

export interface McpControllerDeps {
  settings: Settings
  /** Chạy server ở cổng cho trước; token đọc qua getToken mỗi request. */
  start(port: number, getToken: () => string): Promise<Server>
  /** Lệnh chạy cầu nối stdio (`AccManager.exe --mcp-stdio`) cho Claude Desktop. */
  bridge: { command: string; args: string[] }
}

export class McpController {
  private server: Server | null = null
  private error: string | null = null

  constructor(private readonly deps: McpControllerDeps) {}

  private get enabled(): boolean {
    return this.deps.settings.get(KEY_ENABLED) === '1'
  }
  private get port(): number {
    const n = Number(this.deps.settings.get(KEY_PORT))
    return Number.isInteger(n) && n >= 1024 && n <= 65535 ? n : DEFAULT_MCP_PORT
  }
  /** Token tạo lần đầu cần đến và giữ lại (agent không phải cấu hình lại mỗi lần mở app). */
  token(): string {
    let t = this.deps.settings.get(KEY_TOKEN)
    if (!t) {
      t = newToken()
      this.deps.settings.set(KEY_TOKEN, t)
    }
    return t
  }

  status(): McpStatus {
    return {
      enabled: this.enabled,
      running: this.server !== null,
      port: this.port,
      url: `http://${MCP_HOST}:${this.port}${MCP_PATH}`,
      token: this.token(),
      error: this.error,
      bridge: this.deps.bridge,
    }
  }

  /** Gọi khi app mở: chạy server nếu lần trước đã bật. */
  async init(): Promise<McpStatus> {
    if (this.enabled) await this.restart()
    return this.status()
  }

  async setEnabled(enabled: boolean): Promise<McpStatus> {
    this.deps.settings.set(KEY_ENABLED, enabled ? '1' : '0')
    if (enabled) await this.restart()
    else await this.stop()
    return this.status()
  }

  async setPort(port: number): Promise<McpStatus> {
    this.deps.settings.set(KEY_PORT, String(port))
    if (this.enabled) await this.restart()
    return this.status()
  }

  regenerateToken(): McpStatus {
    this.deps.settings.set(KEY_TOKEN, newToken())
    return this.status()
  }

  async stop(): Promise<void> {
    const s = this.server
    this.server = null
    this.error = null
    if (s) {
      s.closeAllConnections()
      await new Promise<void>((resolve) => s.close(() => resolve()))
    }
  }

  private async restart(): Promise<void> {
    await this.stop()
    try {
      this.server = await this.deps.start(this.port, () => this.token())
    } catch (e) {
      const code = (e as NodeJS.ErrnoException).code
      this.error = code === 'EADDRINUSE' ? `port ${this.port} is in use` : (e as Error).message
    }
  }
}
