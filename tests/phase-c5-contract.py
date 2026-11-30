from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]
css=(r/'public/apps/naviplayer/css/player.css').read_text(); ui=(r/'public/apps/naviplayer/js/ui.js').read_text(); rel=(r/'public/apps/naviplayer/js/phase-c-reliability.js').read_text(); diag=(r/'public/phase-a-diagnostics.js').read_text(); notices=(r/'THIRD-PARTY-NOTICES.md').read_text()
licenses=list((r/'LICENSES').glob('*'))
checks={
 'expanded mode no C4 override':'body.expandedVideo' not in css[css.rfind('Phase C.5'):],
 'TV mode corrected':'body.tvMode .player' in css and 'bottom:max(12px' in css[css.rfind('Phase C.5'):],
 'TV gutters hidden':'body.tvMode #leftGutter' in css and 'body.tvMode #rightGutter' in css,
 'season in visible cache':"normalizedSeason(state.selectedSeason)??'all'" in ui,
 'queue uses selected season':"selectedShowItems():currentVisibleItems" in ui,
 'warning auto dismiss':'setTimeout(dismiss,6500)' in rel and "classList.add('leaving')" in rel,
 'top reporting':'window.top.postMessage' in rel and "type:'navios-app-error'" in rel,
 'diagnostic persistence':"navios-diagnostic-app-errors" in diag,
 'easy license root':(r/'THIRD-PARTY-NOTICES.md').is_file() and (r/'LICENSES/README.md').is_file(),
 'license inventory':len(licenses)>=12 and all(x in notices for x in ['hls.js','JSZip','Mammoth','Tesseract','officeparser','Tiptap','ProseMirror','jsmediatags','music-metadata','PDF.js']),
}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
