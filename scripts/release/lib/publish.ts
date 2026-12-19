// Quyết định có đăng GitHub Release cho một version không (docs/conventions/release-conventions.md mục 4).
import { hasUrgentMark } from './changelog.ts'
import { compareVersions, isVersion, parseVersion } from './version.ts'

export interface PublishInput {
  /** Version vừa merge vào main. */
  version: string
  /** Version của GitHub Release gần nhất đã đăng (không tính draft/prerelease), null nếu chưa có. */
  lastReleased: string | null
  /** CHANGELOG.md của commit đang xét. */
  changelog: string
}

export interface PublishDecision {
  publish: boolean
  reason: string
}

/**
 * Đăng khi: chưa có Release nào; hoặc tăng major/minor so với Release gần nhất; hoặc bản patch có
 * dòng `Release: urgent` (fragment `release: true`). Bản patch thường chỉ gắn tag.
 * Chạy tay (workflow_dispatch) luôn đăng, không qua hàm này.
 */
export function decidePublish(input: PublishInput): PublishDecision {
  const { version, lastReleased } = input
  if (lastReleased === null) return { publish: true, reason: 'no GitHub Release yet' }
  if (compareVersions(version, lastReleased) <= 0) {
    return { publish: false, reason: `${version} is not newer than the last Release ${lastReleased}` }
  }
  const [major, minor] = parseVersion(version)
  const [lastMajor, lastMinor] = parseVersion(lastReleased)
  if (major !== lastMajor || minor !== lastMinor) {
    return { publish: true, reason: `minor or major bump since ${lastReleased}` }
  }
  if (hasUrgentMark(input.changelog, version)) {
    return { publish: true, reason: 'patch marked "release: true" (urgent fix)' }
  }
  return { publish: false, reason: `patch since ${lastReleased}: tag only, no Release` }
}

/** Bản cao nhất thấp hơn `version` trong danh sách tag Release (bỏ "v" đầu, bỏ tên không phải X.Y.Z). */
export function lastReleasedBefore(version: string, tags: string[]): string | null {
  let best: string | null = null
  for (const tag of tags) {
    const v = tag.trim().replace(/^v/, '')
    if (!isVersion(v) || compareVersions(v, version) >= 0) continue
    if (best === null || compareVersions(v, best) > 0) best = v
  }
  return best
}
