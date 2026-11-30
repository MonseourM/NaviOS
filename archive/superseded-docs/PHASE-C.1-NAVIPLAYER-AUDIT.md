# Phase C.1 NaviPlayer Audit

## Scope and method

This is a source-level and contract audit of NaviPlayer Pro 12.16.0 against the Phase C checklist in `NaviOS _Implementation_Phases.md`. Every NaviPlayer JavaScript module was syntax-checked, persistence and media-source paths were traced, all object-URL creation sites were reviewed, and existing documentation/test evidence was compared with current code. This environment did not provide a browser executable or physical mobile hardware, so codec, real playback, fullscreen, quota, and multi-gigabyte stress results remain explicitly unverified rather than invented.

Severity: P0 data loss/corruption/app launch failure; P1 blocked or unrecoverable workflow; P2 visible workaround bug; P3 visual defect; P4 enhancement.

## Confirmed defects

### C1-01 — P1: short videos can become watched almost immediately
`watch-progress.js` marks video watched when either 90% is complete or no more than 120 seconds remain. Any video shorter than two minutes satisfies the second condition at position 0, and a five-minute video becomes watched with two minutes still remaining. Recommended rule: require meaningful progress and use a bounded tail threshold such as `ratio >= .9 || (duration >= 600 && remaining <= 120)`.

### C1-02 — P2: watch progress can fail to flush on lifecycle transitions
Progress saves at five-second intervals, but the module itself has no `pagehide`, `visibilitychange`, `pause`, or `beforeunload` flush. Closing/reloading shortly after seeking or within the save window can lose the latest position. Add a forced save on pause, ended, pagehide, and transition to hidden.

### C1-03 — P2: waveform controls accumulate listeners across mounts
`mountWaveform()` attaches fresh click listeners to `waveZoomIn`, `waveZoomOut`, `waveFit`, and `waveFollow` on every mount. The timer eventually stops when its canvas disconnects, but button listeners survive and retain old canvas/media closures. Repeated track changes can make one click execute multiple stale handlers. Use one controller per mount with `AbortController`, or assign `onclick` handlers and abort during unmount.

### C1-04 — P2: waveform decoding scales poorly for large files
The waveform path reads and decodes the entire local media file with `AudioContext.decodeAudioData`, then calculates 1,200 peaks. Large podcasts, audiobooks, and video containers can cause major memory spikes or decode failures. Gate by size/duration, permit cancellation, and prefer chunked/worker analysis or a stored waveform cache.

### C1-05 — P2: caption language is hard-coded to English
Imported caption tracks always set `srclang='en'`, regardless of filename or user selection. This is incorrect for non-English subtitles and damages accessibility semantics. Infer common language tags from filenames and expose an editable language field.

### C1-06 — P2: caption object URL has incomplete lifecycle coverage
The active caption URL is revoked when replacing captions and through a `beforeunload` cleanup, but route/tool teardown and embedded app destruction are not guaranteed to trigger `beforeunload`. Revoke when the active video changes, when captions are removed, and when NaviPlayer unmounts.

### C1-07 — P2: persistence errors are frequently reduced to booleans or warnings
`saveSetting()` catches quota/storage exceptions, logs a warning, and returns `false`. Several callers do not surface that failure. A user can reasonably believe queue/settings state persisted when quota or privacy mode rejected it. Route failures into NaviStatus and a visible nonmodal Player warning with the affected state key.

### C1-08 — P2: persistent-folder support is browser and embedding dependent
The File System Access path correctly reports unsupported/reconnect states, but persistence is unavailable in browsers or embedded contexts without handle support. Phase C requires explicit source classes. The current experience should consistently label each item as Stored inside NaviOS, Linked for this session, Remote stream, or Unavailable source rather than relying on library-level connection text.

### C1-09 — P2: removed NaviOS Files sources can leave durable metadata without playable bytes
The Player bridge stores/reconnects NaviOS file IDs, while deletion/trash in Files can invalidate the source. Metadata, playlists, likes, resume data, and queue entries can outlive source access. This needs a deterministic unavailable-source state plus Locate, Restore from Trash, Remove reference, and Keep metadata actions.

### C1-10 — P2: HLS support is not self-contained
Network-dependent HLS startup was removed, and browser-native HLS support varies. `.m3u8` streams can therefore work in Safari but fail in Chromium/Firefox without a bundled HLS implementation. Bundle a pinned local `hls.js` build or explicitly report browser-native-only support.

### C1-11 — P3: fullscreen handling is standards-only
Fullscreen state listens to `fullscreenchange` and uses `document.fullscreenElement`/`requestFullscreen`. No WebKit-prefixed fallback was found. Modern iOS behavior and video-element fullscreen require targeted Safari testing and potentially `webkitEnterFullscreen` handling.

### C1-12 — P3: duplicate filenames remain an identity-risk area
The code has stable-media-key migration and deduplication logic, but Phase C’s duplicate-name scenario lacks an executable regression contract proving two same-name files with different directories, sizes, or modification times remain distinct through queue, playlist, resume, and reconnect operations.

## Areas not yet proven

The following Phase C requirements still need browser fixtures or physical-device coverage: one genuinely large import; multi-file import cancellation; malformed/unsupported MIME rejection; missing and corrupt metadata; corrupt/high-resolution artwork; queue mutation during playback; repeat/shuffle across reload; background playback and visibility throttling; persisted volume/rate; audio-only/video-only edge codecs; iOS/Android fullscreen; Files deletion/trash restore; and deliberate IndexedDB/quota exhaustion.

## Recommended repair order

1. Fix watch-state correctness and lifecycle flushing.
2. Add source-state classification and unavailable-source recovery actions through the central NaviOS file broker.
3. Add abortable waveform lifecycle and large-file safeguards.
4. Surface persistence/quota failures in the UI and NaviStatus.
5. Build deterministic Phase C fixtures for duplicate names, malformed metadata/artwork, queue mutation, reload, source deletion, and quota failure.
6. Run the media matrix in Chromium, Firefox, Safari, iOS Safari, and Android Chrome before calling Phase C stable.
