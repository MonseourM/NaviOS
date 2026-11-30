from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]; css=(r/'public/apps/naviwriter/css/app.css').read_text(); app=(r/'public/app.js').read_text(); idx=(r/'public/apps/naviwriter/index.html').read_text(); sw=(r/'public/sw.js').read_text()
checks={
 'compact cards': 'body[data-layout-mode="compact"] #sidebar .doc-card{' in css and 'padding:8px 28px 8px 8px!important' in css,
 'compact title row': 'grid-template-columns:17px minmax(0,1fr) auto 9px!important' in css,
 'compact metadata': 'body[data-layout-mode="compact"] #sidebar .doc-card-meta{' in css and 'font-size:9px!important' in css,
 'header search gap both modes': 'body[data-layout-mode="compact"] #sidebar .sidebar-head' in css and 'body[data-layout-mode="mobile"] #sidebar .sidebar-head' in css and 'margin-bottom:10px!important' in css,
 'cache advanced': 'build=c12' in app and 'build=c12' in idx and 'navios-phase-c12-20261031' in sw,
}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
