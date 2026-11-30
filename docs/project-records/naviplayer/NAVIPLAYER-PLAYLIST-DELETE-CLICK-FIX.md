# NaviPlayer playlist Delete click fix

Actual root cause: playlist cards are rendered as collection/group entities. Their menu emits `group-remove`, but that handler only removed media items from the library. It never called the playlist deletion function. The separate `delete` command was effectively unreachable from the playlist card menu.

Fix:
- Route `group-remove` to `deletePlaylistPersistently()` when the selected entity is a playlist.
- Resolve the playlist from the group entity's key/id.
- Keep ordinary album/artist/show collection removal behavior separate.
- Display `Delete playlist` for playlist entities.
- Show explicit success/failure messages and clear the opened playlist after deletion.
- Bump NaviPlayer/service-worker cache revision to playlistfix7.
