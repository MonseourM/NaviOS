from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import re,sys
root=Path(__file__).resolve().parents[2]
writer=root/'public/apps/naviwriter'
class H(HTMLParser):
 def __init__(self):super().__init__();self.refs=[]
 def handle_starttag(self,t,a):
  for k,v in a:
   if k in ('src','href') and v:self.refs.append(v)
h=H();h.feed((writer/'index.html').read_text(errors='replace'))
missing=[]
for ref in h.refs:
 if ref.startswith(('http:','https:','data:','#','javascript:')):continue
 path=urlsplit(ref).path
 if path and not (writer/path).is_file():missing.append(ref)
config_text='\n'.join(p.read_text(errors='ignore') for p in writer.rglob('*.js') if 'vendor' not in p.parts)
aux_config=[token for token in ('cMapUrl','cMapPacked','standardFontDataUrl','wasmUrl') if token in config_text]
checks={'all local HTML assets exist':not missing,'no unsupported PDF auxiliary config':not aux_config,'PDF adapter exists':(writer/'js/pdf-adapter.js').is_file(),'offline audit documented':(root/'docs/naviwriter/OFFLINE-ASSET-AUDIT.md').is_file()}
for name,ok in checks.items():print(('PASS' if ok else 'FAIL'),name)
if missing:print('Missing:',missing)
if aux_config:print('Unexpected PDF.js config:',aux_config)
if not all(checks.values()):sys.exit(1)
