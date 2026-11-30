# NaviPlayer Stage 3: Versioned full backup

Data, Backup & Maintenance now offers **Create Full NaviPlayer Backup**. The read-only operation creates `NaviPlayer Backup YYYY-MM-DD HH-mm.npbackup.zip`, format `naviplayer-backup`, schema version 1.

Before download, every stored payload except the manifest itself receives a SHA-256 checksum and is revalidated in memory. A mismatch blocks download. The manifest records categories, counts, checksums, warnings, build identifier, zero active records modified, and that media binaries are excluded.

The backup contains playlists and portable M3U8 files, library inventory/metadata/source descriptors/unresolved paths, progress/history/likes/current queue, lyrics/captions, preferences, diagnostics, and JSON reporting. Browser handles require reconnection. Artwork is represented by an explicit `not-collected` index and manifest warning because the existing unindexed metadata store does not safely distinguish every cached artwork record.

Restore and external validate-only flows remain Stage 4. The Stage 3 generator validates its own output before download but does not import or mutate data.
