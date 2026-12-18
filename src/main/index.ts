import { app, BrowserWindow } from 'electron'
import { join } from 'node:path'
import { createMainWindowOptions } from './window-options'

const rendererUrl = process.env['ELECTRON_RENDERER_URL']

function isAppUrl(url: string): boolean {
  return rendererUrl ? url.startsWith(rendererUrl) : url.startsWith('file://')
}

function createWindow(): void {
  const win = new BrowserWindow(
    createMainWindowOptions(join(import.meta.dirname, '../preload/index.mjs')),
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
    void win.loadFile(join(import.meta.dirname, '../renderer/index.html'))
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
