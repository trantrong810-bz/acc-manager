import { describe, expect, it, vi } from 'vitest'
import type { UpdateState } from '../shared/types'
import { join } from 'node:path'
import {
  isMsiInstall,
  msiDownloadUrl,
  UpdateController,
  WHATS_NEW_KEY,
  WhatsNewStore,
} from './updates'

function setup(over: { check?: () => Promise<unknown>; download?: () => Promise<unknown> } = {}) {
  const published: UpdateState[] = []
  const quitAndInstall = vi.fn()
  const log = vi.fn()
  const c = new UpdateController({
    check: over.check ?? vi.fn().mockResolvedValue(null),
    download: over.download ?? vi.fn().mockResolvedValue([]),
    quitAndInstall,
    publish: (s) => published.push(s),
    log,
  })
  return { c, published, quitAndInstall, log }
}

describe('MSI installs', () => {
  it('only offers to open the .msi of the new version, never downloads or installs itself', async () => {
    const download = vi.fn()
    const quitAndInstall = vi.fn()
    const openManualDownload = vi.fn()
    const c = new UpdateController({
      check: vi.fn().mockResolvedValue(null),
      download,
      quitAndInstall,
      publish: () => undefined,
      log: vi.fn(),
      openManualDownload,
    })
    c.onAvailable({ version: '0.9.0', releaseNotes: '<ul><li>Mới</li></ul>' })
    expect(c.state()).toEqual({
      status: 'available',
      version: '0.9.0',
      notes: ['Mới'],
      manual: true,
    })
    await c.download()
    expect(openManualDownload).toHaveBeenCalledWith('0.9.0')
    expect(download).not.toHaveBeenCalled()
    expect(c.state().status).toBe('available')
    c.install()
    expect(quitAndInstall).not.toHaveBeenCalled()
  })

  it('builds the GitHub link of the x64 .msi and refuses odd versions', () => {
    expect(msiDownloadUrl('0.8.0')).toBe(
      'https://github.com/trantrong810-bz/tabby/releases/download/v0.8.0/Tabby-0.8.0-x64.msi',
    )
    expect(() => msiDownloadUrl('0.8.0/../../x')).toThrow()
  })

  it('tells an MSI install from the .exe (NSIS) install by its uninstaller', () => {
    const dir = join('C:', 'Apps', 'Tabby')
    const nsis = new Set([join(dir, 'Uninstall Tabby.exe')])
    expect(isMsiInstall(dir, 'Tabby', (p) => nsis.has(p))).toBe(false)
    expect(isMsiInstall(dir, 'Tabby', () => false)).toBe(true)
  })
})

describe('UpdateController', () => {
  it('starts idle and never downloads on its own', async () => {
    const download = vi.fn().mockResolvedValue([])
    const { c } = setup({ download })
    expect(c.state()).toEqual({ status: 'idle' })
    c.onAvailable({ version: '0.3.0', releaseNotes: '<ul><li>Mới</li></ul>' })
    expect(c.state()).toEqual({ status: 'available', version: '0.3.0', notes: ['Mới'] })
    await c.check()
    expect(download).not.toHaveBeenCalled()
  })

  it('downloads on request, reports progress, installs only when downloaded', async () => {
    const { c, published, quitAndInstall } = setup()
    c.install()
    expect(quitAndInstall).not.toHaveBeenCalled()
    await c.download()
    expect(published).toEqual([])
    c.onAvailable({ version: '0.3.0' })
    await c.download()
    expect(c.state()).toMatchObject({ status: 'downloading', percent: 0 })
    c.onProgress(42.4)
    c.onProgress(42.2)
    c.onProgress(250)
    expect(published.map((s) => (s.status === 'downloading' ? s.percent : s.status))).toEqual([
      'available',
      0,
      42,
      100,
    ])
    c.onAvailable({ version: '0.4.0' })
    expect(c.state().status).toBe('downloading')
    c.onDownloaded({ version: '0.3.0' })
    c.install()
    expect(quitAndInstall).toHaveBeenCalledOnce()
  })

  it('logs background check errors without bothering the user', async () => {
    const { c, published, log } = setup({ check: vi.fn().mockRejectedValue(new Error('offline')) })
    await c.check()
    c.onError(new Error('feed 404'))
    expect(published).toEqual([])
    expect(log).toHaveBeenCalledTimes(2)
  })

  it('shows download errors and allows a retry', async () => {
    const download = vi.fn().mockRejectedValueOnce(new Error('net')).mockResolvedValue([])
    const { c } = setup({ download })
    c.onAvailable({ version: '0.3.0', releaseNotes: '- a' })
    await c.download()
    expect(c.state()).toEqual({ status: 'error', version: '0.3.0', notes: ['a'], message: 'net' })
    await c.download()
    expect(c.state().status).toBe('downloading')
  })
})

function memorySettings(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  return {
    get: (k: string) => data.get(k) ?? null,
    set: (k: string, v: string) => void data.set(k, v),
    data,
  }
}
const NOTES =
  '# Ghi chú phát hành\n\n## 0.3.0 — 2026-12-19\n\n- Mới a\n- Mới b\n\n## 0.2.0 — 2026-12-18\n\n- Cũ\n'

describe('WhatsNewStore', () => {
  it('records a fresh install without showing anything', () => {
    const settings = memorySettings()
    const s = new WhatsNewStore({
      current: '0.3.0',
      freshInstall: true,
      readNotes: () => NOTES,
      settings,
    })
    expect(s.pending()).toBeNull()
    expect(settings.data.get(WHATS_NEW_KEY)).toBe('0.3.0')
  })

  it('merges notes of every version since the last one shown', () => {
    const settings = memorySettings({ [WHATS_NEW_KEY]: '0.1.0' })
    const s = new WhatsNewStore({
      current: '0.3.0',
      freshInstall: false,
      readNotes: () => NOTES,
      settings,
    })
    expect(s.pending()).toEqual({ version: '0.3.0', notes: ['Mới a', 'Mới b', 'Cũ'] })
  })

  it('shows the current entry once after an update', () => {
    const settings = memorySettings({ [WHATS_NEW_KEY]: '0.2.0' })
    const s = new WhatsNewStore({
      current: '0.3.0',
      freshInstall: false,
      readNotes: () => NOTES,
      settings,
    })
    expect(s.pending()).toEqual({ version: '0.3.0', notes: ['Mới a', 'Mới b'] })
    expect(s.pending()).not.toBeNull()
    s.dismiss()
    expect(s.pending()).toBeNull()
  })

  it('shows after upgrading from a version without this feature', () => {
    const s = new WhatsNewStore({
      current: '0.3.0',
      freshInstall: false,
      readNotes: () => NOTES,
      settings: memorySettings(),
    })
    expect(s.pending()?.version).toBe('0.3.0')
  })

  it('skips silently when the notes file or entry is missing', () => {
    for (const readNotes of [
      () => null,
      () => '# Ghi chú phát hành\n',
      () => {
        throw new Error('io')
      },
    ]) {
      const settings = memorySettings({ [WHATS_NEW_KEY]: '0.2.0' })
      const s = new WhatsNewStore({ current: '0.3.0', freshInstall: false, readNotes, settings })
      expect(s.pending()).toBeNull()
      expect(settings.data.get(WHATS_NEW_KEY)).toBe('0.3.0')
    }
  })
})
