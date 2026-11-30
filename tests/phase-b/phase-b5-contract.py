from pathlib import Path
import re,sys
r=Path(__file__).resolve().parents[2]
sw=(r/'public/sw.js').read_text();offline=(r/'public/offline.js').read_text();html=(r/'public/apps/naviwriter/index.html').read_text();app=(r/'public/apps/naviwriter/js/app.js').read_text();shell=(r/'public/app.js').read_text();runtime=(r/'public/apps/naviwriter/js/phase-b4-runtime.js').read_text()
core=re.search(r'const CORE=(\[.*?\]);',sw,re.S).group(1)
import ast
paths=ast.literal_eval(core)
missing=[p for p in paths if p!='./' and not (r/'public'/p).is_file()]
checks={'all core assets exist':not missing,'b5 worker cache':'navios-phase-b5-20261030' in sw,'code network first':"cache:'no-store'" in sw,'old caches removed':"key.startsWith('navios-')" in sw,'registration cache bypass':"updateViaCache:'none'" in offline,'controller change reload':'controllerchange' in offline and 'location.reload()' in offline,'writer iframe v5':'index.html?build=b5' in shell,'writer html v5':'phase-b5' in html and 'phase-b-fixes.css?v=5' in html,'runtime marker v5':"const BUILD='B.5'" in runtime,'active renderer complete':all(x in app for x in ['b4-export-row','b4-export-icon','b4-export-index','b4-export-body']),'recovery page':(r/'public/update-reset.html').is_file()}
for name,ok in checks.items():print(('PASS' if ok else 'FAIL'),name)
if missing:print('Missing core paths:',missing)
if not all(checks.values()):sys.exit(1)
