import { app, BrowserWindow } from 'electron'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createMainWindowOptions } from './window-options'

const rendererUrl = process.env['ELECTRON_RENDERER_URL']
const rendererFile = join(import.meta.dirname, '../renderer/index.html')

// Chỉ cho cửa sổ chính ở lại trang của app: so khớp đúng origin (dev) hoặc đúng file (bản build).
function isAppUrl(url: string): boolean {
  try {
    const target = new URL(url)
    if (rendererUrl) return target.origin === new URL(rendererUrl).origin
    return target.protocol === 'file:' && target.pathname === pathToFileURL(rendererFile).pathname
  } catch {
    return false
  }
}

function createWindow(): void {
  const win = new BrowserWindow(
    createMainWindowOptions(join(import.meta.dirname, '../preload/index.cjs')),
  )

  win.on('ready-to-show', () => {
    win.show()
  })

  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))

  win.webContents.on('will-navigate', (event, url) => {
    if (!isAppUrl(url)) {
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
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
