from pathlib import Path
import sys
r=Path(__file__).resolve().parents[2]
app=(r/'public/app.js').read_text(); status=(r/'public/system-center.js').read_text(); settings=(r/'public/control-settings.js').read_text(); css=(r/'public/system-center.css').read_text(); idx=(r/'public/index.html').read_text(); sw=(r/'public/sw.js').read_text()
checks={
 'core router owns status route': "if(url==='navi://status')" in app and 'window.NaviDiagnostics.render(view)' in app,
 'diagnostics renderer exported': 'window.NaviDiagnostics=Object.freeze({render' in status,
 'broken monkey patch removed': 'window.renderPage=function' not in status and 'baseRender=window.renderPage' not in status,
 'settings button binds before return': "querySelector('[data-open-app=\"status\"]')" in settings and "onclick=()=>window.openApp('status');return}" in settings,
 'diagnostic chrome class': "classList.add('status-diagnostics-window')" in app and '.status-diagnostics-window>.toolbar' in css,
 'asset revisions': all(x in idx for x in ['app.js?v=12','control-settings.js?v=12','phase-a-diagnostics.js?v=12','system-center.js?v=12','system-center.css?v=12']),
 'service worker revision': "navios-phase-b12-20261031" in sw,
}
for n,v in checks.items(): print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()): sys.exit(1)
