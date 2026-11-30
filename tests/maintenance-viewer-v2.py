from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]; css=(r/'public/apps/naviwriter/css/board-viewer-small-display-fix.css').read_text(); app=(r/'public/apps/naviwriter/js/app.js').read_text(); idx=(r/'public/apps/naviwriter/index.html').read_text(); sw=(r/'public/sw.js').read_text()
tail=css[css.rfind('Maintenance v2'):]
checks={'compact desktop modal':'width:min(1180px,88vw)!important' in tail and 'height:min(820px,82dvh)!important' in tail,'no 900px fullscreen':'width:min(760px,94vw)!important' in tail and 'height:min(720px,88dvh)!important' in tail,'true mobile fullscreen':'@media(max-width:620px)' in tail and 'width:calc(100vw - 8px)!important' in tail,'three rows':'grid-template-rows:auto auto minmax(0,1fr)!important' in tail,'controls centered':'justify-content:center!important' in tail,'content reset':all(x in tail for x in ['left:auto!important','top:auto!important','margin:0 auto!important']),'fit never upscales':'Math.min(1,Math.min(availableWidth/nw,availableHeight/nh))' in app,'fit uses both axes':'availableWidth' in app and 'availableHeight' in app,'cache':'board-viewer-small-display-fix.css?v=20261102-maint2' in idx and 'js/app.js?v=20261102-maint2' in idx and 'navios-maint-viewer2-20261102' in sw}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
