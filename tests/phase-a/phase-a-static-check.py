from pathlib import Path
import re,sys
root=Path(__file__).resolve().parents[2]
checks={
'workspace status script':(root/'public/runtime-capabilities.js').is_file(),
'diagnostics script':(root/'public/phase-a-diagnostics.js').is_file(),
'audit register':(root/'docs/phase-a/AUDIT-REGISTER.md').is_file(),
'dock mounting':"(dock||document.body).append(button)" in (root/'public/runtime-capabilities.js').read_text(),
'writer entry':(root/'public/apps/naviwriter/index.html').is_file(),
'player entry':(root/'public/apps/naviplayer/index.html').is_file(),
}
for k,v in checks.items():print(('PASS' if v else 'FAIL'),k)
if not all(checks.values()):sys.exit(1)
