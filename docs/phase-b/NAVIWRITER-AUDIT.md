# Phase B NaviWriter audit

## Confirmed and corrected
- B-001 P2: primary modules could inherit transparent backgrounds. Added consistent opaque module surfaces without redesigning layout.
- B-002 P2: export-preview/modal content could overflow, collide, or compress controls. Added bounded modal sizing, responsive grids, content wrapping and media constraints.
- B-003 P2: mobile Documents panel had inconsistent outer padding, control gaps and card spacing. Normalized sticky controls, search row, list gutters, card widths and safe-area padding.
- A-001 follow-up: Workspace Status now uses a stable dock slot and recalculates panel placement from the dock geometry.

## Static audit findings to monitor at runtime
- NaviWriter contains multiple layered style sheets and extensive late cascade overrides. Phase B uses one last-loaded stabilization sheet to make ownership explicit rather than mutating historical rules throughout `app.css`.
- All NaviWriter JavaScript files pass syntax checking.
- All entry-document local assets exist.
- Interaction-only cases in the implementation roadmap remain unverified until reproduced in a target browser: concurrent copies, rename during autosave, delete-active-document, workspace switch during save, snapshot restore with dirty edits, export interruption, object-URL restoration, and undo reset behavior.

## Phase B.1 visual regression corrections
- B-004 P1: export-order hierarchy rows were simultaneously controlled by legacy card and tree rules, producing overlapping titles, numbering and rails. Replaced with one explicit three-column tree layout while retaining document order and hierarchy depth.
- B-005 P2: the Documents count wrapped below Expand/Collapse. Header actions are now a non-wrapping row with a fixed-size count.
- B-006 P2: an intermediate NaviOS window width produced unstable side-pane/editor proportions. Added a bounded mid-size layout and horizontal toolbar scrolling.
- A-001 follow-up: removed Workspace Status as an extra dock item; the status control now uses the existing system button and the capability panel anchors to that stable control.
