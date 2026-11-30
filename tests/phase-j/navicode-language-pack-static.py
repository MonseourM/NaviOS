from pathlib import Path
import zipfile,json,hashlib,sys
root=Path(__file__).resolve().parents[2]; app=root/'public/apps/navicode'
html=(app/'index.html').read_text(); js=(app/'navicode.js').read_text(); mgr=(app/'language-packs.js').read_text(); sw=(root/'public/sw.js').read_text()
checks={'obsolete find panel removed':'id="findPanel"' not in html,'CodeMirror close API wired':'closeSearchPanel(state.view)' in js,'pack manager before app':html.index('language-packs.js')<html.index('navicode.js'),'local ZIP reader': '../../vendor/zipjs/zip.js' in html,'explicit consent':'approveExecutable' in js,'ZIP traversal guard':"name.includes('../')" in mgr,'archive limits':'MAX_ARCHIVE=10*1024*1024' in mgr and 'MAX_FILES=20' in mgr,'integrity check':"crypto.subtle.digest('SHA-256'" in mgr,'stored recheck':'Stored hash mismatch' in mgr,'failed update rollback':'previousActive' in mgr and 'throw error' in mgr,'new conflict wins':'[...state.records].reverse()' in mgr,'duplicate CodeMirror rejection':'@codemirror' in mgr,'offline manager':"apps/navicode/language-packs.js" in sw,'offline ZIP reader':"vendor/zipjs/zip.js" in sw}
fixture=root/'tests/phase-j/fixtures/glimmer-example.nclanguage.zip'
with zipfile.ZipFile(fixture) as z:
 m=json.loads(z.read('manifest.json')); src=z.read('language.js'); checks['fixture hash']=hashlib.sha256(src).hexdigest()==m['files']['language.js'];checks['fixture exact files']=set(z.namelist())=={'manifest.json','language.js','README.md','LICENSE.txt'}
for n,v in checks.items():print(('PASS' if v else 'FAIL')+': '+n)
if not all(checks.values()):sys.exit(1)
