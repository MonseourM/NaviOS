from pathlib import Path
import re, sys
root=Path(__file__).resolve().parents[2]
checks=[]
def need(file, token, name):
 text=(root/file).read_text()
 checks.append((name, token in text))
need('public/app.js', "id:'code',name:'NaviCode'", 'registered application')
need('public/app.js', "route==='navi://code'", 'navi route')
need('public/sw.js', "apps/navicode/navicode.js", 'offline core')
need('public/apps/navicode/index.html', 'id="editor"', 'editor surface')
need('public/apps/navicode/index.html', 'sandbox="allow-scripts"', 'restrictive preview sandbox')
for token,name in [('NaviFS','Files integration'),('NaviFileBroker','File Broker integration'),('navicode-recovery-v1','bounded recovery'),('openSearchPanel','find and replace'),('URL.revokeObjectURL','object URL cleanup'),('5*1024*1024','large file warning'),("new Function(d.content)",'JavaScript syntax diagnostics')]: need('public/apps/navicode/navicode.js',token,name)
js=(root/'public/apps/navicode/navicode.js').read_text()
checks.append(('recovery bound to 20', '.slice(0,20)' in js))
checks.append(('no network calls', not re.search(r'\bfetch\s*\(|XMLHttpRequest|WebSocket',js)))
failed=[name for name,ok in checks if not ok]
for name,ok in checks: print(('PASS' if ok else 'FAIL')+': '+name)
if failed: sys.exit(1)
