# NaviPlayer playlist deletion durability fix

Root cause: playlist deletion depended on localStorage mirrors before the authoritative IndexedDB snapshot was committed. Under storage pressure or stale cached code, deleted playlists could reappear from the older snapshot. Media multiselect also does not represent playlists.

Changes:
- Commits deletion tombstones and the reduced playlist collection to IndexedDB first.
- Treats localStorage as a best-effort startup mirror, not the deletion authority.
- Adds a bulk deletePlaylistsPersistently API used by single deletion and available for playlist-selection UI.
- Makes Clear Playlists use the same durable transaction path.
- Advances service-worker and NaviPlayer cache revision to playlistfix6.
- Preserves the playlist import revamp already present in this uploaded build.
