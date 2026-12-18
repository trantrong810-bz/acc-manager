import { describe, expect, it } from 'vitest'
import {
  extractNotes,
  htmlToText,
  isNewerVersion,
  markdownBullets,
  shouldShowWhatsNew,
  updateNotes,
} from './release-notes'

describe('extractNotes / markdownBullets', () => {
  const text =
    '# Ghi chú phát hành\r\n\r\n## 0.3.0 — 2026-12-19\r\n\r\n- Mới a\r\n- Mới b\r\n\r\n## 0.2.0 — 2026-12-18\r\n\r\n- Cũ\r\n'
  it('reads one version entry as bullets', () => {
    expect(markdownBullets(extractNotes(text, '0.3.0')!)).toEqual(['Mới a', 'Mới b'])
    expect(markdownBullets(extractNotes(text, '0.2.0')!)).toEqual(['Cũ'])
    expect(extractNotes(text, '0.4.0')).toBeNull()
  })
})

describe('updateNotes', () => {
  it('turns GitHub HTML into plain lines and never keeps markup', () => {
    const html =
      '<ul>\n<li>Có file cài đặt <strong>AccManager</strong> (.exe)</li>\n<li>More info → Run anyway &amp; tiếp tục &lt;script&gt;</li>\n<li><img src=x onerror=alert(1)></li>\n</ul>'
    expect(updateNotes(html)).toEqual([
      'Có file cài đặt AccManager (.exe)',
      'More info → Run anyway & tiếp tục <script>',
    ])
  })
  it('reads markdown, paragraphs, arrays and junk', () => {
    expect(updateNotes('- a\n- b')).toEqual(['a', 'b'])
    expect(updateNotes('<p>Một</p><p>Hai</p>')).toEqual(['Một', 'Hai'])
    expect(updateNotes([{ version: '1', note: '- x' }, { note: null }])).toEqual(['x'])
    expect(updateNotes(null)).toEqual([])
    expect(updateNotes(42)).toEqual([])
    expect(updateNotes('Chỉ một dòng')).toEqual(['Chỉ một dòng'])
  })
  it('decodes numeric entities', () => {
    expect(htmlToText('&#7889;&#x1EA1;&#99999999;')).toBe('ốạ&#99999999;')
  })
})

describe('isNewerVersion', () => {
  it('compares X.Y.Z numerically', () => {
    expect(isNewerVersion('0.10.0', '0.9.9')).toBe(true)
    expect(isNewerVersion('0.3.0', '0.3.0')).toBe(false)
    expect(isNewerVersion('0.2.0', '0.3.0')).toBe(false)
    expect(isNewerVersion('x', '0.1.0')).toBe(false)
  })
})

describe('shouldShowWhatsNew', () => {
  it('shows each version once, never on a fresh install', () => {
    expect(shouldShowWhatsNew({ current: '0.3.0', lastShown: null, freshInstall: true })).toBe(
      false,
    )
    expect(shouldShowWhatsNew({ current: '0.3.0', lastShown: null, freshInstall: false })).toBe(
      true,
    )
    expect(shouldShowWhatsNew({ current: '0.3.0', lastShown: '0.2.0', freshInstall: false })).toBe(
      true,
    )
    expect(shouldShowWhatsNew({ current: '0.3.0', lastShown: '0.3.0', freshInstall: false })).toBe(
      false,
    )
    expect(shouldShowWhatsNew({ current: '0.2.0', lastShown: '0.3.0', freshInstall: false })).toBe(
      false,
    )
  })
})
