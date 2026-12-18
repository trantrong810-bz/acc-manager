import { describe, expect, it } from 'vitest'
import { decidePublish, lastReleasedBefore } from './publish.ts'

const changelog = [
  '# Changelog',
  '',
  '## 0.10.3 — 2026-12-20',
  '',
  'Release: urgent',
  '',
  '### Developer',
  '',
  '- fix',
  '',
  '## 0.10.2 — 2026-12-19',
  '',
  '### Developer',
  '',
  '- docs',
  '',
].join('\n')

const decide = (version: string, lastReleased: string | null) =>
  decidePublish({ version, lastReleased, changelog }).publish

describe('decidePublish', () => {
  it('publishes when there is no Release yet', () => {
    expect(decide('0.10.2', null)).toBe(true)
  })

  it('publishes minor and major bumps', () => {
    expect(decide('0.11.0', '0.10.2')).toBe(true)
    expect(decide('1.0.0', '0.10.2')).toBe(true)
    expect(decide('0.11.1', '0.10.0')).toBe(true)
  })

  it('only tags a normal patch', () => {
    expect(decide('0.10.2', '0.10.0')).toBe(false)
  })

  it('publishes a patch marked urgent', () => {
    expect(decide('0.10.3', '0.10.0')).toBe(true)
  })

  it('does not publish a version that is not newer', () => {
    expect(decide('0.10.0', '0.10.0')).toBe(false)
    expect(decide('0.9.0', '0.10.0')).toBe(false)
  })
})

describe('lastReleasedBefore', () => {
  it('picks the highest released version below the current one', () => {
    expect(lastReleasedBefore('0.11.0', ['v0.10.0', 'v0.9.0', 'v0.11.0', 'v0.12.0', 'junk'])).toBe(
      '0.10.0',
    )
  })

  it('returns null when nothing is older', () => {
    expect(lastReleasedBefore('0.1.0', [])).toBeNull()
    expect(lastReleasedBefore('0.1.0', ['v0.1.0'])).toBeNull()
  })
})
