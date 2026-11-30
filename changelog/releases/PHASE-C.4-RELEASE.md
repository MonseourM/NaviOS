# NaviOS Phase C.4 — HLS and expanded-video correction

NaviPlayer now vendors `hls.js` 1.6.13 locally under `vendor/hls`, with the Apache-2.0 license and pin record. No CDN is used. The pinned engine loads before the Player module, handles Chromium/Firefox Media Source playback, uses a worker, recovers fatal network/media errors where possible, and is destroyed by the existing source teardown. Safari retains native HLS fallback. Video HLS streams attach to the video element rather than the audio element.

The supplied screenshot was expanded-video mode, not TV mode. C.3 only corrected `.tvMode`; C.4 applies the corrected viewing shell to both `.expandedVideo` and `.tvMode`. Both hide left/right gutters and pseudo-elements, remove video borders/outlines, fill the viewport, and pin the existing compact transport to the bottom.

Keyboard seeking now runs in capture phase, recognizes top-row and numpad digits through `event.code`, explicitly maps 0 to time zero, chooses the video element whenever video mode is active, and emits `timeupdate` after seeking.

The top-level diagnostics collector now accepts `navios-app-error` events and same-origin messages, deduplicates the dual transport, stores Player fullscreen/persistence/HLS errors in recent errors, and notifies an open NaviStatus window to refresh immediately.
