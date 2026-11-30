# NaviPlayer old-playlist deletion repair

Older playlists could return after deletion because startup restored whichever playlist array was longer. An older IndexedDB snapshot therefore outranked a newer, intentionally shorter localStorage list.

The local playlist record is now authoritative when present. Playlist persistence has a revision, update timestamp, and deletion tombstones. Individual deletion and Clear all synchronously flush the updated state to IndexedDB before reporting success. Newer versioned snapshots can still restore state, but an old unversioned or lower-revision snapshot cannot resurrect removed playlists.

Only NaviPlayer persistence code, its cache revision, the shell's NaviPlayer build URL, the service-worker generation, tests, and this release note changed.
