import { describe, expect, it } from 'vitest'
import type { Fragment } from './fragment.ts'
import { isFirstRelease, planRelease, type ReleaseInput } from './plan.ts'

const frag = (bump: Fragment['bump'], user: string[] = [], file = `${bump}.md`): Fragment => ({
  file,
  bump,
  urgent: false,
  user,
  developer: [`dev ${file}`],
})
const pkg = '{\n  "name": "a",\n  "version": "0.1.0"\n}\n'
const lock =
  '{\n  "name": "a",\n  "version": "0.1.0",\n  "packages": {\n    "": {\n      "name": "a",\n      "version": "0.1.0"\n    }\n  }\n}\n'
const released = '# Changelog\n\n## 0.1.0 — 2026-12-18\n\n### Developer\n\n- first\n'
const notes = '# Ghi chú phát hành\n\n## 0.1.0 — 2026-12-18\n\n- Mới a\n'

function input(over: Partial<ReleaseInput> = {}): ReleaseInput {
  return {
    mainVersion: '0.1.0',
    mainChangelog: released,
    fragments: [frag('patch')],
    setVersion: null,
    commits: [{ hash: 'abc1234', subject: 'feat(ui): x' }],
    date: '2026-12-19',
    changelog: released,
    notes,
    packageJson: pkg,
    packageLock: lock,
    ...over,
  }
}

describe('planRelease', () => {
  it('bumps main by the highest fragment level and writes everything', () => {
    const out = planRelease(input({ fragments: [frag('patch', ['Sửa a']), frag('minor', ['Mới b'])] }))
    expect(out.version).toBe('0.2.0')
    expect(out.changelog).toMatch(/^# Changelog\n\n## 0\.2\.0 — 2026-12-19\n\n### Developer\n\n- dev patch\.md\n- dev minor\.md\n\n### Commits\n\n#### Features\n\n- abc1234 feat\(ui\): x\n\n## 0\.1\.0/)
    expect(out.notes).toBe('# Ghi chú phát hành\n\n## 0.2.0 — 2026-12-19\n\n- Sửa a\n- Mới b\n\n## 0.1.0 — 2026-12-18\n\n- Mới a\n')
    expect(out.packageJson).toContain('"version": "0.2.0"')
    expect(out.packageLock.match(/"0\.2\.0"/g)).toHaveLength(2)
  })

  it('needs at least one fragment', () => {
    expect(() => planRelease(input({ fragments: [] }))).toThrow(/no fragments/)
  })

  it('needs --set-version on the first release and refuses it later', () => {
    const first = { mainChangelog: '# Changelog\n\n## [0.0.1] - 2026-12-18\n', mainVersion: '0.0.1' }
    expect(isFirstRelease(first.mainChangelog)).toBe(true)
    expect(isFirstRelease(null)).toBe(true)
    expect(() => planRelease(input(first))).toThrow(/--set-version/)
    expect(planRelease(input({ ...first, setVersion: '0.1.0', changelog: '# Changelog\n', notes: '# Ghi chú phát hành\n' })).version).toBe('0.1.0')
    expect(() => planRelease(input({ setVersion: '0.5.0' }))).toThrow(/only for the first release/)
    expect(() => planRelease(input({ ...first, setVersion: '0.1.0-beta' }))).toThrow(/not X\.Y\.Z/)
  })

  it('refuses to release twice into the same files', () => {
    const again = planRelease(input())
    expect(() => planRelease(input({ changelog: again.changelog }))).toThrow(/restore those files from git first, then rerun/)
    expect(() => planRelease(input({ notes: again.notes }))).toThrow(/restore those files/)
  })
})

describe('planRelease urgent', () => {
  it('writes the urgent mark when a fragment has release: true', () => {
    const out = planRelease(input({ fragments: [{ ...frag('patch'), urgent: true }] }))
    expect(out.changelog).toContain('## 0.1.1 — 2026-12-19\n\nRelease: urgent\n\n### Developer')
  })

  it('writes no mark otherwise', () => {
    expect(planRelease(input()).changelog).not.toContain('Release: urgent')
  })
})
