import { describe, expect, it } from 'vitest'
import { pathToFileURL } from 'node:url'
import { isAppUrl } from './app-url'

const file = '/app/out/renderer/index.html'

describe('isAppUrl', () => {
  it('accepts the built index file', () => {
    expect(isAppUrl(pathToFileURL(file).href, undefined, file)).toBe(true)
  })
  it('rejects other local files and web pages in production', () => {
    expect(isAppUrl('file:///etc/passwd', undefined, file)).toBe(false)
    expect(isAppUrl('https://evil.example', undefined, file)).toBe(false)
  })
  it('matches the dev server origin only', () => {
    expect(isAppUrl('http://localhost:5173/x', 'http://localhost:5173', file)).toBe(true)
    expect(isAppUrl('http://localhost:5174/', 'http://localhost:5173', file)).toBe(false)
  })
  it('rejects garbage', () => expect(isAppUrl('::', undefined, file)).toBe(false))
})
