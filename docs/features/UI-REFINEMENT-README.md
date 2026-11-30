# NaviOS UI refinement build

This is a substantial partial implementation of the requested refinement list, not a claim that every requested feature is complete. The original project structure and optional backends are preserved. New controls are in Settings > Desktop, apps & accounts.

## Implemented

- Embedded NaviWriter/NaviPlayer: hide the shell Navigator and Text/Visual toolbar; remove versions from the Navispace header while retaining Settings version inventory.
- NaviPlayer: invalidate visible rows when repainting, force immediate sort repaint, and replace the song ellipsis playlist-only menu with Play, Play next, Add to playlist, Like and Metadata actions. The playlist submenu stays open rather than being dismissed by the originating click.
- Windows: hover snapping menu, keyboard ArrowDown access on maximize, halves and four corner targets, rounded tiled corners, viewport clamping and narrow-screen full-window fallback. Utility windows hide their redundant inner close button.
- Navigator: up to four tab panes in grid, rows or columns; pointer and keyboard resizing; chooser for existing/new tabs; page zoom; icon profile switcher; bookmarks-bar and auto-hide preferences; sidebar library panel; grouped menu headings; start-page customization positioned bottom-right.
- Dock: correct both side-axis layouts, scroll overflowing app icons, configurable horizontal length and full-width shelf style. Existing dock ordering is preserved.
- Desktop: app/file shortcuts, draggable positioning, dragging shortcuts onto dock, shortcut context actions, Files context-menu pinning and supported Open in choices.
- Camera: primary capture controls stay visible; device/resolution/timer/microphone settings collapse separately. Prevent the older compact-toolbar wrapper from hiding these primary controls.
- Gallery: local image thumbnails, search, refresh, selected-image preview and wallpaper action. Image editing uses existing Files tools.
- NaviNotes: multiple notes, titles, local autosave, text-file copies, find/replace, wrapping, font-size cycling, word/character/line status.
- NaviDate: month navigation, daily notes, review checkboxes, ratings and journal export. Clock opens NaviDate. Volume opens a dedicated general-volume utility.
- Tote: separate draggable window listing recent/starred/Tote files with open and dock-pin actions.
- Settings: persistent new preferences, control/text scaling, Navigator color/theme preferences, four desktops, local account management.
- Accounts: default administrator, users and guests, account switching, password verifiers using salted PBKDF2-SHA256, create/disable/remove/password controls, admin checks. Notes and daily journals use account-specific preference keys. Remote sessions stop and the existing vault locks when switching accounts.
- NaviBypass: define the missing NaviUtil alias responsible for the local U-is-not-defined path.
- Theme: themed scrollbars, shell accent usage and origin/source-checked theme/volume messages to bundled app frames.
- Offline: cache revision updated and new modules added to the shell asset list.

## Partial, deferred and important limitations

- App modals are still contained by their iframe. Moving live modal DOM into the shell was not implemented because it risks breaking focus, event routing and document ownership. This request is deferred.
- Passwords are local UI sign-in checks, NOT full storage encryption or secure account isolation. Browser developer tools can bypass UI checks. Default admin has no password until set. Initial startup uses the default account. Guests have persistent local notes, not automatic session erasure. Existing vault encryption is retained; shared Files and app databases are not newly encrypted.
- Navigator sidebar is a local library panel, not full Opera/Vivaldi parity. Menu grouping is incremental rather than a complete Chrome menu clone. Navigator background is a color, not a separate image wallpaper. Theme relay does not guarantee every bundled app surface follows the shell.
- System scaling affects text and controls, not physical display resolution. New preference persistence is implemented, but no blanket migration of every session-only setting was attempted. Live tokens and privileged sessions should remain ephemeral.
- Desktops separate currently open windows. Desktop choice persists, but window-to-desktop assignments and split groups are not restored across reload. Desktop shortcuts are shared across desktops.
- Grid has independent row/column dividers. Row/column layouts resize the first pane against the remaining panes; arbitrary individual pane sizing is not implemented.
- NaviDate is a daily journal/review calendar, not a scheduling/calendar-sync service. No recurring events, reminders or external calendar sync. NaviNotes is a lightweight editor, not complete Windows Notepad parity.
- Tote and Gallery are lightweight initial apps. Files Open in/pin handlers are implemented but full cross-format import/export regression was not completed.
- No full security audit, penetration test, external NaviBypass relay test, or hardware camera/audio validation was performed. Fixing the local U alias does not establish that every external bypass error is resolved.
- Header cleanup applies to the NaviOS shell integration; a comprehensive audit of all internal bundled-app About/version displays and every Phase label was not completed.
- Pin dragging, bookmarks data variants, sidebar interactions, all theme combinations and all filter modes still need broader user-device validation.

## Tests actually run

Automated headless Chromium served from a local HTTP test server, with service workers blocked for UI tests. Camera tests used Chromium's fake camera, not real hardware. NaviPlayer tests used two synthetic metadata/file fixtures to verify ordering and menus, not audio playback quality.

- Startup and simultaneous browser/writer/player/notes/date/gallery windows: no captured page errors.
- Four visible Navigator panes; grid, row and column geometry; close one pane; chooser creates a replacement tab.
- Pointer dragging of both grid dividers changed layout percentages.
- Window bounds at 1440x1000, 1280x720, 800x600 and 375x740 stayed inside viewport for tested windows.
- Hover maximize menu appeared; corner snapping retained 16px rounded corners.
- Left/right/top/bottom dock geometry and app-list containment tested after fixing selector/transition issues.
- Notes and daily-review data persisted to local preferences.
- Desktop pin survived reload; dock-length preference survived reload.
- Camera start/photo/stop passed with fake camera and photo saved to Files.
- Volume utility updated the stored general volume.
- Guest creation/switching and non-admin creation denial passed; PBKDF2 verifier returned deterministic expected-length output.
- NaviPlayer Title A-Z immediately reordered the synthetic rows; ellipsis opened the action menu and Add to playlist opened its submenu.
- Final successful UI regression captured no page errors before or after reload.
- Node syntax checks passed for 13 changed JavaScript files before the final small Gallery/offline corrections; final syntax checks included below.

Raw test scripts, JSON geometry results and logs are in refinement-tests/. Earlier failed attempts were corrected during development; included final logs are the successful runs. This is targeted regression coverage, not exhaustive testing.

## Deployment

Use the same hosting workflow as the original build and keep the public/ directory together. Back up the current project and browser data before replacement. Preserve the existing website origin to retain its browser-local data. The archive does not include personal test data or a node_modules directory.
