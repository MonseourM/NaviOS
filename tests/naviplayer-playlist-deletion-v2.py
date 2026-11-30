from pathlib import Path
r=Path(__file__).resolve().parents[1]
s=(r/'public/apps/naviplayer/js/state.js').read_text(); idx=(r/'public/apps/naviplayer/index.html').read_text(); shell=(r/'public/app.js').read_text(); sw=(r/'public/sw.js').read_text()
checks={
'indexeddb authoritative':'await writePersistenceSnapshot(\'user-state\',persistencePayload())' in s,
'local mirror after indexeddb':s.index("await writePersistenceSnapshot('user-state',persistencePayload())")<s.index("saveSetting('playlists',state.playlists)",s.index('async function commitPlaylistDeletion')),
'bulk deletion API':'export async function deletePlaylistsPersistently' in s,
'single delegates to bulk':'deletePlaylistsPersistently([playlist])' in s,
'clear uses durable commit':'clearPlaylistsPersistently' in s and 'await commitPlaylistDeletion()' in s,
'revision updated before commit':'playlistPersistence={...playlistPersistence,revision:' in s,
'cache bump':'playlistfix6' in idx and 'playlistfix6' in shell and 'playlistfix6' in sw,
}
for k,v in checks.items():print(('PASS' if v else 'FAIL'),k)
raise SystemExit(0 if all(checks.values()) else 1)
