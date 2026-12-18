---
bump: minor
---

## User

- Màn "Có gì mới" giờ hiện đủ thay đổi của mọi bản bạn chưa xem, không chỉ bản mới nhất.
- Bản cập nhật trên GitHub chỉ ra khi có tính năng mới hoặc khi có bản sửa lỗi gấp, nên bạn ít phải cập nhật hơn; ghi chú cập nhật gộp đủ các thay đổi từ lần trước.

## Developer

- release.yml: tag every version, but build and publish a GitHub Release only for a minor/major bump over the latest published Release, a patch whose CHANGELOG entry has `Release: urgent`, or a manual workflow_dispatch run
- Fragment front matter accepts `release: true|false`; `npm run release` writes `Release: urgent` into the CHANGELOG entry
- New `npm run release:should-publish` (scripts/release/lib/publish.ts) and `release:notes -- <v> --since <v>` merging notes of all versions since the last Release
- src/shared/release-notes.ts: `collectNotes` and shared `NO_USER_CHANGES`; WhatsNewStore merges notes since the last version shown
- Docs: release-conventions §1/§4/§5/§6, changes/README, quy-dinh-git, quyet-dinh, ke-hoach
