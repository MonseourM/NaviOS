# NaviCode J.1 Foundation Known Limitations

## Deliberately incomplete before full J.1
- Formatting remains intentionally narrow and is not a substitute for pinned Prettier parsers. CodeMirror provides language editing, syntax, search, folding, selections, and autocomplete infrastructure, not a full formatter for every language.
- JavaScript diagnostics use browser parsing and do not provide cross-file intelligence.
- Project-wide search, symbol navigation, and dependency-aware preview belong to J.2 and are not implemented.

## Validation limits
- Static and contract checks passed. Browser automation could not run because no Playwright browser executable is installed.
- Safari, iOS/iPadOS, Android, and physical-device behavior remain unverified.
- Preview is intentionally restrictive. Modules, workers, service workers, fetch, CORS-sensitive assets, and server-backed projects may not run.

## Existing baseline findings
- The accepted source contained macOS metadata files that caused its own canonical verifier to fail. They were removed from this build.
- The existing Phase GH contract reports missing player bridge and worker markers. NaviCode did not modify those subsystems.
