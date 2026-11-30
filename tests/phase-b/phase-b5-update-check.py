from pathlib import Path
import sys
r=Path(__file__).resolve().parents[2]
sw=(r/'public/sw.js').read_text();offline=(r/'public/offline.js').read_text();html=(r/'public/apps/naviwriter/index.html').read_text();app=(r/'public/app.js').read_text()
checks={'small core manifest':"const CORE=[" in sw and 'vendor/pdfjs/cmaps' not in sw,'worker can skip waiting':'skipWaiting' in sw,'worker claims clients':'clients.claim' in sw,'code is network first':"cache:'no-store'" in sw,'all old navios caches removed':"key.startsWith('navios-')" in sw,'registration bypasses cache':"updateViaCache:'none'" in offline,'controller reload':'controllerchange' in offline and 'location.reload()' in offline,'writer iframe cache key':'index.html?build=b5' in app,'writer build marker':'phase-b5' in html,'cloudflare no-cache headers':(r/'public/_headers').is_file()}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
