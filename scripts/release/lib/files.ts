// Ghi version vào package.json / package-lock.json, giữ nguyên định dạng còn lại.

export function readPackageVersion(text: string): string {
  const v: unknown = (JSON.parse(text) as { version?: unknown }).version
  if (typeof v !== 'string') throw new Error('package.json has no "version"')
  return v
}

export function readLockVersions(text: string): { root: string; pkg: string } {
  const lock = JSON.parse(text) as { version?: unknown; packages?: Record<string, { version?: unknown }> }
  return { root: String(lock.version), pkg: String(lock.packages?.['']?.version) }
}

export function setPackageVersion(text: string, version: string): string {
  const out = text.replace(/^(\s*"version":\s*")[^"]*(")/m, `$1${version}$2`)
  if (readPackageVersion(out) !== version) throw new Error('could not set version in package.json')
  return out
}

export function setLockVersion(text: string, version: string): string {
  let out = text.replace(/^(\s{2}"version":\s*")[^"]*(")/m, `$1${version}$2`)
  out = out.replace(/("packages":\s*\{\s*"":\s*\{[^{}]*?"version":\s*")[^"]*(")/, `$1${version}$2`)
  const v = readLockVersions(out)
  if (v.root !== version || v.pkg !== version) {
    throw new Error('could not set version in package-lock.json')
  }
  return out
}
