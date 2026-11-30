from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1];e=(r/'public/navicomics/engine.js').read_text();a=(r/'public/navicomics/app.js').read_text();i=(r/'public/index.html').read_text();sw=(r/'public/sw.js').read_text()
checks={'classic vendor precedes module':i.index('vendor/zipjs/zip.js?v=2')<i.index('navicomics/app.js?v=2'),'engine uses global zip':'globalThis.zip' in e and not e.startswith('import'),'sidebar launcher':".media-sidebar nav" in a and "data-comics" in a,'toolbar fallback':'data-comics-toolbar' in a and 'media-toolbar' in a,'event isolation':'stopPropagation' in a,'cache':'navios-navicomics2-20261103' in sw}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
