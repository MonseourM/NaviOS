from pathlib import Path
import sys,re
root=Path(__file__).resolve().parents[2];app=(root/'public/app.js').read_text();sw=(root/'public/sw.js').read_text();pack=root/'public/apps/navipack';html=(pack/'index.html').read_text();js=(pack/'js/app.js').read_text()
runtime=['index.html','app-icon.svg','css/app.css','css/themes.css','css/dialogs.css','js/app.js','js/storage.js','js/workspace.js','js/ui.js']
checks={'first class app':"id:'pack',name:'NaviPack'" in app,'navi route':"route==='navi://pack'" in app,'native window':"['code','pack','writer','player']" in app,'iframe relative':'src="apps/navipack/index.html?build=chunk1"' in app,'runtime complete':all((pack/x).exists() for x in runtime),'NaviOS SW complete':all(("apps/navipack/"+x) in sw for x in runtime),'no nested manifest':'rel="manifest"' not in html,'no nested SW':'serviceWorker.register' not in js,'parent theme bridge':'syncParentTheme' in js and 'MutationObserver(syncParentTheme)' in js,'IndexedDB':'indexedDB.open' in (pack/'js/storage.js').read_text(),'no project intake':not re.search(r'type="file"|showDirectoryPicker|ZipReader',html+js),'no compiler':not re.search(r'compiler|dependency-graph|build-planner',html+js,re.I)}
for n,v in checks.items():print(('PASS' if v else 'FAIL')+': '+n)
if not all(checks.values()):sys.exit(1)
