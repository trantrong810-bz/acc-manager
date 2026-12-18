// Render và chèn mục mới vào CHANGELOG.md / RELEASE_NOTES.md.

export const CHANGELOG_TITLE = '# Changelog'
export const NOTES_TITLE = '# Ghi chú phát hành'
export const NO_USER_CHANGES = 'Cải thiện bên trong app, không có thay đổi bạn nhìn thấy.'
export const RELEASE_TIME_ZONE = 'Asia/Bangkok' // UTC+7

export interface Commit {
  hash: string
  subject: string
}

const GROUPS: [type: string, title: string][] = [
  ['feat', 'Features'],
  ['fix', 'Fixes'],
  ['perf', 'Performance'],
  ['refactor', 'Refactors'],
  ['revert', 'Reverts'],
]

/** Ngày YYYY-MM-DD theo UTC+7. */
export function releaseDate(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: RELEASE_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

export function entryHeading(version: string, date: string): string {
  return `## ${version} — ${date}`
}

/** Có mục "## <version> — " trong file. */
export function hasEntry(text: string, version: string): boolean {
  return text.split(/\r?\n/).some((l) => l.startsWith(`## ${version} — `))
}

/** Có ít nhất một mục theo định dạng mới (dùng để biết đã có release theo quy trình này chưa). */
export function hasAnyEntry(text: string): boolean {
  return /^## \d+\.\d+\.\d+ — \d{4}-\d{2}-\d{2}\s*$/m.test(text)
}

/** Loại commit Conventional Commits ("feat(ui)!: x" → "feat"), hoặc null. */
export function commitType(subject: string): string | null {
  const m = /^([a-z]+)(\([^)]*\))?!?: \S/.exec(subject)
  return m ? m[1]! : null
}

export function renderCommitGroups(commits: Commit[]): string[] {
  const out: string[] = []
  for (const [type, title] of GROUPS) {
    const list = commits.filter((c) => commitType(c.subject) === type)
    if (list.length === 0) continue
    out.push(`#### ${title}`, '', ...list.map((c) => `- ${c.hash} ${c.subject}`), '')
  }
  return out
}

export function renderChangelogEntry(
  version: string,
  date: string,
  developer: string[],
  commits: Commit[],
): string {
  const lines = [entryHeading(version, date), '', '### Developer', '']
  lines.push(...developer.map((d) => `- ${d}`), '')
  const groups = renderCommitGroups(commits)
  if (groups.length > 0) lines.push('### Commits', '', ...groups)
  return lines.join('\n').trimEnd() + '\n'
}

export function renderNotesEntry(version: string, date: string, user: string[]): string {
  const bullets = user.length > 0 ? user : [NO_USER_CHANGES]
  return [entryHeading(version, date), '', ...bullets.map((u) => `- ${u}`)].join('\n') + '\n'
}

/** Chèn mục mới ngay dưới dòng tiêu đề (dòng đầu). Giữ kiểu xuống dòng của file. */
export function insertEntry(text: string, title: string, entry: string): string {
  const eol = text.includes('\r\n') ? '\r\n' : '\n'
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  if (lines[0]?.trim() !== title) {
    throw new Error(`file must start with "${title}"`)
  }
  const rest = lines.slice(1).join('\n').replace(/^\n+/, '')
  const out = `${title}\n\n${entry.trimEnd()}\n${rest ? '\n' + rest : ''}`
  return (out.endsWith('\n') ? out : out + '\n').replace(/\n/g, eol)
}

/** Các bullet của mục <version> trong RELEASE_NOTES.md (bỏ dòng tiêu đề), hoặc null. */
export function extractNotes(text: string, version: string): string | null {
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  const start = lines.findIndex((l) => l.startsWith(`## ${version} — `))
  if (start < 0) return null
  const body: string[] = []
  for (const line of lines.slice(start + 1)) {
    if (/^#{1,2} /.test(line)) break
    body.push(line)
  }
  return body.join('\n').trim()
}
