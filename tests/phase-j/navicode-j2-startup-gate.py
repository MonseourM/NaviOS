from pathlib import Path
import sys
root=Path(__file__).resolve().parents[2];p=root/'public/apps/navicode';h=(p/'index.html').read_text();j=(p/'navicode-j2.js').read_text()
checks={'classic J1 first':h.index('src="navicode.js"')<h.index('type="module" src="navicode-j2.js"'),'J2 executed by HTML':'type="module" src="navicode-j2.js"' in h,'no duplicate J1 import':"import'./navicode.js'" not in j,'all visible actions':all(f'data-action="{x}"' in h for x in ['project-search','problems','diff','close-j2']),'all action handlers':all(f"a==='{x}'" in j for x in ['project-search','problems','diff','close-j2']),'panel exists':'id="j2Panel"' in h and 'id="j2Body"' in h}
for n,v in checks.items():print(('PASS' if v else 'FAIL')+': '+n)
if not all(checks.values()):sys.exit(1)
