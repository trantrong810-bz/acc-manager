import { describe, expect, it } from 'vitest'
import en from './en.json'
import { LANGUAGE_STORAGE_KEY, initI18n, setLanguage } from './index'
import vi from './vi.json'

function leafKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const fullKey = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object') {
      return leafKeys(value as Record<string, unknown>, fullKey)
    }
    return [fullKey]
  })
}

function leafValues(obj: Record<string, unknown>): string[] {
  return Object.values(obj).flatMap((value) => {
    if (value && typeof value === 'object') {
      return leafValues(value as Record<string, unknown>)
    }
    return [String(value)]
  })
}

describe('i18n resources', () => {
  it('have identical key sets, including nested keys', () => {
    expect(leafKeys(vi).sort()).toEqual(leafKeys(en).sort())
  })

  it('have no empty values in either file', () => {
    expect(leafValues(vi).every((value) => value.trim() !== '')).toBe(true)
    expect(leafValues(en).every((value) => value.trim() !== '')).toBe(true)
  })
})

describe('initI18n', () => {
  it('defaults to vietnamese when nothing is saved', async () => {
    const i18n = await initI18n()
    expect(i18n.language).toBe('vi')
  })

  it('uses the saved language from localStorage', async () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en')
    const i18n = await initI18n()
    expect(i18n.language).toBe('en')
  })

  it('falls back to vietnamese for an unknown saved value', async () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'fr')
    const i18n = await initI18n()
    expect(i18n.language).toBe('vi')
  })
})

describe('setLanguage', () => {
  it('changes the language and persists the choice', async () => {
    const i18n = await initI18n()
    await setLanguage('en')
    expect(i18n.language).toBe('en')
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en')
  })
})
