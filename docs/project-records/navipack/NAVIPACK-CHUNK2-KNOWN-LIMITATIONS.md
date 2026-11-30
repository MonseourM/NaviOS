# Known limitations
- Folder picking uses `webkitdirectory`; retaining and reopening a File System Access directory handle is deferred because support and permission persistence vary by browser.
- The workspace Blob store uses IndexedDB in Chunk 2. OPFS streaming and multi-gigabyte safeguards remain Chunk 9 work.
- Undo covers rename/move and delete in this review build; edits and intake are persisted through workspace snapshots rather than a full operation journal.
- ZIP is read-only intake here. ZIP mutation belongs to Chunk 8.
- Rendered browser/device automation was unavailable because no Playwright browser executable is installed.
