/* global window, document */
// Kiểm tra trên app thật (GĐ 2 đợt 1): tạo mật khẩu chính, lưu mật khẩu + 2FA, chép, khóa (IPC và MCP
// từ chối), sai 5 lần phải chờ, dữ liệu trên đĩa không có bí mật chữ thường, mở lại phải nhập mật khẩu.
// Thư mục dữ liệu tạm, trang thử trên 127.0.0.1; không đăng nhập trang thật.
// Chạy: npm run build && npm i --no-save playwright-core && node scripts/e2e/gd2-dot1-vault.mjs
import { _electron as electron } from 'playwright-core'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { mkdtempSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { E2E_MASTER, electronPath, passVault } from './helpers.mjs'

const repo = join(import.meta.dirname, '../..')
const dataDir = mkdtempSync(join(tmpdir(), 'accmgr-gd2-1-'))
const env = { ...process.env }
delete env.ELECTRON_RENDERER_URL
delete env.ELECTRON_RUN_AS_NODE
const results = []
const check = (name, ok, detail = '') => {
  results.push(ok)
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`)
}
const PASSWORD = 'Mk-E2E-bi-mat-123'
const TOTP = 'JBSWY3DPEHPK3PXP'

const site = createServer((req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.end('<!doctype html><title>Đăng nhập thử</title><body><h1>Đăng nhập thử</h1></body>')
})
await new Promise((r) => site.listen(0, '127.0.0.1', r))
const sitePort = site.address().port

async function launch() {
  const app = await electron.launch({
    executablePath: electronPath(repo),
    args: [repo, `--user-data-dir=${dataDir}`],
    env,
  })
  const page = await app.firstWindow()
  await page.setViewportSize({ width: 1280, height: 860 })
  return { app, page }
}

let { app, page } = await launch()
const lockForm = page.locator('.lock-form')
await lockForm.waitFor()
check(
  'first run asks to create a master password',
  (await lockForm.locator('h1').innerText()) === 'Tạo mật khẩu chính',
)
check(
  'data channels refused before setup',
  await page.evaluate(() =>
    window.api.listAccounts().then(
      () => false,
      (e) => /locked/.test(String(e)),
    ),
  ),
)
await passVault(page)
check('app opens after creating the master password', true)

// Loại + tài khoản có mật khẩu, 2FA, ghi chú, nhãn.
await page.getByRole('button', { name: 'Thêm loại tài khoản' }).first().click()
let d = page.getByRole('dialog')
await d.getByLabel('Tên loại').fill('Thu')
await d.getByLabel('Trang chủ').fill(`http://127.0.0.1:${sitePort}/login`)
await d.getByRole('button', { name: 'Lưu' }).click()
await d.waitFor({ state: 'detached' })
await page
  .locator('.type-row', { hasText: 'Thu' })
  .getByRole('button', { name: 'Thêm tài khoản vào loại' })
  .click()
d = page.getByRole('dialog')
await d.getByLabel('Tên hiển thị').fill('Tài khoản A')
await d.getByLabel('Tên đăng nhập (không bắt buộc)').fill('a@x.vn')
await d.getByLabel('Ghi chú').fill('ghi chú thử')
await d.getByLabel('Nhãn (cách nhau bằng dấu phẩy)').fill('vip, shop')
await d.getByLabel('Mật khẩu', { exact: true }).fill(PASSWORD)
await d.getByLabel('Khóa 2FA (base32 hoặc link otpauth://)').fill(TOTP.toLowerCase())
await d.getByRole('button', { name: 'Lưu' }).click()
await d.waitFor({ state: 'detached' })
const accounts = await page.evaluate(() => window.api.listAccounts())
const acc = accounts[0]
check(
  'account saved with flags only (no secret in the UI data)',
  acc.hasPassword &&
    acc.hasTotp &&
    acc.notes === 'ghi chú thử' &&
    acc.tags.join() === 'vip,shop' &&
    !JSON.stringify(accounts).includes(PASSWORD),
)

// Mở tab: thanh chép hiện, mã 2FA 6 số, chép mật khẩu vào clipboard (main ghi).
await page.getByText('Tài khoản A').click()
const bar = page.getByRole('group', { name: 'Thông tin đăng nhập' })
await bar.waitFor()
const code = await bar.locator('.totp-code').innerText()
check('2FA code shown under the address bar', /^\d{6}$/.test(code), code)
await bar.getByRole('button', { name: 'Chép mật khẩu' }).click()
await page.getByText('Đã chép, tự xóa sau 30 giây').waitFor()
check(
  'password copied by main',
  (await app.evaluate(({ clipboard }) => clipboard.readText())) === PASSWORD,
)
await bar.getByRole('button', { name: 'Chép mã 2FA' }).click()
const copied = await app.evaluate(({ clipboard }) => clipboard.readText())
check('2FA code copied', /^\d{6}$/.test(copied), copied)

// MCP bật để thử khi khóa.
const status = await page.evaluate(() => window.api.setMcpEnabled(true))
check('MCP runs after unlock', status.running, status.error ?? '')
await page.evaluate(() => window.api.setAccountTypeMcp(1, true))
const client = new Client({ name: 'e2e-agent', version: '1.0' })
await client.connect(
  new StreamableHTTPClientTransport(new URL(status.url), {
    requestInit: { headers: { Authorization: `Bearer ${status.token}` } },
  }),
)
const listed = await client.callTool({ name: 'list_accounts', arguments: {} })
check('agent works while unlocked', !listed.isError && !listed.content[0].text.includes('ghi chú'))

// Khóa: màn khóa, IPC và MCP từ chối, clipboard bị xóa.
await page.getByRole('button', { name: 'Khóa app' }).click()
await lockForm.waitFor()
check(
  'lock button shows the lock screen',
  (await lockForm.locator('h1').innerText()) === 'Nhập mật khẩu chính',
)
check(
  'IPC refused while locked',
  await page.evaluate(() =>
    window.api.copyAccountField(1, 'password').then(
      () => false,
      (e) => /locked/.test(String(e)),
    ),
  ),
)
const lockedCall = await client.callTool({ name: 'list_accounts', arguments: {} })
check('MCP refused while locked', lockedCall.isError && /locked/.test(lockedCall.content[0].text))
await new Promise((r) => setTimeout(r, 300))
check(
  'clipboard cleared on lock',
  (await app.evaluate(({ clipboard }) => clipboard.readText())) === '',
)
check(
  'page hidden while locked',
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0].contentView.children.every(
      (v) => !v.getVisible() || v.getBounds().width === 0,
    ),
  ),
)

