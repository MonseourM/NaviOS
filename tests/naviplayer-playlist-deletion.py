from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]
storage=(r/'public/apps/naviplayer/js/storage.js').read_text(); state=(r/'public/apps/naviplayer/js/state.js').read_text(); ui=(r/'public/apps/naviplayer/js/ui.js').read_text(); idx=(r/'public/apps/naviplayer/index.html').read_text(); shell=(r/'public/app.js').read_text(); sw=(r/'public/sw.js').read_text()
checks={
'local presence':"export function hasSetting" in storage and "PLAYLISTS_LOCAL_PRESENT=hasSetting('playlists')" in state,
'revision metadata':"playlistPersistence" in state and "revision:" in state and "updatedAt:" in state,
'no longest-wins playlists':"state.playlists=restoreArray(state.playlists,snapshot.playlists)" not in state,
'newer snapshot only':"savedRevision>localRevision" in state,
'tombstone filter':"withoutDeleted" in state and "playlistPersistence.deleted" in state,
'permanent delete':"export async function deletePlaylistPersistently" in state and "await flushPersistenceSnapshot()" in state,
'clear permanent':"export async function clearPlaylistsPersistently" in state,
'ui awaits delete':"await deletePlaylistPersistently(playlist)" in ui,
'ui awaits clear':"await clearPlaylistsPersistently()" in ui,
'cache revision':"js/app.js?build=playlistfix4" in idx and "naviplayer/index.html?build=playlistfix4" in shell and "playlistfix" in sw,
}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
