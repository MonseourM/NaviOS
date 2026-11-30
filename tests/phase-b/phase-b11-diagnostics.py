from pathlib import Path
import sys
r=Path(__file__).resolve().parents[2]
app=(r/'public/app.js').read_text(); js=(r/'public/system-center.js').read_text(); css=(r/'public/system-center.css').read_text(); diag=(r/'public/phase-a-diagnostics.js').read_text(); settings=(r/'public/control-settings.js').read_text(); idx=(r/'public/index.html').read_text()
checks={
 'static status registration': "{id:'status',name:'Workspace Status'" in app and "url:'navi://status'" in app,
 'native settings integration': "['status','Workspace Status']" in settings and "section==='status'" in settings,
 'diagnostic collector': all(x in diag for x in ['indexedDBStatus','serviceWorkerDetails','navigator.storage?.estimate','lastApplicationError','rejectedImports','versions:await versions()']),
 'diagnostic UI': all(x in js for x in ['Release and environment','Display geometry','Browser storage','Service worker','Backend endpoints and state','Installed application versions','Last application error','Recently rejected imports']),
 'report export': 'NaviPhaseA.download()' in js and "application/json" in diag,
 'address bar hidden': '.status-diagnostics-window>.toolbar' in css and 'display:none!important' in css and "classList.toggle('status-diagnostics-window'" in js,
 'backend retest': 'NaviCapabilities.test(service.id)' in js,
 'cache revision': 'system-center.js?v=11' in idx and 'system-center.css?v=11' in idx and 'phase-a-diagnostics.js?v=11' in idx,
}
for n,v in checks.items(): print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()): sys.exit(1)
