# Phase A baseline audit

## Scope
NaviOS shell; window manager; Files/storage; accounts/workspaces; NaviWriter; NaviPlayer; NaviCamera; NaviTote; Settings; NaviGate; static profile; connected profile.

## Implemented harness
- Structured P0-P4 audit register.
- Static asset/reference verification.
- JavaScript syntax verification for Phase A additions.
- Runtime capture of application errors and unhandled promise rejections.
- Runtime capture channel for rejected imports through `navios-import-rejected`.
- Exportable JSON diagnostic snapshot through `NaviPhaseA.download()`.
- Diagnostics include profile, origin, viewport, internal desktop size, IndexedDB, storage estimate, service-worker status, backend capability snapshot, recent errors, and rejected imports.

## Limits
Static inspection cannot establish interaction behavior, camera permissions, codec support, persistence across browser restarts, or public backend compatibility. Those rows should remain Monitoring or Unverified until reproduced in a target browser.
