# NaviPlayer Stage 2: Custom selective export

`Create Custom Export` is integrated into Data, Backup & Maintenance. The modal reports counts, approximate serialized sizes, portability notes, and privacy labels. It supports select all/none, optional reports, optional portable M3U8 files, progress, and cancellation.

Artwork export is intentionally disabled with an explanation because artwork and generated thumbnails share the unindexed metadata store. Stage 2 does not alter that store or pretend references are offline-restorable. Browser folder/file handles are represented only as reconnect-required source descriptors. Queue/session export is best-effort current-session data.

The archive format is `naviplayer-custom-export`, schema version 1. Export is read-only and excludes media binaries.