// Sai 5 lần thì phải chờ 1 phút.
const pw = lockForm.getByLabel('Mật khẩu chính', { exact: true })
for (let i = 0; i < 5; i++) {
  await pw.fill('sai-mat-khau-' + i)
  await lockForm.getByRole('button', { name: 'Mở khóa' }).click()
  await page.locator('.lock-form [role="alert"]').waitFor()
  await page.waitForFunction(() => !document.querySelector('.lock-form input')?.value)
}
const waitText = await page.locator('.lock-form [role="alert"]').innerText()
check('5 wrong passwords → must wait', /Thử lại sau \d+ giây/.test(waitText), waitText)
check(
  'unlock button disabled while waiting',
  await lockForm.getByRole('button', { name: 'Mở khóa' }).isDisabled(),
)
await page.waitForFunction(() => !document.querySelector('.lock-form button')?.disabled, null, {
  timeout: 75000,
})
await passVault(page)
check('right password unlocks after the wait', true)
await client.close()

// Thoát rồi đọc data.db: không có bí mật chữ thường.
await app.close()
const dbPath = join(dataDir, 'data.db')
const db = new DatabaseSync(dbPath, { readOnly: true })
const settings = Object.fromEntries(
  db
    .prepare('SELECT key, value FROM settings')
    .all()
    .map((r) => [r.key, r.value]),
)
const row = db.prepare('SELECT password_enc, totp_enc FROM accounts').get()
db.close()
const raw = readFileSync(dbPath).toString('latin1')
check(
  'password and 2FA stored encrypted',
  String(row.password_enc).startsWith('v1.') && String(row.totp_enc).startsWith('v1.'),
)
check(
  'no plaintext password, 2FA key, master password or MCP token on disk',
  !raw.includes(PASSWORD) &&
    !raw.includes(TOTP) &&
    !raw.includes(E2E_MASTER) &&
    !raw.includes(status.token),
)
check(
  'plain MCP token for the stdio bridge removed on quit',
  !('mcp.token' in settings) && String(settings['mcp.tokenEnc']).startsWith('v1.'),
)
check(
  'vault stores Argon2id params, not the password',
  JSON.parse(settings.vault).alg === 'argon2id',
)

// Mở lại: phải nhập mật khẩu chính; bí mật vẫn còn.
;({ app, page } = await launch())
await page.locator('.lock-form').waitFor()
check(
  'restart asks for the master password',
  (await page.locator('.lock-form h1').innerText()) === 'Nhập mật khẩu chính',
)
await passVault(page)
const after = await page.evaluate(() => window.api.listAccounts())
check('secrets still there after restart', after[0].hasPassword && after[0].hasTotp)
const status2 = await page.evaluate(() => window.api.getMcpStatus())
check(
  'same MCP token after restart (agents keep working)',
  status2.token === status.token && status2.running,
)
await app.close()
site.close()

const passed = results.filter(Boolean).length
console.log(`${passed}/${results.length} passed`)
process.exit(passed === results.length ? 0 : 1)
