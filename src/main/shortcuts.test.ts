import { describe, expect, it } from 'vitest'
import { isPaletteShortcut, type ShortcutInput } from './shortcuts'

const key = (patch: Partial<ShortcutInput>): ShortcutInput => ({
  type: 'keyDown',
  key: 'k',
  control: true,
  meta: false,
  alt: false,
  shift: false,
  ...patch,
})

describe('isPaletteShortcut', () => {
  it('matches Ctrl+K and Cmd+K on key down', () => {
    expect(isPaletteShortcut(key({}))).toBe(true)
    expect(isPaletteShortcut(key({ key: 'K' }))).toBe(true)
    expect(isPaletteShortcut(key({ control: false, meta: true }))).toBe(true)
  })

  it('ignores other keys, key up and extra modifiers', () => {
    expect(isPaletteShortcut(key({ key: 'f' }))).toBe(false)
    expect(isPaletteShortcut(key({ type: 'keyUp' }))).toBe(false)
    expect(isPaletteShortcut(key({ control: false }))).toBe(false)
    expect(isPaletteShortcut(key({ shift: true }))).toBe(false)
    expect(isPaletteShortcut(key({ alt: true }))).toBe(false)
  })
})
