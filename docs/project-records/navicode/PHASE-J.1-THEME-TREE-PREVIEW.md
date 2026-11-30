# NaviCode theme, file tree, and split preview repair

- CodeMirror gutters, line numbers, active lines, selections, cursor, panels, tabs, file tree, and status surfaces now use NaviOS color variables instead of CodeMirror's bright defaults.
- NaviCode copies the active NaviOS theme variables at startup and reacts to theme/settings events and parent theme attribute changes.
- File tree rendering is scoped to the active Live Workspace while retaining protected NaviFS roots. It no longer calls the workspace-sensitive `NaviFS.refresh()` path from NaviCode.
- Folder creation resolves the active document folder first, then Documents, then a writable active-workspace root. Locked workspaces receive a direct explanation.
- Preview is now a closable left/right editor split. On compact screens it becomes a top/bottom split. The preview edge is browser-resizable and no longer opens a modal dialog.
