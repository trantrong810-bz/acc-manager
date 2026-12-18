import { describe, expect, it } from 'vitest'
import { createMainWindowOptions } from './window-options'

describe('createMainWindowOptions', () => {
  const opts = createMainWindowOptions('/app/out/preload/index.cjs')

  it('isolates the renderer from Node', () => {
    expect(opts.webPreferences?.contextIsolation).toBe(true)
    expect(opts.webPreferences?.sandbox).toBe(true)
    expect(opts.webPreferences?.nodeIntegration).toBe(false)
    expect(opts.webPreferences?.webviewTag).toBe(false)
  })

  it('uses the given preload script', () => {
    expect(opts.webPreferences?.preload).toBe('/app/out/preload/index.cjs')
  })

  it('opens at a usable default size and stays hidden until ready', () => {
    expect(opts.width).toBe(1280)
    expect(opts.height).toBe(800)
    expect(opts.minWidth).toBe(900)
    expect(opts.minHeight).toBe(600)
    expect(opts.show).toBe(false)
  })
})
