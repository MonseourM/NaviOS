from pathlib import Path
import sys
root=Path(__file__).resolve().parents[2]
html=(root/'public/apps/naviwriter/index.html').read_text()
css=(root/'public/apps/naviwriter/css/phase-b-fixes.css').read_text()
checks={'phase b sheet loaded':'phase-b-fixes.css' in html,'module background':'.inspector-section' in css,'export safeguards':'#compileModal .modal-card' in css,'mobile documents spacing':'.document-list' in css and 'safe-area-inset-bottom' in css,'status uses system control':"querySelector('#system-toggle')" in (root/'public/runtime-capabilities.js').read_text()}
for k,v in checks.items():print(('PASS' if v else 'FAIL'),k)
if not all(checks.values()):sys.exit(1)
