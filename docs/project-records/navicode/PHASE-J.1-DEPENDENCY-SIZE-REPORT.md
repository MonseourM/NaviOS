# NaviCode J.1 Foundation Dependency and Size Report

## Dependencies
No third-party runtime dependency was added. NaviCode currently uses browser APIs and existing NaviOS APIs only. `THIRD-PARTY-NOTICES.md`, `LICENSES/`, and `SBOM.cdx.json` require no dependency entry for this review build.

CodeMirror 6 remains a required dependency for full J.1 but is not present in this build. It must be pinned, locally bundled, licensed, checksummed, and recorded before full acceptance.

## Added runtime files
- `public/apps/navicode/index.html`
- `public/apps/navicode/navicode.css`
- `public/apps/navicode/navicode.js`

The three NaviCode runtime files total approximately 31 KB uncompressed. Shell registration and offline-cache changes add less than 2 KB.

## Measured review-build totals
- Project files: 658
- Unpacked project bytes: 30756925
- NaviCode runtime bytes: 30762
