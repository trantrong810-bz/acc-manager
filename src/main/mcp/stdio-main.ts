// Chạy cầu nối stdio thay cho app (khi có cờ --mcp-stdio). CHỈ CLAUDE sửa file này.
import { app } from 'electron'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { createReadStream } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { readBridgeConfig, runBridge } from './stdio-bridge'

export function startStdioBridge(): void {
  // Đường dẫn data.db lấy trước khi đổi thư mục phiên (theo --user-data-dir nếu có).
  const dbPath = join(app.getPath('userData'), 'data.db')
  // Phần Chromium của tiến trình cầu nối dùng thư mục tạm, không đụng hồ sơ của app đang chạy.
  app.setPath('sessionData', join(tmpdir(), 'acc-manager-mcp-stdio'))
  app.disableHardwareAcceleration()
  // Trên Windows, process.stdin của tiến trình main Electron báo hết dữ liệu ngay; đọc thẳng fd 0.
  const stdin = createReadStream('', { fd: 0 })
  const stdio = new StdioServerTransport(stdin, process.stdout)
  // Transport của SDK không tự đóng khi stdin hết (Claude Desktop tắt): tự đóng để thoát.
  stdin.on('end', () => void stdio.close())
  stdin.on('error', () => void stdio.close())
  void runBridge({
    stdio,
    loadConfig: () => readBridgeConfig(dbPath),
    connect: (config) =>
      new StreamableHTTPClientTransport(new URL(config.url), {
        requestInit: { headers: { Authorization: `Bearer ${config.token}` } },
      }),
    log: (text) => {
      process.stderr.write(`${text}\n`)
    },
  }).finally(() => app.exit(0))
}

/** Lệnh để Claude Desktop chạy cầu nối: exe đang chạy, kèm thư mục app (khi chạy dev) và --user-data-dir nếu có. */
export function bridgeCommand(): { command: string; args: string[] } {
  const args: string[] = []
  if (!app.isPackaged) args.push(app.getAppPath())
  if (app.commandLine.hasSwitch('user-data-dir')) {
    args.push(`--user-data-dir=${app.getPath('userData')}`)
  }
  args.push('--mcp-stdio')
  return { command: process.execPath, args }
}
