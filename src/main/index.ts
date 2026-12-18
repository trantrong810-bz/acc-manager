import { app, BrowserWindow, ipcMain } from 'electron'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { isAppUrl } from './app-url'
import { openDatabase } from './db'
import { registerIpc } from './ipc'
import { createRepository } from './repository'
import { createMainWindowOptions } from './window-options'

const rendererUrl = process.env['ELECTRON_RENDERER_URL']
const rendererFile = join(import.meta.dirname, '../renderer/index.html')

function createWindow(): void {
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
}

void app.whenReady().then(() => {
  mkdirSync(app.getPath('userData'), { recursive: true })
  const db = openDatabase(join(app.getPath('userData'), 'data.db'))
  registerIpc(ipcMain, createRepository(db), (url) => isAppUrl(url, rendererUrl, rendererFile))

  app.on('will-quit', () => db.close())

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
