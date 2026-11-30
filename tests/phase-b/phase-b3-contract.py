from pathlib import Path
import sys
root=Path(__file__).resolve().parents[2]
preview=(root/'public/apps/naviwriter/js/export-tree-preview.js').read_text()
app=(root/'public/apps/naviwriter/js/app.js').read_text()
html=(root/'public/apps/naviwriter/index.html').read_text()
sw=(root/'public/sw.js').read_text()
checks={
 'actual preview renderer patched':"item.className='b3-export-row'" in preview,
 'legacy preview renderer removed':'navi-hierarchy-row' not in preview,
 'primary preview renderer patched':'b3-export-row' in app,
 'stylesheet v3':'phase-b-fixes.css?v=3' in html,
 'build marker':'data-navios-build="phase-b3"' in html,
 'service worker cache rotated':'navios-phase-b3-20261030' in sw,
 'count inside group':html.index('id="docCount"') < html.index('</div>',html.index('class="document-tree-controls"')),
}
for name,ok in checks.items():print(('PASS' if ok else 'FAIL'),name)
if not all(checks.values()):sys.exit(1)
