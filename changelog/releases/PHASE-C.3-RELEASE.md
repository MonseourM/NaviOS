# NaviOS Phase C.3 — interaction, import, and TV mode

Folder import in embedded Chromium now bypasses the NaviOS picker interception for the Player's `webkitdirectory` input, allowing Chromium to return every descendant file with its complete relative path. Persistent File System Access scanning remains recursive. Import processing yields every eight files to keep mobile/touch browsers responsive during larger batches.

Manual Next and Previous preserve the current playback intention: paused remains paused; playing continues playing. Number keys 0–9 seek to 0–90 percent. Left/Right seek five seconds; Shift+Left/Right seek thirty seconds. Shortcuts ignore editable controls.

Queue Visible uses the currently rendered, season-filtered rows, not the entire opened show.

TV mode hides resize gutters and shell panes, gives the video an unbordered full viewport, and places the existing transport bar in a compact bottom overlay. Focus outlines are constrained to controls.

Noncritical Player warnings fade after 6.5 seconds while retaining manual dismissal. Fullscreen and persistence failures are dispatched to the top-level NaviOS shell through both a direct event and same-origin postMessage so NaviStatus can receive iframe failures.
