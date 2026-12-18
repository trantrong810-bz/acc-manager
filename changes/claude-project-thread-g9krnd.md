---
bump: minor
---

## User

## Developer

- Add the fragment-based release process: `npm run release` (scripts/release/release.ts) bumps package.json and package-lock.json from origin/main by the highest fragment bump and prepends entries to CHANGELOG.md and RELEASE_NOTES.md; `--set-version` only for the first release
- Add `npm run release:check` (CI on every PR: version sync and X.Y.Z, higher than main, tag not taken, entries present, no pending fragments, release commit last) and `npm run release:notes -- <version>`
- Pure logic in scripts/release/lib with Vitest tests; git and file IO in scripts/release/git.ts; scripts run with tsx
- CI checks out the PR head with full history and runs release:check and release:notes on pull requests
- Merge PRs with a merge commit; conventions in docs/conventions/release-conventions.md and changes/README.md; ChatGPT now writes only the fragment "## User" section (docs/prompts/fragment-user-chatgpt.md)
- Convert the 0.0.1 headings of CHANGELOG.md and RELEASE_NOTES.md to "## 0.0.1 — 2026-12-18"
- Next: R2 adds electron-builder and .github/workflows/release.yml (tag, Windows build, GitHub Release); R3 adds the update dialog and the "Có gì mới" screen
