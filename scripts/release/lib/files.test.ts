import { describe, expect, it } from 'vitest'
import { readLockVersions, setLockVersion, setPackageVersion } from './files.ts'

const pkg = '{\n  "name": "acc-manager",\n  "version": "0.0.1",\n  "deps": { "x": { "version": "9.9.9" } }\n}\n'
const lock =
  '{\n  "name": "acc-manager",\n  "version": "0.0.1",\n  "lockfileVersion": 3,\n  "packages": {\n    "": {\n      "name": "acc-manager",\n      "version": "0.0.1",\n      "dependencies": {}\n    },\n    "node_modules/x": {\n      "version": "9.9.9"\n    }\n  }\n}\n'

describe('version files', () => {
  it('changes only the version fields and keeps formatting', () => {
    expect(setPackageVersion(pkg, '0.1.0')).toBe(pkg.replace('"0.0.1"', '"0.1.0"'))
    const out = setLockVersion(lock, '0.1.0')
    expect(readLockVersions(out)).toEqual({ root: '0.1.0', pkg: '0.1.0' })
    expect(out).toContain('"version": "9.9.9"')
    expect(out.replace(/0\.1\.0/g, '0.0.1')).toBe(lock)
  })
})
