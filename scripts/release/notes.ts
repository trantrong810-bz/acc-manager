// npm run release:notes -- <version> [--since <version>]: in ghi chú phát hành (gạch đầu dòng) của <version>.
// --since: gộp mọi bản sau <since> tới <version> (các bản patch chưa đăng Release), mới trước cũ.
import { readFileSync } from 'node:fs'
import { collectNotes } from '../../src/shared/release-notes.ts'
import { isVersion } from './lib/version.ts'

const args = process.argv.slice(2)
const version = args[0]
const i = args.indexOf('--since')
const since = i >= 0 ? (args[i + 1] ?? '') : null
if (!version || !isVersion(version) || (since !== null && since !== '' && !isVersion(since))) {
  console.error('usage: npm run release:notes -- <version> [--since <version>]')
  process.exit(1)
}
const notes = collectNotes(readFileSync('RELEASE_NOTES.md', 'utf8'), since || null, version)
if (notes.length === 0) {
  console.error(`RELEASE_NOTES.md has no "## ${version} — " entry`)
  process.exit(1)
}
console.log(notes.map((n) => `- ${n}`).join('\n'))
