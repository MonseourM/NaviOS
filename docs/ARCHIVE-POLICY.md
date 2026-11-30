# NaviOS Historical Build Archive Policy

Yes, keep the previous full builds. They are valuable for regression diagnosis, data-format recovery, visual history, provenance, and recovering behavior that was accidentally removed. Do not place dozens of multi-megabyte ZIP files in the main Git history: Git stores large binary revisions poorly, repository clones become bloated, and deleting them later does not remove them from history without rewriting the repository.

## Recommended structure

### GitHub Releases for meaningful milestones

Use a release/tag for builds that represent a stable stage, data-format change, major migration, or public milestone. Attach the original ZIP and a SHA-256 checksum file.

Suggested naming:

```text
v0.2026.11.21-stage4.6
v0.2026.11.22-security-hardening
v0.2026.11.22-final-docs
```

Each release should include:

- Build ZIP
- `SHA256SUMS.txt`
- Brief release notes
- Known compatibility/data migration notes
- Link to the relevant changelog or implementation document
- Whether the build is recommended, superseded, experimental, or known-broken

### Separate archival storage for every intermediate build

For every working bundle, use one of:

- A separate `navios-archive` GitHub repository using **Git LFS** for ZIPs
- An Internet Archive item if public permanence is desired
- Two independent local/external-drive copies
- A cloud object store if one becomes affordable

Keep at least two copies in separate locations. A single folder on one device is nostalgia with a countdown timer.

## What belongs in the main repository

Keep source, documentation, migration scripts, schemas, tests, small fixtures, release notes, and checksums. Do not commit generated full-build ZIPs, personal test media, large comic archives, user backups, browser storage exports, tokens, or proprietary documents.

## Suggested archive index

Maintain a CSV or Markdown table with:

- Filename
- Date
- Git commit/tag if known
- SHA-256
- Approximate size
- Major features
- Data/schema versions
- Status: stable / experimental / broken / superseded
- Notes about migration or known regressions

Never delete the only copy of a historical build merely because a newer one works today. Keep clearly marked known-broken builds only when the build is useful for reproducing an issue or understanding history.
