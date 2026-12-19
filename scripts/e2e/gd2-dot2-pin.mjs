/* global window */
// Kiểm tra trên app thật (GĐ 2 đợt 2): đặt PIN, khóa tạm (tab vẫn chạy, IPC và MCP từ chối), mở bằng
// PIN, bằng 3 tên đăng nhập, tắt đường 3 tên, mật khẩu chính mở được khóa tạm, sai 5 lần phải nhập
// mật khẩu chính, PIN không nằm trên đĩa dạng chữ thường. Thư mục dữ liệu tạm, trang thử trên 127.0.0.1.
// Chạy: npm run build && npm i --no-save playwright-core && node scripts/e2e/gd2-dot2-pin.mjs
import { _electron as electron } from 'playwright-core'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { mkdtempSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { E2E_MASTER, electronPath, passVault } from './helpers.mjs'

const repo = join(import.meta.dirname, '../..')
const dataDir = mkdtempSync(join(tmpdir(), 'accmgr-gd2-2-'))
const env = { ...process.env }
delete env.ELECTRON_RENDERER_URL
delete env.ELECTRON_RUN_AS_NODE
const results = []
const check = (name, ok, detail = '') => {
  results.push(ok)
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`)
}
const PIN = '482915'

// Trang thử đếm mỗi 100 ms: dùng để thấy tab vẫn chạy khi khóa tạm.
const site = createServer((req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.end(
    '<!doctype html><title>Trang thử</title><body><h1>Trang thử</h1>' +
      '<script>window.ticks=0;setInterval(()=>window.ticks++,100)</script></body>',
  )
})
await new Promise((r) => site.listen(0, '127.0.0.1', r))
const sitePort = site.address().port

const app = await electron.launch({
  executablePath: electronPath(repo),
  args: [repo, `--user-data-dir=${dataDir}`],
  env,
})
const page = await app.firstWindow()
await page.setViewportSize({ width: 1280, height: 860 })
await passVault(page)

// Dữ liệu: 1 loại, 3 tài khoản có tên đăng nhập.
await page.evaluate(async (port) => {
  const type = await window.api.createAccountType({
    name: 'Thu',
    homeUrl: `http://127.0.0.1:${port}/`,
    color: null,
  })
  for (const n of ['a', 'b', 'c'])
    await window.api.createAccount({ typeId: type.id, label: 'TK ' + n, username: `${n}@x.vn` })
}, sitePort)
await page.reload()
await page.waitForSelector('.sidebar-content')
await page.getByText('TK a').click()
await page.waitForTimeout(1500)
const ticks = () =>
  app.evaluate(async ({ webContents }) => {
    const wc = webContents.getAllWebContents().find((w) => w.getURL().includes('127.0.0.1'))
    return wc ? wc.executeJavaScript('window.ticks') : -1
  })
check('test tab is running', (await ticks()) > 0)

// MCP bật để thử khi khóa tạm.
const mcp = await page.evaluate(() => window.api.setMcpEnabled(true))
await page.evaluate(() => window.api.setAccountTypeMcp(1, true))
const client = new Client({ name: 'e2e-agent', version: '1.0' })
await client.connect(
  new StreamableHTTPClientTransport(new URL(mcp.url), {
    requestInit: { headers: { Authorization: `Bearer ${mcp.token}` } },
  }),
)

// Đặt PIN ở màn Bảo mật (sai mật khẩu chính thì không đặt được).
await page.getByRole('button', { name: 'Cài đặt' }).click()
await page.getByRole('button', { name: 'Bảo mật' }).click()
const pinForm = page.getByRole('form', { name: 'Khóa tạm bằng PIN' })
await pinForm.getByLabel('Mật khẩu chính (để xác nhận)').fill('sai-mat-khau')
await pinForm.getByLabel('PIN mới (6 số)').fill(PIN)
await pinForm.getByLabel('Nhập lại PIN').fill(PIN)
await pinForm.getByRole('button', { name: 'Đặt PIN' }).click()
await pinForm.getByText('Mật khẩu chính không đúng.').waitFor()
check('wrong master password cannot set a PIN', true)
await pinForm.getByLabel('Mật khẩu chính (để xác nhận)').fill(E2E_MASTER)
await pinForm.getByLabel('PIN mới (6 số)').fill(PIN)
await pinForm.getByLabel('Nhập lại PIN').fill(PIN)
await pinForm.getByRole('button', { name: 'Đặt PIN' }).click()
await pinForm.getByText('Đã lưu PIN.').waitFor()
check(
  'PIN set with the master password',
  (await page.evaluate(() => window.api.getVaultStatus())).pinSet,
)
await page.getByRole('button', { name: 'Đóng cài đặt' }).click()

