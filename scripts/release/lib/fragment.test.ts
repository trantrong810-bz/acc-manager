import { describe, expect, it } from 'vitest'
import { fragmentFileName, parseFragment } from './fragment.ts'

const ok = `---
bump: minor
---

## User

- Thêm chế độ tối, tự đổi theo cài đặt của hệ điều hành

## Developer

- Add nativeTheme listener in main process and theme IPC channel
`

describe('fragmentFileName', () => {
  it('replaces slashes with dashes', () => {
    expect(fragmentFileName('feat/dark-mode')).toBe('feat-dark-mode.md')
    expect(fragmentFileName('claude/project-thread-x')).toBe('claude-project-thread-x.md')
  })
})

describe('parseFragment', () => {
  it('reads bump and both sections', () => {
    expect(parseFragment('a.md', ok)).toEqual({
      file: 'a.md',
      bump: 'minor',
      urgent: false,
      user: ['Thêm chế độ tối, tự đổi theo cài đặt của hệ điều hành'],
      developer: ['Add nativeTheme listener in main process and theme IPC channel'],
    })
  })

  it('accepts CRLF and an empty User section', () => {
    const text = '---\r\nbump: patch\r\n---\r\n\r\n## User\r\n\r\n## Developer\r\n\r\n- Refactor x\r\n'
    expect(parseFragment('b.md', text)).toMatchObject({ bump: 'patch', user: [], developer: ['Refactor x'] })
  })

  const bad: [string, string, RegExp][] = [
    ['no front matter', '## User\n## Developer\n- x\n', /front matter/],
    ['unclosed front matter', '---\nbump: patch\n## User\n', /not closed/],
    ['bad bump', '---\nbump: huge\n---\n## User\n## Developer\n- x\n', /major, minor or patch/],
    ['missing bump', '---\n---\n## User\n## Developer\n- x\n', /needs "bump/],
    ['missing User', '---\nbump: patch\n---\n## Developer\n- x\n', /missing section "## User"/],
    ['missing Developer', '---\nbump: patch\n---\n## User\n- x\n', /missing section "## Developer"/],
    ['empty Developer', '---\nbump: patch\n---\n## User\n## Developer\n', /at least one bullet/],
    ['unknown section', '---\nbump: patch\n---\n## Notes\n- x\n', /unknown section/],
    ['wrapped bullet', '---\nbump: patch\n---\n## User\n## Developer\n- a\n  b\n', /one-line bullets/],
    ['star bullet', '---\nbump: patch\n---\n## User\n## Developer\n* a\n', /one-line bullets/],
    ['duplicate section', '---\nbump: patch\n---\n## User\n## User\n## Developer\n- a\n', /twice/],
  ]
  it.each(bad)('rejects %s and names the file', (_name, text, msg) => {
    expect(() => parseFragment('feat-x.md', text)).toThrow(msg)
    expect(() => parseFragment('feat-x.md', text)).toThrow(/^feat-x\.md: /)
  })
})

describe('parseFragment release flag', () => {
  it('reads release: true', () => {
    const text = ok.replace('bump: minor', 'bump: patch\nrelease: true')
    expect(parseFragment('a.md', text).urgent).toBe(true)
  })

  it('reads release: false', () => {
    const text = ok.replace('bump: minor', 'release: false\nbump: patch')
    expect(parseFragment('a.md', text).urgent).toBe(false)
  })

  it('rejects other values', () => {
    const text = ok.replace('bump: minor', 'bump: patch\nrelease: yes')
    expect(() => parseFragment('a.md', text)).toThrow('release must be true or false')
  })
})
