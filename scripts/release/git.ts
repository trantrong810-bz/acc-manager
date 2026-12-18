// Phần git/IO của script release (logic thuần ở lib/).
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Commit } from './lib/changelog.ts'

export const MAIN = 'origin/main'
export const CHANGES_DIR = 'changes'

export function git(args: string[]): string {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

export function refExists(ref: string): boolean {
  try {
    git(['rev-parse', '--verify', '--quiet', `${ref}^{commit}`])
    return true
  } catch {
    return false
  }
}

export function requireMain(): void {
  if (!refExists(MAIN)) {
    console.error(`${MAIN} not found: run git fetch origin first`)
    process.exit(1)
  }
}

/** Nội dung file ở một ref, hoặc null nếu không có. */
export function showFile(ref: string, path: string): string | null {
  try {
    return execFileSync('git', ['show', `${ref}:${path}`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 64 * 1024 * 1024,
    })
  } catch {
    return null
  }
}

/** Commit không phải merge của nhánh (từ merge-base với main tới HEAD), cũ → mới. */
export function branchCommits(): Commit[] {
  const base = git(['merge-base', MAIN, 'HEAD'])
  const out = git(['log', '--no-merges', '--reverse', '--format=%h%x09%s', `${base}..HEAD`])
  if (!out) return []
  return out.split('\n').map((line) => {
    const [hash, ...rest] = line.split('\t')
    return { hash: hash!, subject: rest.join('\t') }
  })
}

export function remoteTagExists(tag: string): boolean {
  return git(['ls-remote', '--tags', 'origin', `refs/tags/${tag}`]).length > 0
}

export function fragmentFiles(): string[] {
  if (!existsSync(CHANGES_DIR)) return []
  return readdirSync(CHANGES_DIR)
    .filter((f) => f.endsWith('.md') && f.toLowerCase() !== 'readme.md')
    .sort()
}

export function readText(path: string): string {
  return readFileSync(path, 'utf8')
}

export function changesPath(file: string): string {
  return join(CHANGES_DIR, file)
}
