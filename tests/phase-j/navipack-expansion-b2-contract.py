from pathlib import Path
import sys
root=Path(__file__).resolve().parents[2];p=root/'public/apps/navipack';a=(p/'js/app.js').read_text();w=(p/'js/workers/rar-worker.js').read_text();c=(p/'js/rar-client.js').read_text();h=(p/'index.html').read_text();sw=(root/'public/sw.js').read_text()
checks={'RAR intake':'.rar' in h and 'application/vnd.rar' in h,'extraction only':'value="rar"' not in a,'password retry':'Unlock RAR archive' in a,'conversion guidance':'Choose a Bundle archive format in Build to convert it.' in a,'worker':'rar-worker.js' in c and "type:'module'" in c,'transferables':'[buffer,w]' in c and 'files.map(x=>x.buffer)' in w,'path safety':'Unsafe RAR path' in w,'bomb safeguards':'RATIO=200' in w and 'LIMIT=1024*1024*1024' in w,'volume honest':'Multi-volume RAR archives are not supported' in w,'solid metadata':'solid:list.arcHeader.flags.solid' in w,'license':(root/'LICENSES/node-unrar-js-2.0.2.txt').exists(),'offline':all(x in sw for x in ['rar-client.js','rar-worker.js','unrar.wasm'])}
for n,v in checks.items():print(('PASS' if v else 'FAIL')+': '+n)
if not all(checks.values()):sys.exit(1)
