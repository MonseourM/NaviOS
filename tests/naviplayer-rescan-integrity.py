from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
lib=(root/'public/apps/naviplayer/js/library.js').read_text()
checks={
  'stable key import': "savePlaylists, stableMediaKey" in lib,
  'unresolved playlist entries retained': ".map(stableMediaKey).filter(Boolean)" in lib and ".filter(key=>state.byKey.has(key))" not in lib,
  'reconciled playlists persisted': "if(state.playlists.length)savePlaylists()" in lib,
  'artwork survives replacement': "clearLibrary({revokeArtwork:false})" in lib and "reusedArtwork" in lib,
  'selection survives replacement': "state.selected=previousSelected" in lib,
  'queue rebased after replacement': "previousQueueKeys.map(key=>state.byKey.get(key)).filter(Boolean)" in lib,
}
for name,ok in checks.items(): print(('PASS' if ok else 'FAIL'),name)
if not all(checks.values()): sys.exit(1)
