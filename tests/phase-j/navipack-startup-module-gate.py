from pathlib import Path
import subprocess,sys,re
root=Path(__file__).resolve().parents[2]; app=root/'public/apps/navipack'; failures=[]
for f in sorted((app/'js').glob('*.js')):
 r=subprocess.run(['node','--check',str(f)],capture_output=True,text=True)
 if r.returncode: failures.append((f.name,r.stderr))
html=(app/'index.html').read_text(); js=(app/'js/app.js').read_text()
checks={'app type module':'type="module" src="js/app.js"' in html,'zip loads before app':html.index('vendor/zip.js')<html.index('js/app.js'),'app imports valid export manager':"from'./export-manager.js'" in js,'bind invoked':'theme();bind();network();' in js and 'render()' in js,'file button action':"if(a==='files')" in js,'stage action':'switchStage(stageButton.dataset.stage)' in js}
for n,v in checks.items():print(('PASS' if v else 'FAIL')+': '+n)
if failures:
 for n,e in failures: print('FAIL syntax:',n,e)
if failures or not all(checks.values()):sys.exit(1)
print('PASS: every eagerly reachable NaviPack module parses')
