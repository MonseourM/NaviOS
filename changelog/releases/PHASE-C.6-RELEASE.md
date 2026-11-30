# NaviOS Phase C.6 — definitive TV transport and NaviStatus ingestion

The TV-mode stylesheet is now a separate asset loaded after every NaviPlayer stylesheet, including responsive, theme, shell-layout, surface-control, and bundled-mobile sheets. It hard-pins the footer transport to the bottom with an explicit inset and maximal application z-index, while reserving 86 px beneath the video. All known gutter IDs, suffix-matched gutters, classes, and pseudo-elements are suppressed.

NaviPlayer now writes each reported application failure directly into the shared session diagnostic store before signalling the shell by both direct event and postMessage. NaviStatus re-reads and merges that store every time a report is collected, rather than only during diagnostics-module startup. New errors therefore replace the Last application error card and remain present when NaviStatus opens later in the session.
