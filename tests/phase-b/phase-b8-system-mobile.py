from pathlib import Path
import sys
r=Path(__file__).resolve().parents[2];sc=(r/'public/system-center.js').read_text();mh=(r/'public/apps/naviwriter/js/mobile-documents-header.js').read_text();idx=(r/'public/index.html').read_text();wi=(r/'public/apps/naviwriter/index.html').read_text()
checks={'system center linked':'system-center.js?v=8' in idx and 'system-center.css?v=8' in idx,'icon opens status':"icons.addEventListener('click'" in sc and 'open()' in sc,'clock opens NaviTime':"window.openApp?.('time')" in sc,'settings entry':"data.systemCenterSettings" in sc or "dataset.systemCenterSettings" in sc,'mobile header linked':'mobile-documents-header.js?v=8' in wi,'header reimplemented':"old.replaceWith(header)" in mh,'container measured':'ResizeObserver' in mh,'count moved atomically':'actions.append(expand,collapse,count)' in mh}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
