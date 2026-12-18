// Kiểm tra trạng thái release của một PR (`npm run release:check`). Trả mọi lỗi cùng lúc.
import { hasEntry } from './changelog.ts'
import { compareVersions, isVersion } from './version.ts'

export interface CheckInput {
  packageVersion: string
  lockVersions: { root: string; pkg: string }
  /** Version trong package.json trên origin/main. */
  mainVersion: string
  /** origin/main có CHANGELOG.md. */
  mainHasChangelog: boolean
  remoteTagExists: boolean
  changelog: string
  notes: string
  /** Fragment còn lại trong changes/ (trừ README.md). */
  pendingFragments: string[]
  /** Tiêu đề các commit không phải merge của nhánh, cũ → mới. */
  branchSubjects: string[]
}

export const MAIN_MOVED =
  "follow the 'main moved' steps in docs/conventions/release-conventions.md " +
  '(revert the release commit, merge origin/main, rerun release)'

export function releaseCommitSubject(version: string): string {
  return `chore(release): ${version}`
}

export function checkRelease(input: CheckInput): string[] {
  const errors: string[] = []
  const v = input.packageVersion
  const { root, pkg } = input.lockVersions
  if (!isVersion(v) || root !== v || pkg !== v) {
    errors.push(
      `version mismatch or not X.Y.Z (package.json ${v}, package-lock.json ${root} / ${pkg}): ` +
        'run npm run release',
    )
  }
  if (
    input.mainHasChangelog &&
    isVersion(v) &&
    isVersion(input.mainVersion) &&
    compareVersions(v, input.mainVersion) <= 0
  ) {
    errors.push(
      `version ${v} is not higher than main (${input.mainVersion}): ` +
        "add a fragment and run release, or follow the 'main moved' steps",
    )
  }
  if (input.remoteTagExists) {
    errors.push(`tag v${v} already exists on the remote (another PR released ${v}): ${MAIN_MOVED}`)
  }
  if (!hasEntry(input.changelog, v)) {
    errors.push(`CHANGELOG.md has no "## ${v} — " entry: run npm run release`)
  }
  if (!hasEntry(input.notes, v)) {
    errors.push(`RELEASE_NOTES.md has no "## ${v} — " entry: run npm run release`)
  }
  if (input.pendingFragments.length > 0) {
    errors.push(
      `unreleased fragments in changes/: ${input.pendingFragments.join(', ')}: run npm run release`,
    )
  }
  const subject = releaseCommitSubject(v)
  const last = input.branchSubjects.at(-1)
  if (last !== subject) {
    if (input.branchSubjects.includes(subject)) {
      errors.push(
        `Commits after the release commit are not in CHANGELOG.md — revert the release commit, ` +
          `rerun release, commit again`,
      )
    } else {
      errors.push(`no "${subject}" commit at the end of the branch: commit the release`)
    }
  }
  return errors
}
