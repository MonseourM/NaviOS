from pathlib import Path
import sys
r=Path(__file__).resolve().parents[2];js=(r/'public/system-center.js').read_text();css=(r/'public/system-center.css').read_text();idx=(r/'public/index.html').read_text();rt=(r/'public/runtime-capabilities.js').read_text();wc=(r/'public/apps/naviwriter/css/phase-b-fixes.css').read_text()
checks={'status is registered app':"id:'status',name:'Workspace Status'" in js,'status uses NaviOS route':"url:'navi://status'" in js and "url==='navi://status'" in js,'icon opens status app':"window.openApp?.('status')" in js,'clock opens time app':"window.openApp?.('time')" in js,'settings card integrated':".control-settings-cards" in js and "grid.prepend(card)" in js,'old floating mount disabled':'mount();' not in rt[rt.index('async function initialize'):rt.index("window.addEventListener('navios-backend-state'")],'compact writer buttons':'height:30px' in wc and 'font-size:11px' in wc,'v9 assets':'system-center.js?v=9' in idx and 'system-center.css?v=9' in idx}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
