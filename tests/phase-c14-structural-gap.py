from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]; h=(r/'public/apps/naviwriter/index.html').read_text(); css=(r/'public/apps/naviwriter/css/app.css').read_text(); app=(r/'public/app.js').read_text(); sw=(r/'public/sw.js').read_text()
header=h.index('class="sidebar-head"'); gap=h.index('class="documents-header-search-gap"'); search=h.index('class="doc-search"')
checks={'structural order':header<gap<search,'fixed spacer':all(x in css[css.rfind('Phase C.1.4'):] for x in ['height:10px!important','min-height:10px!important','flex:0 0 10px!important']),'adjacent search reset':'.documents-header-search-gap + .doc-search' in css,'cache':'build=c14' in app and 'build=c14' in h and 'navios-phase-c14-20261031' in sw}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
