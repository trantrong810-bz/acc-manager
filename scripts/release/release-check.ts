// npm run release:check: chạy trong CI trên mọi PR. Báo mọi lỗi cùng lúc.
import { readPackageVersion, readLockVersions } from './lib/files.ts'
import { checkRelease } from './lib/check.ts'
import { branchCommits, fragmentFiles, MAIN, readText, remoteTagExists, requireMain, showFile } from './git.ts'

requireMain()
const packageVersion = readPackageVersion(readText('package.json'))
const mainPackage = showFile(MAIN, 'package.json')
const errors = checkRelease({
  packageVersion,
  lockVersions: readLockVersions(readText('package-lock.json')),
  mainVersion: mainPackage ? readPackageVersion(mainPackage) : '0.0.0',
  mainHasChangelog: showFile(MAIN, 'CHANGELOG.md') !== null,
  remoteTagExists: remoteTagExists(`v${packageVersion}`),
  changelog: readText('CHANGELOG.md'),
  notes: readText('RELEASE_NOTES.md'),
  pendingFragments: fragmentFiles(),
  branchSubjects: branchCommits().map((c) => c.subject),
})
if (errors.length > 0) {
  console.error(`release:check found ${errors.length} problem(s):\n`)
  for (const e of errors) console.error(`- ${e}`)
  process.exit(1)
}
console.log(`release:check OK (${packageVersion})`)
