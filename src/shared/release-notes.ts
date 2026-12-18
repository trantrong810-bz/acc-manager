// Đọc ghi chú phát hành: dùng chung cho script release (scripts/release) và app (cập nhật, "Có gì mới").
// CHỈ CLAUDE sửa file này. Không import gì để script chạy bằng tsx dùng được trực tiếp.

/** Thân mục `## <version> — <ngày>` trong RELEASE_NOTES.md (tới tiêu đề kế tiếp), đã trim; null nếu không có. */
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

/** Dòng ghi chú khi một bản không có thay đổi người dùng thấy (script release ghi vào RELEASE_NOTES.md). */
export const NO_USER_CHANGES = 'Cải thiện bên trong app, không có thay đổi bạn nhìn thấy.'

/**
 * Gộp ghi chú của mọi bản trong khoảng (`from`, `to`] của RELEASE_NOTES.md, mới trước cũ (thứ tự file).
 * `from` = null: chỉ lấy bản `to`. Bỏ dòng trùng; bỏ dòng "không có thay đổi" nếu còn dòng khác.
 * Dùng cho trang GitHub Release (gộp các bản patch chưa phát hành) và màn "Có gì mới".
 */
export function collectNotes(text: string, from: string | null, to: string): string[] {
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  const out: string[] = []
  let found = false
  for (const line of lines) {
    const m = /^## (\d+\.\d+\.\d+) — /.exec(line)
    if (!m) continue
    const v = m[1]!
    const inRange = from === null ? v === to : !isNewerVersion(v, to) && isNewerVersion(v, from)
    if (!inRange) continue
    found = true
    for (const b of markdownBullets(extractNotes(text, v) ?? '')) if (!out.includes(b)) out.push(b)
  }
  if (!found) return []
  const real = out.filter((b) => b !== NO_USER_CHANGES)
  return real.length > 0 ? real : out
}

/** Các gạch đầu dòng (`- ` hoặc `* `) của một đoạn markdown, bỏ dấu đầu dòng. */
export function markdownBullets(markdown: string): string[] {
  return markdown
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => /^\s*[-*] (.*)$/.exec(l)?.[1]?.trim() ?? '')
    .filter((l) => l.length > 0)
}

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
}

function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code: string) => {
    if (code[0] === '#') {
      const n =
        code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : Number(code.slice(1))
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m
    }
    return ENTITIES[code.toLowerCase()] ?? m
  })
}

/** Bỏ thẻ HTML, giải mã ký tự, gộp khoảng trắng. Kết quả là chữ thường, không còn HTML. */
export function htmlToText(html: string): string {
  return decodeEntities(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Ghi chú của bản cập nhật từ electron-updater (`UpdateInfo.releaseNotes`): GitHub trả HTML
 * (`<ul><li>…</li></ul>`), có khi là markdown hoặc mảng `{ note }`. Trả các dòng chữ thường;
 * giao diện hiện chúng như văn bản, không bao giờ như HTML.
 */
export function updateNotes(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.flatMap((item) => {
      const note = (item as { note?: unknown } | null)?.note
      return typeof note === 'string' ? updateNotes(note) : []
    })
  }
  if (typeof raw !== 'string' || raw.trim() === '') return []
  if (/<li[\s>]/i.test(raw)) {
    return [...raw.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
      .map((m) => htmlToText(m[1] ?? ''))
      .filter((l) => l.length > 0)
  }
  if (/<[a-z][^>]*>/i.test(raw)) {
    return raw
      .split(/<br\s*\/?>|<\/p>|\n/i)
      .map(htmlToText)
      .filter((l) => l.length > 0)
  }
  const bullets = markdownBullets(raw)
  return bullets.length > 0
    ? bullets
    : raw
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
}

function parts(v: string): number[] | null {
  const m = /^(\d+)\.(\d+)\.(\d+)/.exec(v)
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null
}

/** a mới hơn b (so X.Y.Z). Không đọc được thì false. */
export function isNewerVersion(a: string, b: string): boolean {
  const x = parts(a)
  const y = parts(b)
  if (!x || !y) return false
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i]! > y[i]!
  return false
}

/**
 * Có hiện màn "Có gì mới" cho `current` không. Mỗi version hiện một lần:
 * - đã ghi version đã xem: hiện khi `current` mới hơn;
 * - chưa ghi gì: cài mới (dữ liệu vừa tạo) thì không hiện; nâng cấp từ bản cũ chưa có tính năng này thì hiện.
 */
export function shouldShowWhatsNew(input: {
  current: string
  lastShown: string | null
  freshInstall: boolean
}): boolean {
  if (input.lastShown === null) return !input.freshInstall
  return isNewerVersion(input.current, input.lastShown)
}
