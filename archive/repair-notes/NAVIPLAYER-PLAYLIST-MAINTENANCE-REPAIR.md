# NaviPlayer playlist maintenance repair

A visible `Clear Playlists (N)` control now sits in the library toolbar between New Playlist and Queue Visible. Legacy imported playlists without valid IDs receive deterministic IDs. Individual deletion and bulk clearing remove stale equivalents, write tombstones, and synchronously flush IndexedDB. Media files, likes, queue, watch progress, and settings are preserved.
