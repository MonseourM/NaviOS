# NaviCode startup, preview splitter, and Files synchronization repair

- Removed the stale `#previewDialog` event binding left behind when modal preview was replaced. That null access aborted `bind()` and prevented later event subscriptions, including NaviFS change handling.
- Added defensive optional bindings for secondary controls and wrapped the NaviFS change callback so the Event object is never mistaken for a forced refresh flag.
- Replaced CSS native resizing with a bounded pointer-capture splitter following the interaction pattern used by NaviWriter. Desktop dragging calculates preview width inward from the workbench's right edge; compact dragging calculates height upward from the bottom edge. Size is clamped and persisted.
- New files are now created immediately in NaviFS, opened in NaviCode, and shown in the Files tree. Unsaved text remains session-protected, while the file identity itself is durable from creation.
- Folder creation waits one animation frame for the NaviFS cache event and verifies the created ID is visible before reporting success.
