# NaviPlayer Stage 4.3: Status History and tool-window repair

Status History is a draggable Tools window fed by the existing central `status()` path. It keeps 100 in memory, persists up to 50 and 256 KiB, coalesces identical messages within two seconds, and supports search, severity filtering, pause/resume, copy, clear, and JSON export.

The shared tool-window geometry now clamps to the viewport, uses 340×240 desktop minimums, a 26 px resize target, suppresses persistence churn while actively resizing, recovers windows after viewport changes, and saves rectangles only when manipulation ends. Below 700 px, freeform resize is disabled and windows become safe-area-aware bounded sheets.
