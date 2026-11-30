from pathlib import Path
import hashlib,sys,re
r=Path(__file__).resolve().parents[1]
required=['public/index.html','public/app.js','public/apps/naviwriter/index.html','public/apps/naviwriter/js/app.js','public/apps/naviplayer/index.html','public/apps/naviplayer/js/app.js','public/naviphotos.js','public/navicomics/app.js','public/navicomics/engine.js','public/sw.js']
checks={f'exists {x}':(r/x).is_file() and (r/x).stat().st_size>0 for x in required}
app=(r/'public/app.js').read_text(); checks['writer root URL']="'/apps/naviwriter/index.html?build=c14'" in app;checks['player root URL']="'/apps/naviplayer/index.html?build=c61'" in app
checks['no filesystem URL']=not re.search(r"(?:file:/{2,3}|/mnt/|[A-Za-z]:\\\\)",app)
# Only expected core files differ from accepted maintenance baseline.
base=Path('/tmp/basegood/NaviOS');allowed={'public/app.js','public/index.html','public/sw.js','public/phase-g-manual.js','THIRD-PARTY-NOTICES.md'}
for p in r.rglob('*'):
 if p.is_file():
  rel=str(p.relative_to(r));q=base/rel
  if q.exists() and hashlib.sha256(p.read_bytes()).digest()!=hashlib.sha256(q.read_bytes()).digest() and rel not in allowed and not rel.startswith(('public/navicomics/','public/vendor/zipjs/','tests/navicomics','tests/emergency','NAVICOMICS-','LICENSES/zipjs')): checks['unexpected change '+rel]=False
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
