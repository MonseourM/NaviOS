from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]; css=(r/'public/apps/naviwriter/css/app.css').read_text(); app=(r/'public/app.js').read_text(); idx=(r/'public/apps/naviwriter/index.html').read_text(); sw=(r/'public/sw.js').read_text()
selector='body[data-layout-mode="compact"] #sidebar .documents-sticky-controls > .doc-search,\nbody[data-layout-mode="mobile"] #sidebar .documents-sticky-controls > .doc-search'
checks={'direct search gap selector':selector in css,'10px direct gap':'margin-top:10px!important' in css[css.rfind('Phase C.1.3'):],'cache':'build=c13' in app and 'build=c13' in idx,'worker':'navios-phase-c13-20261031' in sw}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
