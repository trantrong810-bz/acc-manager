// Tính toàn bộ kết quả của `npm run release` trước khi ghi file.
import {
  CHANGELOG_TITLE,
  type Commit,
  hasAnyEntry,
  hasEntry,
  insertEntry,
  NOTES_TITLE,
  renderChangelogEntry,
  renderNotesEntry,
} from './changelog.ts'
import { setLockVersion, setPackageVersion } from './files.ts'
import type { Fragment } from './fragment.ts'
import { bumpVersion, highestBump, isVersion } from './version.ts'

export interface ReleaseInput {
  /** Version trong package.json trên origin/main. */
  mainVersion: string
  /** CHANGELOG.md trên origin/main (null nếu chưa có). */
  mainChangelog: string | null
  fragments: Fragment[]
  setVersion: string | null
  commits: Commit[]
  date: string
  changelog: string
  notes: string
  packageJson: string
  packageLock: string
}

export interface ReleaseOutput {
  version: string
  changelog: string
  notes: string
  packageJson: string
  packageLock: string
}

export class ReleaseError extends Error {
  override name = 'ReleaseError'
}

export function isFirstRelease(mainChangelog: string | null): boolean {
  return mainChangelog === null || !hasAnyEntry(mainChangelog)
}

export function planRelease(input: ReleaseInput): ReleaseOutput {
  if (input.fragments.length === 0) {
    throw new ReleaseError('no fragments in changes/: add changes/<branch-with-dashes>.md first')
  }
  const first = isFirstRelease(input.mainChangelog)
  let version: string
  if (input.setVersion !== null) {
    if (!isVersion(input.setVersion)) {
      throw new ReleaseError(`--set-version "${input.setVersion}" is not X.Y.Z`)
    }
    if (!first) {
      throw new ReleaseError(
        '--set-version is only for the first release; main already has release entries',
      )
    }
    version = input.setVersion
  } else {
    if (first) {
      throw new ReleaseError(
        'first release: main has no release entries yet, pass --set-version X.Y.Z (e.g. 0.1.0)',
      )
    }
    version = bumpVersion(input.mainVersion, highestBump(input.fragments.map((f) => f.bump)))
  }
  if (hasEntry(input.changelog, version) || hasEntry(input.notes, version)) {
    throw new ReleaseError(
      `CHANGELOG.md or RELEASE_NOTES.md already has an entry for ${version}: ` +
        'restore those files from git first, then rerun',
    )
  }
  const developer = input.fragments.flatMap((f) => f.developer)
  const user = input.fragments.flatMap((f) => f.user)
  return {
    version,
    changelog: insertEntry(
      input.changelog,
      CHANGELOG_TITLE,
      renderChangelogEntry(
        version,
        input.date,
        developer,
        input.commits,
        input.fragments.some((f) => f.urgent),
      ),
    ),
    notes: insertEntry(input.notes, NOTES_TITLE, renderNotesEntry(version, input.date, user)),
    packageJson: setPackageVersion(input.packageJson, version),
    packageLock: setLockVersion(input.packageLock, version),
  }
}
