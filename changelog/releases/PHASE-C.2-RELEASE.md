# NaviOS Phase C.2 — NaviPlayer reliability

Phase C.2 repairs the audited NaviPlayer reliability defects without redesigning the application.

- Watched state now requires 90% completion, or for videos at least 10 minutes long, at least 60 seconds played with no more than 120 seconds remaining.
- Position is force-flushed on pause, ended, emptied/source transition, backgrounding, page hide, and teardown.
- Waveform mounts are abortable; prior listeners and timers are removed. Files above 96 MB skip full decode with a compact explanation.
- Caption language is inferred from common filename language tags; object URLs and track elements are cleaned on replacement, page hide, and embedded teardown.
- Storage failures emit a compact 11 px nonmodal warning and a NaviOS app-error event for NaviStatus.
- Items receive one of four source states: Stored inside NaviOS, Linked for this session, Remote stream, or Unavailable source. Unavailable playback is blocked rather than presented as playable.
- HLS selects a bundled `window.Hls` engine when present, falls back to browser-native HLS, and otherwise reports a deterministic unsupported state. No CDN dependency was introduced.
- Duplicate-name fixtures verify distinct queue, playlist, and resume identities.
- Fullscreen now includes standard, WebKit container, and iOS video-element fallbacks.

UI additions are limited to a compact, dismissible 11 px warning with a 22 px close control. Existing layouts and primary controls are unchanged.
