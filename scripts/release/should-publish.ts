// npm run --silent release:should-publish -- <version> [<tag-or-version> ...]
// Đối số sau <version>: các GitHub Release đã đăng (vd v0.10.0). Bản gần nhất = bản cao nhất thấp hơn <version>.
// In ra stdout hai dòng cho $GITHUB_OUTPUT: "publish=true|false" và "since=<bản gần nhất>" (rỗng nếu chưa có);
// lý do in ra stderr. Workflow release.yml dùng để quyết định có build và đăng Release không.
import { readFileSync } from 'node:fs'
import { decidePublish, lastReleasedBefore } from './lib/publish.ts'
import { isVersion } from './lib/version.ts'

const [version, ...released] = process.argv.slice(2)
if (!version || !isVersion(version)) {
  console.error('usage: npm run --silent release:should-publish -- <version> [<released tag> ...]')
  process.exit(1)
}
const since = lastReleasedBefore(version, released)
const d = decidePublish({
  version,
  lastReleased: since,
  changelog: readFileSync('CHANGELOG.md', 'utf8'),
})
console.log(`publish=${d.publish ? 'true' : 'false'}`)
console.log(`since=${since ?? ''}`)
console.error(`${version}: ${d.reason}`)
