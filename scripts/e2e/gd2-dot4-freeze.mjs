// GĐ 2 đợt 4: kiểm tra cách cho tab ngủ của src/main/freeze.ts (Page.setWebLifecycleState qua
// webContents.debugger) thật sự đóng băng trang trong Electron. Chạy thẳng Electron, KHÔNG qua
// Playwright: Playwright giả lập trang luôn "visible" nên Chromium không đóng băng được.
// Chạy: xvfb-run -a node_modules/electron/dist/electron [--no-sandbox] scripts/e2e/gd2-dot4-freeze.mjs
import { app, BaseWindow, WebContentsView } from 'electron'
import http from 'node:http'

const page = `<script>
  window.ticks = 0; window.freezes = 0; window.resumes = 0
  document.addEventListener('freeze', () => window.freezes++)
  document.addEventListener('resume', () => window.resumes++)
  setInterval(() => window.ticks++, 100)
</script>`
const server = http.createServer((req, res) => res.end(page))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

void app.whenReady().then(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const win = new BaseWindow({ width: 800, height: 600 })
  const view = new WebContentsView()
  win.contentView.addChildView(view)
  view.setBounds({ x: 0, y: 0, width: 400, height: 300 })
  const wc = view.webContents
  await wc.loadURL(`http://127.0.0.1:${server.address().port}/`)
  await sleep(500)
  // Như TabManager: tab nền là view ẩn; rồi freeze.ts đóng băng.
  view.setVisible(false)
  // Trang đóng băng không chạy được JS (executeJavaScript chờ mãi), nên đọc trước khi đóng băng.
  const before = await wc.executeJavaScript('window.ticks')
  wc.debugger.attach('1.3')
  wc.setAudioMuted(true)
  await wc.debugger.sendCommand('HeapProfiler.collectGarbage')
  await wc.debugger.sendCommand('Page.setWebLifecycleState', { state: 'frozen' })
  await sleep(3000)
  await wc.debugger.sendCommand('Page.setWebLifecycleState', { state: 'active' })
  wc.setAudioMuted(false)
  wc.debugger.detach()
  view.setVisible(true)
  await sleep(300)
  const [after, freezes, resumes, visibility] = await wc.executeJavaScript(
    '[window.ticks, window.freezes, window.resumes, document.visibilityState]',
  )
  const ok = after - before <= 5 && freezes === 1 && resumes === 1 && visibility === 'visible'
  console.log(JSON.stringify({ ticksWhileFrozen: after - before, freezes, resumes, visibility }))
  console.log(ok ? 'PASS frozen page runs no timers and wakes up visible' : 'FAIL')
  server.close()
  app.exit(ok ? 0 : 1)
})
