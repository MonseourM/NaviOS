from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1];a=(r/'public/navicomics/app.js').read_text();i=(r/'public/index.html').read_text();sw=(r/'public/sw.js').read_text()
checks={'active page pinning':'activePageUrls=new Set()' in a and 'us.forEach(url=>activePageUrls.add(url))' in a,'cover and page protection':'return new Set([...covers.values(),...activePageUrls])' in a,'true LRU touch':'pageCache.delete(k);pageCache.set(k,url)' in a,'bounded cache':'trimPageCache(limit=18)' in a,'stale render guard':'generation!==renderGeneration' in a,'DOM image creation':"document.createElement('img')" in a and "img.decoding='async'" in a,'page retry invalidation':'invalidatePage(c,ids[k],url)' in a,'no innerHTML image injection':'stage.innerHTML=us.map' not in a,'cleanup invalidates draws':'renderGeneration++' in a and 'activePageUrls.clear()' in a,'cache generation':'navicomics/app.js?v=6' in i and 'navios-navicomics6-20261103' in sw}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
