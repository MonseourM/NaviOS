from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]
idx=(r/'public/apps/naviplayer/index.html').read_text(); play=(r/'public/apps/naviplayer/js/playback.js').read_text(); rel=(r/'public/apps/naviplayer/js/phase-c-reliability.js').read_text(); css=(r/'public/apps/naviplayer/css/player.css').read_text(); diag=(r/'public/phase-a-diagnostics.js').read_text(); status=(r/'public/system-center.js').read_text(); asset=r/'public/apps/naviplayer/vendor/hls/hls.min.js'; lic=r/'public/apps/naviplayer/vendor/hls/LICENSE'; ver=(r/'public/apps/naviplayer/vendor/hls/VERSION.txt').read_text()
checks={
'pinned HLS asset':asset.is_file() and asset.stat().st_size>500000 and lic.is_file() and '1.6.13' in ver,
'HLS loaded before app':idx.index('vendor/hls/hls.min.js')<idx.index('js/app.js'),
'HLS video attaches video':"activeMedia=item.type==='video'?video:audio" in play and 'state.hls.attachMedia(activeMedia)' in play,
'HLS fatal recovery':all(x in play for x in ['NETWORK_ERROR','MEDIA_ERROR','recoverMediaError','startLoad']),
'expanded bottom transport':'body.expandedVideo .player' in css and 'bottom:max(12px' in css[css.rfind('Phase C.4'):],
'expanded gutters gone':all(x in css[css.rfind('Phase C.4'):] for x in ['#leftGutter','#rightGutter','.resizeGutter::after','display:none!important']),
'zero keyboard route':"digit==='0'?0" in rel and 'capture:true' in rel and 'Numpad' in rel,
'NaviStatus app errors':"window.addEventListener('navios-app-error'" in diag and "e.data?.type==='navios-app-error'" in diag and 'navios-diagnostics-change' in status,
'error dedupe':'lastAppErrorFingerprint' in diag,
}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
