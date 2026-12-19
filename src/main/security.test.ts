import { describe, expect, it, vi } from 'vitest'
import { ClipboardGuard } from './clipboard'
import { openDatabase } from './db'
import { Settings } from './mcp/controller'
import { createRepository } from './repository'
import { AccountSecrets } from './secrets'
import { DEFAULT_AUTO_LOCK_MINUTES, PIN_ATTEMPTS, Security } from './security'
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
  return {
    security: new Security(deps),
    deps,
    idle,
    account,
    repo,
    type,
    settings,
    vault,
    clipboard: () => clip,
  }
}

describe('Security', () => {
  it('goes setup → unlocked → locked → unlocked and tells the app each time', async () => {
    const { security, deps } = setup()
    expect(security.status()).toEqual({
      state: 'setup',
      retryAfterMs: 0,
      autoLockMinutes: DEFAULT_AUTO_LOCK_MINUTES,
      pinSet: false,
      usernameUnlock: true,
      usernameUnlockAvailable: false,
      attemptsLeft: PIN_ATTEMPTS,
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

  describe('PIN lock', () => {
    async function withPin() {
      const ctx = setup()
      ctx.repo.createAccount({ typeId: ctx.type.id, label: 'B', username: 'B@X.vn' })
      ctx.repo.createAccount({ typeId: ctx.type.id, label: 'C', username: 'c@x.vn' })
      await ctx.security.setup('mat-khau-chinh')
      expect(await ctx.security.setPin('mat-khau-chinh', '123456')).toBe(true)
      return ctx
    }

    it('needs the master password to set or clear the PIN and never stores it in plain text', async () => {
      const { security, settings } = setup()
      await security.setup('mat-khau-chinh')
      expect(await security.setPin('sai-mat-khau', '123456')).toBe(false)
      expect(security.status().pinSet).toBe(false)
      expect(await security.setPin('mat-khau-chinh', '123456')).toBe(true)
      expect(security.status().pinSet).toBe(true)
      const stored = settings.get('pin.enc')
      expect(stored).not.toBeNull()
      expect(stored).not.toContain('123456')
      expect(await security.clearPin('sai-mat-khau')).toBe(false)
      expect(await security.clearPin('mat-khau-chinh')).toBe(true)
      expect(security.status().pinSet).toBe(false)
    })

    it('with a PIN, lock keeps the data key but blocks the app; the PIN opens it', async () => {
      const { security, deps, vault } = await withPin()
      expect(security.lock().state).toBe('pin')
      expect(security.isUnlocked()).toBe(false)
      expect(vault.isUnlocked()).toBe(true)
      expect(deps.onLocked).toHaveBeenCalledTimes(1)
      const left = await security.unlockWithPin('000000')
      expect(left.state).toBe('pin')
      expect(left.attemptsLeft).toBe(PIN_ATTEMPTS - 1)
      expect((await security.unlockWithPin('123456')).state).toBe('unlocked')
      expect(security.isUnlocked()).toBe(true)
      expect(deps.onUnlocked).toHaveBeenCalledTimes(2)
      // Mở được thì đếm lại từ đầu.
      security.lock()
      expect(security.status().attemptsLeft).toBe(PIN_ATTEMPTS)
    })

    it('opens with 3 different saved usernames (any case), not with 2 or unknown ones', async () => {
      const { security } = await withPin()
      security.lock()
      expect(security.status().usernameUnlockAvailable).toBe(true)
      expect((await security.unlockWithUsernames(['a@x.vn', 'a@x.vn', 'b@x.vn'])).state).toBe('pin')
      expect((await security.unlockWithUsernames(['a@x.vn', 'b@x.vn', 'khong@co.vn'])).state).toBe(
        'pin',
      )
      expect((await security.unlockWithUsernames([' A@x.vn ', 'b@x.vn', 'C@X.VN'])).state).toBe(
        'unlocked',
      )
    })

    it('refuses the 3-name path when turned off or with fewer than 3 saved usernames', async () => {
      const { security } = await withPin()
      expect(security.setUsernameUnlock(false).usernameUnlock).toBe(false)
      security.lock()
      expect(security.status().usernameUnlockAvailable).toBe(false)
      const s = await security.unlockWithUsernames(['a@x.vn', 'b@x.vn', 'c@x.vn'])
      expect(s.state).toBe('pin')
      // Không tính là lần sai (đường này bị tắt).
      expect(s.attemptsLeft).toBe(PIN_ATTEMPTS)

      const small = setup()
      await small.security.setup('mat-khau-chinh')
      await small.security.setPin('mat-khau-chinh', '123456')
      small.security.lock()
      expect(small.security.status().usernameUnlockAvailable).toBe(false)
    })

    it('after 5 wrong tries (PIN or names) it locks hard and only the master password opens', async () => {
      const { security, vault } = await withPin()
      security.lock()
      for (let i = 0; i < 3; i++) await security.unlockWithPin('999999')
      await security.unlockWithUsernames(['a@x.vn', 'b@x.vn', 'sai@x.vn'])
      expect(security.status().attemptsLeft).toBe(1)
      const s = await security.unlockWithPin('111111')
      expect(s.state).toBe('locked')
      expect(vault.isUnlocked()).toBe(false)
      expect((await security.unlockWithPin('123456')).state).toBe('locked')
      expect((await security.unlock('mat-khau-chinh')).state).toBe('unlocked')
    })

    it('the master password also opens the PIN lock; hardLock drops the key', async () => {
      const { security, vault } = await withPin()
      security.lock()
      expect((await security.unlock('sai-mat-khau')).state).toBe('pin')
      expect((await security.unlock('mat-khau-chinh')).state).toBe('unlocked')
      security.lock()
      expect(security.hardLock().state).toBe('locked')
      expect(vault.isUnlocked()).toBe(false)
    })

    it('ignores PIN and names when not PIN-locked', async () => {
      const { security } = await withPin()
      expect((await security.unlockWithPin('000000')).attemptsLeft).toBe(PIN_ATTEMPTS)
      security.hardLock()
      expect((await security.unlockWithPin('123456')).state).toBe('locked')
    })
  })
})
