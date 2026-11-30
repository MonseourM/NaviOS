# NaviOS Phase D.1 — NaviCamera redesign

Phase D begins the bounded NaviCamera redesign specified in `NaviOS _Implementation_Phases.md`. The existing capture engine, filters, timers, burst/interval/document modes, hardware controls, and NaviOS Files storage remain intact. A new presentation and display-capture layer organizes the app around preview, capture controls, modes/settings, and recent captures.

Desktop uses a large centered preview, bottom mode/capture bars, settings popover, and collapsible recent-capture side strip. Mobile uses a full-bleed preview, safe-area-aware thumb controls, settings sheet, compact recent strip, and landscape orientation placement.

Screenshot and screen-recording modes use `getDisplayMedia`; screenshots save as PNG and recordings as browser-supported WebM through `MediaRecorder`. Captures save to Files / Camera and appear in the current-session recent strip. Display streams always stop after screenshot, user cancellation, browser share termination, or recording completion.

Visible state cards cover permission not requested, permission denied, no camera, no microphone, camera in use, initializing, ready, recording, capture processing, and storage failure. Capture failures are forwarded to NaviStatus.
