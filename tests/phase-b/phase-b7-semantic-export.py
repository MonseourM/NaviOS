from pathlib import Path
import sys
r=Path(__file__).resolve().parents[2];js=(r/'public/apps/naviwriter/js/semantic-export.js').read_text();css=(r/'public/apps/naviwriter/css/phase-b-fixes.css').read_text();html=(r/'public/apps/naviwriter/index.html').read_text();shell=(r/'public/app.js').read_text();sw=(r/'public/sw.js').read_text()
exact='Review compatibility before NaviWriter creates the file.'
checks={'exact screenshot module located':exact in js,'semantic renderer reimplemented':'class="se7-row"' in js and 'class="se7-tree"' in js,'legacy rail removed from hierarchy function':'navi-export-tree-rail' not in js[js.index('function hierarchyMarkup'):js.index('function includeCompileType')],'two child columns':'grid-template-columns:48px minmax(0,1fr)' in css,'semantic build marker':'Semantic Export B.7' in css and "semanticExportBuild='B.7'" in js,'semantic script cache key':'semantic-export.js?v=phase-b7' in html,'writer iframe B7':'index.html?build=b7' in shell,'service worker B7':'navios-phase-b7-20261030' in sw}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
