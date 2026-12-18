// npm run release [-- --set-version X.Y.Z]: gộp fragment thành version mới + hai changelog.
import { rmSync, writeFileSync } from 'node:fs'
import { releaseDate } from './lib/changelog.ts'
import { readPackageVersion } from './lib/files.ts'
import { FragmentError, parseFragment, type Fragment } from './lib/fragment.ts'
import { planRelease, ReleaseError } from './lib/plan.ts'
import {
  branchCommits,
  changesPath,
  fragmentFiles,
  MAIN,
  readText,
  requireMain,
  showFile,
} from './git.ts'

function argValue(name: string): string | null {
  const args = process.argv.slice(2)
  const i = args.indexOf(name)
  if (i >= 0) return args[i + 1] ?? ''
  const eq = args.find((a) => a.startsWith(`${name}=`))
  return eq ? eq.slice(name.length + 1) : null
}

function main(): void {
  requireMain()
  const files = fragmentFiles()
  const fragments: Fragment[] = []
  const problems: string[] = []
  for (const f of files) {
    try {
      fragments.push(parseFragment(f, readText(changesPath(f))))
    } catch (e) {
      if (e instanceof FragmentError) problems.push(e.message)
      else throw e
    }
  }
  if (problems.length > 0) throw new ReleaseError(problems.join('\n'))

  const mainPackage = showFile(MAIN, 'package.json')
  if (mainPackage === null) throw new ReleaseError(`${MAIN} has no package.json`)
  const out = planRelease({
    mainVersion: readPackageVersion(mainPackage),
    mainChangelog: showFile(MAIN, 'CHANGELOG.md'),
    fragments,
    setVersion: argValue('--set-version'),
    commits: branchCommits(),
    date: releaseDate(new Date()),
    changelog: readText('CHANGELOG.md'),
    notes: readText('RELEASE_NOTES.md'),
    packageJson: readText('package.json'),
    packageLock: readText('package-lock.json'),
  })

  writeFileSync('package.json', out.packageJson)
  writeFileSync('package-lock.json', out.packageLock)
  writeFileSync('CHANGELOG.md', out.changelog)
  writeFileSync('RELEASE_NOTES.md', out.notes)
  for (const f of files) rmSync(changesPath(f))

  console.log(`Released ${out.version}. Review CHANGELOG.md and RELEASE_NOTES.md, then:\n`)
  console.log('  git add package.json package-lock.json CHANGELOG.md RELEASE_NOTES.md changes')
  console.log(`  git commit -m "chore(release): ${out.version}"`)
}

try {
  main()
} catch (e) {
  console.error(e instanceof Error ? e.message : String(e))
  process.exit(1)
}
