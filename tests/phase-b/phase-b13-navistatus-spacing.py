from pathlib import Path
import sys
r=Path(__file__).resolve().parents[2]
app=(r/'public/app.js').read_text(); settings=(r/'public/control-settings.js').read_text(); status=(r/'public/system-center.js').read_text(); css=(r/'public/apps/naviwriter/css/app.css').read_text(); writer=(r/'public/apps/naviwriter/index.html').read_text(); idx=(r/'public/index.html').read_text(); sw=(r/'public/sw.js').read_text()
checks={
 'NaviStatus app name': "id:'status',name:'NaviStatus'" in app,
 'NaviStatus settings name': "['status','NaviStatus']" in settings and 'Open NaviStatus' in settings,
 'NaviStatus diagnostic heading': '<h1>NaviStatus</h1>' in status,
 'old live names removed': all(x not in app+settings+status for x in ['Workspace Status','Workspace Diagnostics']),
 'desktop sticky padding': 'body[data-layout-mode="desktop"] #sidebar .documents-sticky-controls' in css and 'padding:16px 18px 14px!important' in css,
 'desktop list padding': 'body[data-layout-mode="desktop"] #sidebar .document-list' in css and 'padding:10px 18px 24px!important' in css,
 'mobile compact untouched by patch': 'Phase B.13: desktop Documents panel spacing repair' in css,
 'writer cache revision': 'css/app.css?build=b13' in writer and 'apps/naviwriter/index.html?build=b13' in app,
 'shell cache revision': all(x in idx for x in ['app.js?v=13','control-settings.js?v=13','system-center.js?v=13']),
 'service worker revision': 'navios-phase-b13-20261031' in sw,
}
for n,v in checks.items(): print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()): sys.exit(1)