const lockForm = page.locator('.lock-form')
const lock = async () => {
  await page.getByRole('button', { name: 'Khóa app' }).click()
  await lockForm.waitFor()
}
const unlockedNow = () => page.waitForSelector('.sidebar-content')

// Khóa tạm: màn PIN, IPC + MCP từ chối, tab vẫn chạy.
await lock()
check(
  'lock with a PIN shows the PIN screen',
  (await lockForm.locator('h1').innerText()) === 'App đang khóa tạm',
)
check(
  'IPC refused while PIN-locked',
  await page.evaluate(() =>
    window.api.listAccounts().then(
      () => false,
      (e) => /locked/.test(String(e)),
    ),
  ),
)
const lockedCall = await client.callTool({ name: 'list_accounts', arguments: {} })
check(
  'MCP refused while PIN-locked',
  lockedCall.isError && /locked/.test(lockedCall.content[0].text),
)
const t1 = await ticks()
await page.waitForTimeout(1000)
const t2 = await ticks()
check('tab keeps running while PIN-locked', t2 > t1, `${t1} → ${t2}`)
check(
  'tab hidden while PIN-locked',
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0].contentView.children.every(
      (v) => !v.getVisible() || v.getBounds().width === 0,
    ),
  ),
)

// Sai PIN rồi đúng PIN.
await lockForm.getByLabel('PIN 6 số').fill('000000')
await lockForm.getByRole('button', { name: 'Mở khóa' }).click()
await lockForm.getByText('Không đúng. Còn 4 lần thử.').waitFor()
check('wrong PIN counts down', true)
await lockForm.getByLabel('PIN 6 số').fill(PIN)
await lockForm.getByRole('button', { name: 'Mở khóa' }).click()
await unlockedNow()
check('right PIN unlocks', true)
const back = await client.callTool({ name: 'list_accounts', arguments: {} })
check('MCP works again after PIN unlock', !back.isError)

// 3 tên đăng nhập (khác hoa thường, có khoảng trắng).
await lock()
await lockForm.getByRole('button', { name: 'Mở bằng 3 tên đăng nhập' }).click()
await lockForm.getByLabel('Tên đăng nhập 1').fill(' A@x.vn')
await lockForm.getByLabel('Tên đăng nhập 2').fill('b@x.vn')
await lockForm.getByLabel('Tên đăng nhập 3').fill('C@X.VN ')
await lockForm.getByRole('button', { name: 'Mở khóa' }).click()
await unlockedNow()
check('3 saved usernames unlock', true)

// Tắt đường 3 tên → nút biến mất.
await page.evaluate(() => window.api.setUsernameUnlock(false))
await lock()
check(
  '3-username option hidden when turned off',
  (await lockForm.getByRole('button', { name: 'Mở bằng 3 tên đăng nhập' }).count()) === 0,
)
check(
  '3-username unlock refused when turned off',
  (await page.evaluate(() => window.api.unlockWithUsernames(['a@x.vn', 'b@x.vn', 'c@x.vn'])))
    .state === 'pin',
)

// Mật khẩu chính mở được khóa tạm.
await lockForm.getByRole('button', { name: 'Mở bằng mật khẩu chính' }).click()
await lockForm.getByLabel('Mật khẩu chính', { exact: true }).fill(E2E_MASTER)
await lockForm.getByRole('button', { name: 'Mở khóa' }).click()
await unlockedNow()
check('master password opens the PIN lock', true)

// Sai 5 lần → khóa hẳn, phải nhập mật khẩu chính; tab vẫn còn (chỉ ẩn).
await lock()
for (let i = 0; i < 5; i++) {
  await lockForm.getByLabel('PIN 6 số').fill('11111' + i)
  await lockForm.getByRole('button', { name: 'Mở khóa' }).click()
  if (i < 4) await lockForm.getByText(`Còn ${4 - i} lần thử`).waitFor()
}
await lockForm.getByText('Sai 5 lần. Hãy nhập mật khẩu chính.').waitFor()
check(
  '5 wrong tries → master password form',
  (await lockForm.locator('h1').innerText()) === 'Nhập mật khẩu chính',
)
check(
  'PIN no longer accepted after 5 wrong tries',
  (await page.evaluate((p) => window.api.unlockWithPin(p), PIN)).state === 'locked',
)
await passVault(page)
check('master password unlocks after hard lock', true)
await client.close()

await app.close()
const raw = readFileSync(join(dataDir, 'data.db')).toString('latin1')
check('PIN not stored in plain text', !raw.includes(PIN))
site.close()

const passed = results.filter(Boolean).length
console.log(`${passed}/${results.length} passed`)
process.exit(passed === results.length ? 0 : 1)
