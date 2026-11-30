from pathlib import Path
r=Path(__file__).resolve().parents[1]
u=(r/'public/apps/naviplayer/js/ui.js').read_text(); idx=(r/'public/apps/naviplayer/index.html').read_text(); shell=(r/'public/app.js').read_text(); sw=(r/'public/sw.js').read_text()
checks={
'playlist group routed to playlist deletion':"if(item?.type==='playlist')" in u and 'await deletePlaylistPersistently(playlist)' in u,
'playlist resolved from entity id':"value.id===item.key||value.id===item.id" in u,
'media deletion guarded by else':"}else if(confirm('Remove this collection from NaviPlayer?'))" in u,
'correct menu label':"entity.type==='playlist'?'Delete playlist':'Remove from NaviPlayer'" in u,
'visible failure status':"Could not identify that playlist." in u and 'Playlist deletion did not complete.' in u,
'selected playlist cleared':'state.selected=null' in u,
'cache revision':'playlistfix7' in idx and 'playlistfix7' in shell and 'playlistfix7' in sw,
}
for k,v in checks.items():print(('PASS' if v else 'FAIL'),k)
raise SystemExit(0 if all(checks.values()) else 1)
