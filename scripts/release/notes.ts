// npm run release:notes -- <version>: in các bullet của version đó trong RELEASE_NOTES.md.
import { readFileSync } from 'node:fs'
import { extractNotes } from './lib/changelog.ts'

const version = process.argv[2]
if (!version) {
  console.error('usage: npm run release:notes -- <version>')
  process.exit(1)
}
const notes = extractNotes(readFileSync('RELEASE_NOTES.md', 'utf8'), version)
if (notes === null) {
  console.error(`RELEASE_NOTES.md has no "## ${version} — " entry`)
  process.exit(1)
}
console.log(notes)
