# Known limitations
- Presets validate static/structural evidence and hashes. Media behavior, OCR workers, responsive rendering, persistence behavior, and app launch still require rendered browser smoke tests.
- Recovery checkpoints currently preserve bounded workspace identity/path/hash metadata. Full Blob restoration continues through saved NaviPack workspaces; recovery does not duplicate multi-gigabyte Blob content.
- The build log is session-bounded to 200 entries. Build-history metadata persists in IndexedDB.
- Browser automation and physical-device validation were unavailable in this environment.
