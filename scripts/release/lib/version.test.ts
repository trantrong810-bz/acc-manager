import { describe, expect, it } from 'vitest'
import { bumpVersion, compareVersions, highestBump, isVersion, parseVersion } from './version.ts'

describe('version', () => {
  it('accepts only plain X.Y.Z', () => {
    expect(isVersion('0.1.0')).toBe(true)
    expect(isVersion('10.20.30')).toBe(true)
    for (const bad of ['1.0', '1.0.0-beta.1', '1.0.0+5', 'v1.0.0', '01.0.0', '1.0.0 ']) {
      expect(isVersion(bad)).toBe(false)
    }
    expect(() => parseVersion('1.0.0-rc')).toThrow(/X\.Y\.Z/)
  })

  it('bumps and resets lower parts', () => {
    expect(bumpVersion('1.2.3', 'patch')).toBe('1.2.4')
    expect(bumpVersion('1.2.3', 'minor')).toBe('1.3.0')
    expect(bumpVersion('1.2.3', 'major')).toBe('2.0.0')
  })

  it('compares numerically', () => {
    expect(compareVersions('0.10.0', '0.9.9')).toBeGreaterThan(0)
    expect(compareVersions('1.0.0', '1.0.0')).toBe(0)
    expect(compareVersions('0.0.1', '0.1.0')).toBeLessThan(0)
  })

  it('picks the highest bump', () => {
    expect(highestBump(['patch', 'minor', 'patch'])).toBe('minor')
    expect(highestBump(['patch', 'major', 'minor'])).toBe('major')
    expect(highestBump(['patch'])).toBe('patch')
    expect(() => highestBump([])).toThrow()
  })
})
