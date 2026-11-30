from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]
play=(r/'public/apps/naviplayer/js/playback.js').read_text(); rel=(r/'public/apps/naviplayer/js/phase-c-reliability.js').read_text(); ui=(r/'public/apps/naviplayer/js/ui.js').read_text(); lib=(r/'public/apps/naviplayer/js/library.js').read_text(); css=(r/'public/apps/naviplayer/css/player.css').read_text(); bridge=(r/'public/workspace-integration.js').read_text()
checks={
'folder descendants native':"input.hasAttribute('webkitdirectory')" in bridge and "naviplayer" in bridge,
'mobile import yields':'processed%8===0' in lib,
'next preserves paused':"const autoplay=!activeMedia.paused" in play and 'playQueueIndex(state.queueIndex+1,autoplay)' in play,
'number seeking':"/^[0-9]$/" in rel and 'Number(event.key)/10' in rel,
'arrow seeking':"event.shiftKey?30:5" in rel,
'queue visible filtered':"state.renderedRows.filter" in ui,
'tv bottom bar':'body.tvMode .player' in css and 'bottom:max(12px' in css,
'tv gutters hidden':'body.tvMode .resizeGutter' in css and 'display:none!important' in css,
'warning timeout':'6500' in rel and "classList.add('leaving')" in rel,
'navistatus routing':"window.top?.dispatchEvent" in rel and "postMessage" in rel,
}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
