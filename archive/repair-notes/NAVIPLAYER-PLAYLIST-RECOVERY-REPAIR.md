# NaviPlayer legacy playlist recovery repair

Old playlists are now resolved non-destructively against the current Library using exact keys, stable keys, normalized relative paths, extension-insensitive paths, and filename indexes. Opening a playlist can therefore recover entries whose stored legacy keys no longer exactly match the keys produced by a current import. A subsequent import or rescan persists recovered current keys and paths without deleting unresolved membership records.

The Clear Playlists control has moved from the main Library toolbar into Library Tools under Playlist Maintenance. It retains the saved-playlist count, confirmation, tombstones, immediate IndexedDB flush, and media-preservation behavior.

Build and service-worker cache generation: playlistfix4.
