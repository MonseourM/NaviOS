from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]
idx=(r/'public/apps/naviplayer/index.html').read_text(); css=(r/'public/apps/naviplayer/css/tv-mode-fix.css').read_text(); rel=(r/'public/apps/naviplayer/js/phase-c-reliability.js').read_text(); diag=(r/'public/phase-a-diagnostics.js').read_text(); shell=(r/'public/index.html').read_text(); sw=(r/'public/sw.js').read_text()
checks={
 'TV stylesheet loaded last':idx.rfind('tv-mode-fix.css?build=c6')>idx.rfind('bundled-mobile.css'),
 'hard bottom placement':all(x in css for x in ['position:fixed!important','top:auto!important','bottom:max(12px','z-index:2147483000!important']),
 'video reserves transport': 'padding:0 0 86px!important' in css,
 'all gutters suppressed':all(x in css for x in ['#leftGutter','#rightGutter','[id$="Gutter"]','.resizeGutter::after']),
 'direct shared error write':"sessionStorage.setItem(key,JSON.stringify(next))" in rel,
 'dual shell signalling':"dispatchEvent(new CustomEvent('navios-app-error'" in rel and 'postMessage' in rel,
 'collect-time diagnostics merge':"async function collect(){try{const shared=JSON.parse(sessionStorage.getItem('navios-diagnostic-app-errors')" in diag,
 'fresh shell assets':'phase-a-diagnostics.js?v=16' in shell and 'system-center.js?v=16' in shell,
 'fresh worker':'navios-phase-c6-20261101' in sw,
}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
