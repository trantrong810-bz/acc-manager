import { describe, expect, it } from 'vitest'
import {
  commitType,
  extractNotes,
  hasAnyEntry,
  hasEntry,
  hasUrgentMark,
  insertEntry,
  NO_USER_CHANGES,
  releaseDate,
  renderChangelogEntry,
  renderNotesEntry,
} from './changelog.ts'

describe('releaseDate', () => {
  it('uses UTC+7', () => {
    expect(releaseDate(new Date('2026-12-01T17:30:00Z'))).toBe('2026-12-02')
    expect(releaseDate(new Date('2026-12-01T16:59:00Z'))).toBe('2026-12-01')
  })
})

describe('commitType', () => {
  it('reads the Conventional Commit type', () => {
    expect(commitType('feat(ui): add x')).toBe('feat')
    expect(commitType('fix!: drop y')).toBe('fix')
    expect(commitType('Merge branch main')).toBeNull()
  })
})

describe('renderChangelogEntry', () => {
  it('renders Developer bullets and grouped commits in fixed order', () => {
    const entry = renderChangelogEntry('1.2.0', '2026-12-02', ['Add theme IPC'], [
      { hash: 'aaa1111', subject: 'fix(ui): wrap text' },
      { hash: 'bbb2222', subject: 'feat(ui): dark mode' },
      { hash: 'ccc3333', subject: 'docs: explain' },
      { hash: 'ddd4444', subject: 'test(ui): cover' },
      { hash: 'eee5555', subject: 'perf(db): index' },
    ])
    expect(entry).toBe(
      [
        '## 1.2.0 — 2026-12-02',
        '',
        '### Developer',
        '',
        '- Add theme IPC',
        '',
        '### Commits',
        '',
        '#### Features',
        '',
        '- bbb2222 feat(ui): dark mode',
        '',
        '#### Fixes',
        '',
        '- aaa1111 fix(ui): wrap text',
        '',
        '#### Performance',
        '',
        '- eee5555 perf(db): index',
        '',
      ].join('\n'),
    )
  })

  it('omits Commits when no listed type is present', () => {
    const entry = renderChangelogEntry('1.0.1', '2026-12-02', ['x'], [
      { hash: 'a', subject: 'docs: y' },
    ])
    expect(entry).not.toContain('### Commits')
  })
})

describe('renderNotesEntry', () => {
  it('uses the default line when there is nothing user-visible', () => {
    expect(renderNotesEntry('1.0.1', '2026-12-02', [])).toBe(
      `## 1.0.1 — 2026-12-02\n\n- ${NO_USER_CHANGES}\n`,
    )
  })
})

describe('insertEntry', () => {
  const file = '# Changelog\n\n## 1.0.0 — 2026-12-01\n\n- old\n'
  it('puts the new entry right under the title', () => {
    expect(insertEntry(file, '# Changelog', '## 1.1.0 — 2026-12-02\n\n- new\n')).toBe(
      '# Changelog\n\n## 1.1.0 — 2026-12-02\n\n- new\n\n## 1.0.0 — 2026-12-01\n\n- old\n',
    )
  })
  it('works on a file with only the title and keeps CRLF', () => {
    expect(insertEntry('# Changelog\n', '# Changelog', '## 1.0.0 — d\n')).toBe(
      '# Changelog\n\n## 1.0.0 — d\n',
    )
    expect(insertEntry('# Changelog\r\n\r\n## 1.0.0 — d\r\n', '# Changelog', '## 2.0.0 — e\n')).toBe(
      '# Changelog\r\n\r\n## 2.0.0 — e\r\n\r\n## 1.0.0 — d\r\n',
    )
  })
  it('refuses a file without the expected title', () => {
    expect(() => insertEntry('# Other\n', '# Changelog', 'x')).toThrow(/must start/)
  })
})

describe('hasEntry / hasAnyEntry', () => {
  it('detects entries in the new format only', () => {
    const text = '# Changelog\n\n## 0.1.0 — 2026-12-18\n\n- x\n'
    expect(hasEntry(text, '0.1.0')).toBe(true)
    expect(hasEntry(text, '0.1')).toBe(false)
    expect(hasAnyEntry(text)).toBe(true)
    expect(hasAnyEntry('# Changelog\n\n## [0.0.1] - 2026-12-18\n')).toBe(false)
  })
})

describe('extractNotes', () => {
  const notes = '# Ghi chú phát hành\n\n## 0.2.0 — 2026-12-19\n\n- Mới b\n- Mới c\n\n## 0.1.0 — 2026-12-18\n\n- Mới a\n'
  it('returns only the bullets of that version', () => {
    expect(extractNotes(notes, '0.2.0')).toBe('- Mới b\n- Mới c')
    expect(extractNotes(notes, '0.1.0')).toBe('- Mới a')
    expect(extractNotes(notes, '9.9.9')).toBeNull()
  })
})

describe('hasUrgentMark', () => {
  const text = '# Changelog\n\n## 0.2.1 — 2026-12-20\n\nRelease: urgent\n\n### Developer\n\n- a\n\n## 0.2.0 — 2026-12-19\n\n### Developer\n\n- b\n'
  it('finds the mark only inside that entry', () => {
    expect(hasUrgentMark(text, '0.2.1')).toBe(true)
    expect(hasUrgentMark(text, '0.2.0')).toBe(false)
    expect(hasUrgentMark(text, '0.3.0')).toBe(false)
  })

  it('is written by renderChangelogEntry when urgent', () => {
    const entry = renderChangelogEntry('0.2.1', '2026-12-20', ['a'], [], true)
    expect(hasUrgentMark(`# Changelog\n\n${entry}`, '0.2.1')).toBe(true)
  })
})
