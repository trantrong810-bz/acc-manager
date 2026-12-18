// Fragment: changes/<tên-nhánh>.md, mỗi PR một file (docs/conventions/release-conventions.md).
import { BUMPS, type Bump } from './version.ts'

export interface Fragment {
  file: string
  bump: Bump
  /** `release: true`: bản patch này phát hành ngay (sửa lỗi gấp). */
  urgent: boolean
  user: string[]
  developer: string[]
}

export class FragmentError extends Error {
  override name = 'FragmentError'
}

/** Tên fragment cho một nhánh: "feat/dark-mode" → "feat-dark-mode.md". */
export function fragmentFileName(branch: string): string {
  return `${branch.replace(/\//g, '-')}.md`
}

/** Đọc và kiểm tra một fragment. Lỗi luôn ghi tên file. */
export function parseFragment(file: string, text: string): Fragment {
  const fail = (msg: string): never => {
    throw new FragmentError(`${file}: ${msg}`)
  }
  const lines = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n')
  if (lines[0]?.trim() !== '---') fail('must start with front matter (---)')
  const end = lines.indexOf('---', 1)
  if (end < 0) fail('front matter is not closed with ---')
  let bump: Bump | null = null
  let urgent = false
  for (const line of lines.slice(1, end)) {
    if (line.trim() === '') continue
    const r = /^release:\s*(\S+)\s*$/.exec(line)
    if (r) {
      if (r[1] !== 'true' && r[1] !== 'false') fail(`release must be true or false, got "${r[1]}"`)
      urgent = r[1] === 'true'
      continue
    }
    const m = /^bump:\s*(\S+)\s*$/.exec(line)
    if (!m) {
      fail(`unknown front matter line "${line}" (only "bump: major|minor|patch" and "release: true")`)
    }
    const value = m![1] as Bump
    if (!BUMPS.includes(value)) fail(`bump must be major, minor or patch, got "${m![1]}"`)
    bump = value
  }
  if (!bump) fail('front matter needs "bump: major|minor|patch"')

  const sections = new Map<string, string[]>()
  let current: string | null = null
  for (const raw of lines.slice(end + 1)) {
    const line = raw.trimEnd()
    if (line.trim() === '') continue
    const heading = /^## (.+)$/.exec(line)
    if (heading) {
      current = heading[1]!.trim()
      if (current !== 'User' && current !== 'Developer') {
        fail(`unknown section "## ${current}" (only "## User" and "## Developer")`)
      }
      if (sections.has(current)) fail(`section "## ${current}" appears twice`)
      sections.set(current, [])
      continue
    }
    if (current === null) fail(`text before the first section: "${line}"`)
    const bullet = /^- (.*\S.*)$/.exec(line)
    if (!bullet) fail(`"## ${current}" may only hold one-line bullets starting with "- ": "${line}"`)
    sections.get(current!)!.push(bullet![1]!.trim())
  }
  if (!sections.has('User')) fail('missing section "## User" (leave it empty if nothing is user-visible)')
  if (!sections.has('Developer')) fail('missing section "## Developer"')
  const developer = sections.get('Developer')!
  if (developer.length === 0) fail('"## Developer" needs at least one bullet')
  return { file, bump: bump!, urgent, user: sections.get('User')!, developer }
}
