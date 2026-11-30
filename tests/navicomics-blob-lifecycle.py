from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1];a=(r/'public/navicomics/app.js').read_text();i=(r/'public/index.html').read_text();sw=(r/'public/sw.js').read_text()
checks={'blob cache':'decodedPages=new Map()' in a,'decode dedupe':'pendingDecodes=new Map()' in a and 'pendingDecodes.has(k)' in a,'empty guard':'decoded to an empty image' in a,'fresh reader urls':'function readerURL(blob)' in a and 'URL.createObjectURL(blob)' in a,'reader lifecycle':'releaseReaderUrls()' in a and 'activeReaderUrls=[]' in a,'covers separate':'covers.set(k,url)' in a and 'async function coverURL' in a,'no cached URL page API':'pageURL(' not in a,'stale draw guard':'generation!==renderGeneration' in a,'prefetch blobs':'decodedPage(c,n).catch' in a,'retry removes decoded blob':"decodedPages.delete(key(c)+':'+ids[k])" in a,'version':'navicomics/app.js?v=7' in i and 'navios-navicomics7-20261103' in sw}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
