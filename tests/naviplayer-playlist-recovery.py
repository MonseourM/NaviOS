from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]
lib=(r/'public/apps/naviplayer/js/library.js').read_text();ui=(r/'public/apps/naviplayer/js/ui.js').read_text();idx=(r/'public/apps/naviplayer/index.html').read_text()
checks={
'legacy key resolver':'function resolvePlaylistTrack' in lib and 'state.indexes.pathNoExtension' in lib,
'path fallback':"...(playlist.paths||[])" in lib,
'deduplicated recovered tracks':'seen.has(item.key)' in lib,
'repair saved on scan':'resolved.map(item=>item.relativePath)' in lib and 'savePlaylists()' in lib,
'button removed from toolbar':'id="clearPlaylistsToolBtn"' not in idx,
'button in library tools':'Playlist Maintenance' in ui and 'id="clearPlaylistsToolBtn"' in ui,
'button count refreshed':'updatePlaylistMaintenance();' in ui,
'cache revision':'playlistfix4' in idx and 'playlistfix4' in (r/'public/app.js').read_text() and 'playlistfix4' in (r/'public/sw.js').read_text(),
}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
