import { describe, expect, it, vi } from 'vitest'
import { ClipboardGuard } from './clipboard'
import { openDatabase } from './db'
import { Settings } from './mcp/controller'
import { createRepository } from './repository'
import { AccountSecrets } from './secrets'
import { DEFAULT_AUTO_LOCK_MINUTES, Security } from './security'
import { Vault } from './vault'

/** Khóa thử của RFC 6238 (base32 của "12345678901234567890"), không phải bí mật thật. */
const RFC_6238_SEED = 'GEZDGNBVGY3TQOJQ'.repeat(2)

function setup() {
  const db = openDatabase(':memory:')
  const repo = createRepository(db)
  const settings = new Settings(db)
  const vault = new Vault(settings, { kdf: { memory: 1024, passes: 1, parallelism: 1 } })
  let clip = ''
  const clipboard = new ClipboardGuard({
    writeText: (t) => {
      clip = t
      return Promise.resolve()
    },
    readText: () => Promise.resolve(clip),
  })
  const idle = { seconds: 0 }
  const deps = {
    vault,
    settings,
    secrets: new AccountSecrets(db, vault),
    repo,
    clipboard,
    idleSeconds: () => idle.seconds,
    publish: vi.fn(),
    onUnlocked: vi.fn(),
    onLocked: vi.fn(),
    now: () => 59_000,
  }
  const type = repo.createAccountType({ name: 'FB', homeUrl: 'https://facebook.com/', color: null })
  const account = repo.createAccount({ typeId: type.id, label: 'A', username: 'a@x.vn' })
  return { security: new Security(deps), deps, idle, account, clipboard: () => clip }
}

describe('Security', () => {
  it('goes setup → unlocked → locked → unlocked and tells the app each time', async () => {
    const { security, deps } = setup()
    expect(security.status()).toEqual({
      state: 'setup',
      retryAfterMs: 0,
      autoLockMinutes: DEFAULT_AUTO_LOCK_MINUTES,
    })
    expect((await security.setup('mat-khau-chinh')).state).toBe('unlocked')
    expect(deps.onUnlocked).toHaveBeenCalledTimes(1)
    expect(security.lock().state).toBe('locked')
    expect(deps.onLocked).toHaveBeenCalledTimes(1)
    expect((await security.unlock('sai-mat-khau')).state).toBe('locked')
    expect(deps.onUnlocked).toHaveBeenCalledTimes(1)
    expect((await security.unlock('mat-khau-chinh')).state).toBe('unlocked')
    expect(deps.onUnlocked).toHaveBeenCalledTimes(2)
    expect(deps.publish.mock.calls.map((c) => (c[0] as { state: string }).state)).toEqual([
      'unlocked',
      'locked',
      'unlocked',
    ])
  })

  it('locks by itself after the idle minutes, never when set to 0', async () => {
    const { security, idle } = setup()
    await security.setup('mat-khau-chinh')
    idle.seconds = DEFAULT_AUTO_LOCK_MINUTES * 60 - 1
    security.checkIdle()
    expect(security.isUnlocked()).toBe(true)
    idle.seconds += 1
    security.checkIdle()
    expect(security.isUnlocked()).toBe(false)

    await security.unlock('mat-khau-chinh')
    expect(security.setAutoLockMinutes(0).autoLockMinutes).toBe(0)
    idle.seconds = 10 ** 6
    security.checkIdle()
    expect(security.isUnlocked()).toBe(true)
  })

  it('copies username, password and the current 2FA code, and clears on lock', async () => {
    const { security, account, clipboard } = setup()
    await security.setup('mat-khau-chinh')
    await expect(security.copy(account.id, 'password')).rejects.toThrow(/no password/)
    const updated = security.setSecrets(account.id, {
      password: 'p@ss',
      totpSecret: RFC_6238_SEED,
    })
    expect(updated).toMatchObject({ hasPassword: true, hasTotp: true })
    await security.copy(account.id, 'username')
    expect(clipboard()).toBe('a@x.vn')
    await security.copy(account.id, 'totp')
    expect(clipboard()).toBe('287082')
    expect(security.totp(account.id)).toEqual({ code: '287082', secondsLeft: 1 })
    await security.copy(account.id, 'password')
    expect(clipboard()).toBe('p@ss')
    security.lock()
    await vi.waitFor(() => expect(clipboard()).toBe(''))
  })
})
