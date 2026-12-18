// Phiên bản SemVer dạng X.Y.Z (không prerelease/build: NSIS và electron-updater cần dạng này).

export type Bump = 'major' | 'minor' | 'patch'
export const BUMPS: readonly Bump[] = ['patch', 'minor', 'major']

const VERSION = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/

export function isVersion(v: string): boolean {
  return VERSION.test(v)
}

export function parseVersion(v: string): [number, number, number] {
  const m = VERSION.exec(v)
  if (!m) throw new Error(`invalid version "${v}": use X.Y.Z (no prerelease or build suffix)`)
  return [Number(m[1]), Number(m[2]), Number(m[3])]
}

/** >0 nếu a mới hơn b, <0 nếu cũ hơn, 0 nếu bằng. */
export function compareVersions(a: string, b: string): number {
  const x = parseVersion(a)
  const y = parseVersion(b)
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i]! - y[i]!
  return 0
}

export function bumpVersion(base: string, level: Bump): string {
  const [major, minor, patch] = parseVersion(base)
  if (level === 'major') return `${major + 1}.0.0`
  if (level === 'minor') return `${major}.${minor + 1}.0`
  return `${major}.${minor}.${patch + 1}`
}

/** Mức cao nhất: major > minor > patch. */
export function highestBump(levels: Bump[]): Bump {
  if (levels.length === 0) throw new Error('no bump levels')
  return levels.reduce((a, b) => (BUMPS.indexOf(b) > BUMPS.indexOf(a) ? b : a))
}
