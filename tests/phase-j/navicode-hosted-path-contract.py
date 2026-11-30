from pathlib import Path
import re,sys
root=Path(__file__).resolve().parents[2]
app=(root/'public/app.js').read_text()
checks={
 'NaviCode route is relative': 'src="apps/navicode/index.html?build=j1cm2"' in app,
 'NaviCode route is not origin-rooted': 'src="/apps/navicode/' not in app,
 'NaviWriter legacy route unchanged': "'/apps/naviwriter/index.html" in app,
 'NaviPlayer legacy route unchanged': "'/apps/naviplayer/index.html" in app,
}
for n,v in checks.items(): print(('PASS' if v else 'FAIL')+': '+n)
if not all(checks.values()): sys.exit(1)
