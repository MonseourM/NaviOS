from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]
runtime=(r/'public/apps/naviwriter/js/phase-b6-runtime.js').read_text(); css=(r/'public/apps/naviwriter/css/app.css').read_text(); app=(r/'public/app.js').read_text(); idx=(r/'public/apps/naviwriter/index.html').read_text(); sw=(r/'public/sw.js').read_text()
checks={
 'B.7 watermark creator removed': 'phaseB6Mark' not in runtime and 'textContent=BUILD' not in runtime,
 'header repair preserved': 'repairHeader()' in runtime and 'MutationObserver(schedule)' in runtime,
 'compact mobile card': 'padding:8px 28px 8px 8px!important' in css and 'border-radius:10px!important' in css,
 'single-line mobile title': 'grid-template-columns:17px minmax(0,1fr) auto 9px!important' in css and 'white-space:nowrap!important' in css,
 'compact count and dot': 'min-width:18px!important' in css and 'width:8px!important' in css,
 'compact metadata': 'font-size:9px!important' in css and 'margin:3px 0 0 17px!important' in css,
 'cache advanced': 'apps/naviwriter/index.html?build=c11' in app and 'js/phase-b6-runtime.js?build=c11' in idx and 'css/app.css?build=c11' in idx,
 'service worker advanced': 'navios-phase-c11-20261031' in sw,
}
for n,v in checks.items(): print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()): sys.exit(1)
