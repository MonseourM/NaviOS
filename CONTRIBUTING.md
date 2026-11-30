# Contributing to NaviOS

Thank you for improving NaviOS. Keep changes focused, preserve working behavior, and treat every filename, imported document, archive entry, cross-window message and remote response as untrusted.

## Before changing code

1. Read `README.md`, `AI_PROJECT_BRIEF.md`, `SECURITY.md`, and relevant docs under `docs/`.
2. Confirm whether the feature belongs to the official static Cloudflare profile or an optional connected fork.
3. Preserve purpose-specific limits: source media is not backup state; NaviComics is designed for enormous archives; document/state parsers remain tightly bounded.

## Local setup

```bash
python -m http.server 8080 --directory public
```

Open `http://127.0.0.1:8080`. Use Chrome or Edge for persistent-folder testing. Do not test service workers through `file://`.

## Required checks

```bash
npm run verify
find public -name '*.js' -not -path '*/vendor/*' -not -name '*.min.js' -print0 | xargs -0 -n1 node --check
python -m compileall -q remote services scripts
python scripts/verify-vendored-assets.py
```

Run every relevant test under `tests/`, especially security, import, large-file, backup and restore suites. Add a regression test for every repaired vulnerability or data-loss bug.

## Pull requests

- Explain behavior, compatibility and security impact.
- List manual browser tests actually completed.
- Update README/docs/changelog when behavior changes.
- Do not claim Cloudflare, permission-dialog, massive-file or dependency-advisory testing unless performed.
- Never commit real tokens, private data or proprietary test documents.

Security vulnerabilities must be reported privately according to `SECURITY.md`.
