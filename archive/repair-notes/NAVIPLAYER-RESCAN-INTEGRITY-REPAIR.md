# NaviPlayer rescan integrity repair

Library replacement scans now preserve playlist membership records even when a referenced track is temporarily absent. Playlist keys are normalized to stable path identities and the reconciled state is persisted after each import or rescan, preventing later uploads from appearing as empty playlists.

Folder rescans also retain valid existing artwork object URLs when a fresh metadata pass has no cover, revoke only artwork that is truly replaced or removed, preserve the current playlist selection, and rebuild the queue against the refreshed library.

The NaviPlayer build and NaviOS service-worker cache generation were advanced to `playlistfix3`. Regression coverage is in `tests/naviplayer-rescan-integrity.py`.
