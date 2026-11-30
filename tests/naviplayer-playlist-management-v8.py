from pathlib import Path
r=Path(__file__).resolve().parents[1];u=(r/'public/apps/naviplayer/js/ui.js').read_text(); idx=(r/'public/apps/naviplayer/index.html').read_text(); shell=(r/'public/app.js').read_text(); sw=(r/'public/sw.js').read_text()
checks={
'clear shared handler':'async function clearAllPlaylistsFromUI()' in u,
'clear capture routing':"#clearPlaylistsToolBtn,[data-action=\"clear-all-playlists\"]" in u and "},true);" in u,
'clear invokes persistence':'await clearPlaylistsPersistently()' in u,
'clear status':'removed permanently.' in u,
'individual playlist deletion':"if(item?.type==='playlist')" in u and 'await deletePlaylistPersistently(playlist)' in u,
'show deletion status':"Shows cannot be deleted." in u,
'unsupported collection status':"cannot be deleted with this command." in u,
'cache bump':all('playlistfix8' in x for x in (idx,shell,sw)),
}
for k,v in checks.items():print(('PASS' if v else 'FAIL'),k)
raise SystemExit(0 if all(checks.values()) else 1)
