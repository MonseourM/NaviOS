# NaviCode J.1 Foundation Review Build

This review build now integrates the supplied, pinned CodeMirror 6 offline bundle. It remains a review build until rendered browser and physical-device validation is completed.

## Implemented
- First-class NaviCode launcher registration at `navi://code`.
- Integrated first-party application frame following the existing NaviWriter/NaviPlayer boundary.
- NaviOS Files tree using stable file IDs.
- Text-file tabs, dirty/saving/failure indicators, local save, File Broker import and download export.
- Bounded autosave and up to 20 recovery checkpoints.
- Current-file find/replace with case, whole-word, and regex controls.
- JSON, XML, JavaScript, and basic HTML diagnostics.
- JSON, markup, and basic CSS formatting.
- Responsive mobile file drawer and compact toolbars.
- Restrictive preview iframe using `sandbox="allow-scripts"` without same-origin privileges.
- Service-worker pre-cache entries for all NaviCode runtime assets.
- Local-only runtime with no CDN or network dependency.

## Preserved architecture
The existing shell, window manager, NaviFS, File Broker, NaviStatus event boundary, Settings title-bar list, and service-worker model were extended rather than replaced.
