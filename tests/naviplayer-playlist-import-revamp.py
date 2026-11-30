from pathlib import Path
p=Path(__file__).parents[1]
code=(p/'public/apps/naviplayer/js/playlists.js').read_text()
ui=(p/'public/apps/naviplayer/js/ui.js').read_text()
checks={
 'BOM stripped': "replace(/^\\uFEFF/" in code,
 'case-insensitive EXTINF': "/^#EXTINF:/i" in code,
 'mac Unicode normalization': ".normalize('NFKC')" in code,
 'URL decoding': 'decodeURIComponent' in code,
 'unresolved paths retained': 'unresolvedPaths.push(path)' in code and '...unresolvedPaths' in code,
 'playlist extension removed': "replace(/\\.(m3u8?|txt)$/i" in code,
 'stable keys generated': 'stableMediaKey(track)' in code,
 'actionable import status': 'retained for library matching' in ui,
}
failed=[name for name,ok in checks.items() if not ok]
for name,ok in checks.items(): print(('PASS' if ok else 'FAIL'),name)
raise SystemExit(1 if failed else 0)
