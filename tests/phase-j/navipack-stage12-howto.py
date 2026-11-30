from pathlib import Path
import sys
root=Path(__file__).resolve().parents[2];h=(root/'public/howto.js').read_text();sw=(root/'public/sw.js').read_text();required=['what it does','gathering a project','Application versus Bundle','Inspect','Build Contracts','output modes','archive formats','passwords and encryption','heavy operations and Resource Limits','recovery and logs','conversion workflow','troubleshooting','current validation limits']
checks={'all manual topics':all('NaviPack: '+x in h for x in required),'RAR honest':'RAR is extraction and conversion only' in h,'7z consent':'consent-gated' in h,'NaviCode unfinished':'NaviCode remains unfinished' in h,'HowTo offline':'howto.js' in sw}
for n,v in checks.items():print(('PASS' if v else 'FAIL')+': '+n)
if not all(checks.values()):sys.exit(1)
