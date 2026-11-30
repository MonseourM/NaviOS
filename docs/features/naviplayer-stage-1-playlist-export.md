# NaviPlayer Stage 1: Export All Playlists

The Data, Backup & Maintenance tool now includes **Export All Playlists**. It creates `NaviPlayer Playlists YYYY-MM-DD.zip` with a `playlists/` directory, `playlists-manifest.json`, and `export-report.txt`.

The operation is read-only. It preserves playlist order, duplicate playlists, local track keys, relative paths, unresolved imported paths, remote streams, tags, and playlist playback settings. Exported playlist filenames normalize Unicode to NFC, replace only filesystem-invalid characters, and gain deterministic numeric suffixes if sanitized names collide.

No existing data or maintenance control was removed. Stage 1 does not add custom category exports, full NaviPlayer backup, validation, or restore.
