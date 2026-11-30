from pathlib import Path
import sys
r=Path(__file__).resolve().parents[2]
app=(r/'public/apps/naviwriter/js/app.js').read_text();runtime=(r/'public/apps/naviwriter/js/phase-b4-runtime.js').read_text();html=(r/'public/apps/naviwriter/index.html').read_text();sw=(r/'public/sw.js').read_text();css=(r/'public/apps/naviwriter/css/phase-b-fixes.css').read_text()
checks={'active renderer outer':'b4-export-row' in app,'active renderer icon':'b4-export-icon' in app,'active renderer index':'b4-export-index' in app,'active renderer body':'b4-export-body' in app,'runtime loaded':'phase-b4-runtime.js?v=4' in html,'runtime invariant':'MutationObserver(repair)' in runtime,'visible build marker':'phaseB4Mark' in runtime and '#phaseB4Mark' in css,'cache rotated':'navios-phase-b4-20261030' in sw,'all navios caches cleaned':"k.startsWith('navios-')" in sw,'count structurally grouped':html.index('id="docCount"')<html.index('</div>',html.index('class="document-tree-controls"'))}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
