from pathlib import Path
import sys
r=Path(__file__).resolve().parents[2];app=(r/'public/apps/naviwriter/js/app.js').read_text();html=(r/'public/apps/naviwriter/index.html').read_text();runtime=(r/'public/apps/naviwriter/js/phase-b6-runtime.js').read_text();shell=(r/'public/app.js').read_text();sw=(r/'public/sw.js').read_text()
override=app.rfind('renderCompilePreview = async function renderCompilePreviewPhaseB6')
checks={'authoritative renderer appended':override>0,'renderer is last definition':override>app.rfind('async function renderCompilePreview()'),'renderer has no legacy row classes':all(x not in app[override:] for x in ['navi-hierarchy-row','native-compile-tree-row','compile-tree-copy','compile-tree-number']),'renderer uses inline layout':"Object.assign(row.style" in app[override:],'B6 runtime linked':'phase-b6-runtime.js?v=6' in html,'B6 build marker':'phase-b6' in html and "BUILD='B.6'" in runtime,'B6 iframe':'index.html?build=b6' in shell,'B6 cache':'navios-phase-b6-20261030' in sw,'count structurally grouped':html.index('id="docCount"')<html.index('</div>',html.index('class="document-tree-controls"'))}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
