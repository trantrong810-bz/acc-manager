import { describe, expect, it, vi } from 'vitest'
import {
  cleanUserAgent,
  isPermissionAllowed,
  isWebUrl,
  partitionFor,
  setupAccountSession,
} from './partitions'

const UID = '0b9f3c1e-5a7d-4c2b-9e8f-1a2b3c4d5e6f'

describe('partitionFor', () => {
  it('builds a persistent partition from the uid', () => {
    expect(partitionFor(UID)).toBe(`persist:acc-${UID}`)
  })
  it('rejects anything that is not a uuid', () => {
    expect(() => partitionFor('../x')).toThrow()
    expect(() => partitionFor('')).toThrow()
  })
})

describe('cleanUserAgent', () => {
  it('removes Electron and the app name only', () => {
    const ua =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) AccManager/0.0.0 Chrome/142.0.7444.59 Electron/45.8.1 Safari/537.36'
    expect(cleanUserAgent(ua, 'AccManager')).toBe(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.7444.59 Safari/537.36',
    )
  })
})

describe('permissions', () => {
  it('allows only harmless permissions', () => {
    expect(isPermissionAllowed('fullscreen')).toBe(true)
    expect(isPermissionAllowed('clipboard-sanitized-write')).toBe(true)
    for (const p of [
      'media',
      'geolocation',
      'notifications',
      'clipboard-read',
      'midiSysex',
      'openExternal',
      'hid',
      'serial',
      'usb',
    ]) {
      expect(isPermissionAllowed(p)).toBe(false)
    }
  })
})

describe('isWebUrl', () => {
  it('accepts http and https only', () => {
    expect(isWebUrl('https://accounts.google.com/o/oauth2')).toBe(true)
    expect(isWebUrl('http://muse.ai')).toBe(true)
    expect(isWebUrl('file:///C:/Windows')).toBe(false)
    expect(isWebUrl('javascript:alert(1)')).toBe(false)
    expect(isWebUrl('not a url')).toBe(false)
  })
})

describe('setupAccountSession', () => {
  it('installs handlers and a clean user agent once per session', () => {
    const ses = {
      setPermissionRequestHandler: vi.fn(),
      setPermissionCheckHandler: vi.fn(),
      setDevicePermissionHandler: vi.fn(),
      setUserAgent: vi.fn(),
      getUserAgent: () => 'Mozilla/5.0 Chrome/142 Electron/45.8.1 Safari/537.36',
    }
    setupAccountSession(ses as never, 'AccManager')
    setupAccountSession(ses as never, 'AccManager')
    expect(ses.setPermissionRequestHandler).toHaveBeenCalledTimes(1)
    expect(ses.setUserAgent).toHaveBeenCalledWith('Mozilla/5.0 Chrome/142 Safari/537.36')

    const request = ses.setPermissionRequestHandler.mock.calls[0]![0] as (
      wc: unknown,
      p: string,
      cb: (ok: boolean) => void,
    ) => void
    const cb = vi.fn()
    request(null, 'media', cb)
    expect(cb).toHaveBeenCalledWith(false)
  })
})
