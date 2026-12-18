import { describe, expect, it } from 'vitest'
import { checkRelease, type CheckInput } from './check.ts'

const good: CheckInput = {
  packageVersion: '0.2.0',
  lockVersions: { root: '0.2.0', pkg: '0.2.0' },
  mainVersion: '0.1.0',
  mainHasChangelog: true,
  remoteTagExists: false,
  changelog: '# Changelog\n\n## 0.2.0 — 2026-12-19\n',
  notes: '# Ghi chú phát hành\n\n## 0.2.0 — 2026-12-19\n',
  pendingFragments: [],
  branchSubjects: ['feat(ui): x', 'chore(release): 0.2.0'],
}
const check = (over: Partial<CheckInput>) => checkRelease({ ...good, ...over })

describe('checkRelease', () => {
  it('passes a correctly released branch', () => {
    expect(checkRelease(good)).toEqual([])
  })

  it('reports version mismatch or a bad version', () => {
    expect(check({ lockVersions: { root: '0.2.0', pkg: '0.1.0' } })[0]).toMatch(/mismatch.*run npm run release/)
    expect(check({ packageVersion: '0.2.0-beta', lockVersions: { root: '0.2.0-beta', pkg: '0.2.0-beta' } })[0]).toMatch(/not X\.Y\.Z/)
  })

  it('needs a version higher than main unless main has no changelog', () => {
    expect(check({ mainVersion: '0.2.0' })).toEqual([
      expect.stringMatching(/not higher than main \(0\.2\.0\).*'main moved' steps/),
    ])
    expect(check({ mainVersion: '0.2.0', mainHasChangelog: false })).toEqual([])
  })

  it('reports a tag that already exists', () => {
    expect(check({ remoteTagExists: true })).toEqual([expect.stringMatching(/tag v0\.2\.0 already exists.*main moved/)])
  })

  it('needs entries in both files and no pending fragments', () => {
    const errors = check({ changelog: '# Changelog\n', notes: '# Ghi chú phát hành\n', pendingFragments: ['feat-x.md'] })
    expect(errors).toEqual([
      expect.stringMatching(/CHANGELOG\.md has no "## 0\.2\.0 — "/),
      expect.stringMatching(/RELEASE_NOTES\.md has no "## 0\.2\.0 — "/),
      expect.stringMatching(/unreleased fragments.*feat-x\.md/),
    ])
  })

  it('needs the release commit last', () => {
    expect(check({ branchSubjects: ['chore(release): 0.2.0', 'fix: late'] })).toEqual([
      'Commits after the release commit are not in CHANGELOG.md — revert the release commit, rerun release, commit again',
    ])
    expect(check({ branchSubjects: ['feat: x'] })).toEqual([expect.stringMatching(/commit the release/)])
  })

  it('reports every problem at once', () => {
    expect(
      check({ mainVersion: '0.3.0', remoteTagExists: true, pendingFragments: ['a.md'], branchSubjects: [] }),
    ).toHaveLength(4)
  })
})
