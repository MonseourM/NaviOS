from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1];a=(r/'public/navicomics/app.js').read_text();c=(r/'public/navicomics/app.css').read_text();i=(r/'public/index.html').read_text();sw=(r/'public/sw.js').read_text()
checks={'no internal header markup':"panel.innerHTML='<main></main>'" in a,'main fills panel':'.navicomics-panel>main{height:100%!important' in c,'reader fills panel':'.navicomics-panel .comic-reader{height:100%!important}' in c,'cover urls protected':"![...covers.values()].includes(url)" in a and "if(![...covers.values()].includes(u))URL.revokeObjectURL(u)" in a,'cover cache retained':'for(const [k,u] of [...pageCache])' in a,'cover error recovery':'covers.delete(key(c))' in a and "pageCache.delete(key(c)+':0')" in a,'async image decode':"img.decoding='async'" in a and "img.loading='lazy'" in a,'cache generation':'navicomics/app.js?v=5' in i and 'navios-navicomics5-20261103' in sw}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
