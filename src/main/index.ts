import { app, BrowserWindow, dialog, ipcMain, session, WebContentsView } from 'electron'
import { mkdirSync, writeFileSync } from 'node:fs'
import { freemem, totalmem } from 'node:os'
import { join } from 'node:path'
import { isAppUrl } from './app-url'
import { openDatabase } from './db'
import { registerIpc } from './ipc'
import { IPC_EVENTS } from '../shared/ipc-contract'
import { buildSample, MetricsRecorder, toCsv } from './metrics'
import { cleanUserAgent, setupAccountSession } from './partitions'
import { createRepository } from './repository'
import { TabManager } from './tabs'
import { createMainWindowOptions, createTabWebPreferences } from './window-options'

const rendererUrl = process.env['ELECTRON_RENDERER_URL']
const rendererFile = join(import.meta.dirname, '../renderer/index.html')

function createWindow(): BrowserWindow {
  const win = new BrowserWindow(
    createMainWindowOptions(join(import.meta.dirname, '../preload/index.cjs')),
  )

  win.on('ready-to-show', () => {
    win.show()
  })

  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))

  win.webContents.on('will-navigate', (event, url) => {
    if (!isAppUrl(url, rendererUrl, rendererFile)) {
      event.preventDefault()
    }
  })

  if (rendererUrl) {
    void win.loadURL(rendererUrl)
  } else {
    void win.loadFile(rendererFile)
  }
  return win
}

void app.whenReady().then(() => {
  mkdirSync(app.getPath('userData'), { recursive: true })
  const db = openDatabase(join(app.getPath('userData'), 'data.db'))
  const repo = createRepository(db)
  const appName = app.getName()
  // Mặc định cho mọi trang (kể cả popup): không có "Electron/x" trong user agent.
  app.userAgentFallback = cleanUserAgent(app.userAgentFallback, appName)

  const win = createWindow()
  const tabs = new TabManager({
    host: {
      addView: (view) => win.contentView.addChildView(view as WebContentsView),
      removeView: (view) => win.contentView.removeChildView(view as WebContentsView),
      publish: (snapshot) => {
        if (!win.isDestroyed()) win.webContents.send(IPC_EVENTS.tabsChanged, snapshot)
      },
    },
    createView: (partition) => {
      setupAccountSession(session.fromPartition(partition), appName)
      return new WebContentsView({ webPreferences: createTabWebPreferences(partition) })
    },
    resolveAccount: (accountId) => {
      const account = repo.listAccounts().find((a) => a.id === accountId)
      if (!account) return null
      const type = repo.listAccountTypes().find((t) => t.id === account.typeId)
      return type ? { uid: account.uid, homeUrl: type.homeUrl } : null
    },
  })
  const recorder = new MetricsRecorder({
    collect: () => {
      const labels = new Map(repo.listAccounts().map((a) => [a.id, a.label]))
      return buildSample({
        now: new Date(),
        processes: app.getAppMetrics(),
        tabs: tabs.processes().map((t) => ({ ...t, label: labels.get(t.accountId) ?? '' })),
        freeSystemKB: Math.round(freemem() / 1024),
        totalSystemKB: Math.round(totalmem() / 1024),
      })
    },
    publish: (sample) => {
      if (!win.isDestroyed()) win.webContents.send(IPC_EVENTS.metricsSample, sample)
    },
  })
  const metrics = {
    latest: () => recorder.latest(),
    exportCsv: async (): Promise<string | null> => {
      const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')
      const result = await dialog.showSaveDialog(win, {
        defaultPath: join(app.getPath('documents'), `acc-manager-ram-${stamp}.csv`),
        filters: [{ name: 'CSV', extensions: ['csv'] }],
      })
      if (result.canceled || !result.filePath) return null
      writeFileSync(result.filePath, toCsv(recorder.history()), 'utf8')
      return result.filePath
    },
  }
  registerIpc(ipcMain, repo, (url) => isAppUrl(url, rendererUrl, rendererFile), tabs, metrics)
  win.webContents.once('did-finish-load', () => recorder.start())

  // Đóng tab khi cửa sổ còn sống (sau 'closed' thì contentView đã bị hủy).
  win.on('close', () => {
    recorder.stop()
    tabs.closeAll()
  })
  app.on('will-quit', () => db.close())
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
