# NaviOS Canonical Project

`public/` is the single editable frontend source. The backend-ready variant supplied the baseline. Optional connected services remain in their original top-level folders.

## Validate
```bash
python3 scripts/verify-project.py
```

## Generate both releases
```bash
python3 scripts/build-releases.py
```

Generated artifacts appear under `release/` and are ignored by Git. Do not edit generated release folders; edit `public/` or the relevant service source instead.

See `CHANGELOG-MERGE.md` and `docs/frontend-merge-manifest.json` for the complete merge decision record.
