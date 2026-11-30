# NaviCode tree, completion, and scrollbar hardening

- Replaced the invalid `NaviFS.children(null)` root lookup. Workspace hardening requires `children()` to receive a visible folder ID and deliberately throws for null. NaviCode now consumes the supported, active-workspace-filtered `NaviFS.all()` result and reconstructs the hierarchy by parent ID without crossing workspace boundaries.
- Silent autosave no longer calls `renderDocs()`. Recreating CodeMirror's document and language compartment during an active completion session dismissed autocomplete before the user could choose a result. Autosave now updates tab/status chrome in place while preserving editor selection, completion, history, and scroll state.
- Themed CodeMirror autocomplete tooltips, selected items, matched text, details, completion information, search panels, and tooltip borders.
- Added NaviOS-variable scrollbar styling for Firefox and WebKit/Blink surfaces, including editor, tabs, Files tree, preview console, tooltip results, tracks, thumbs, corners, and hover states.
