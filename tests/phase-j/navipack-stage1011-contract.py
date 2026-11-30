from pathlib import Path
import sys
root=Path(__file__).resolve().parents[2];p=root/'public/apps/navipack';h=(p/'index.html').read_text();a=(p/'js/app.js').read_text();pr=(p/'js/presets.js').read_text();r=(p/'js/recovery.js').read_text();css=(p/'css/app.css').read_text();sw=(root/'public/sw.js').read_text()
checks={'writer preset':'naviwriter' in pr and 'Writing History' in pr,'player preset':'naviplayer' in pr and 'caption' in pr,'hash evidence':'sha256' in pr,'network rules':'forbidden' in pr,'checkpoint bound':'slice(10)' in r,'build history':'recordBuild' in r,'autosave':'scheduleCheckpoint' in a,'log drawer':'id="buildLog"' in h and 'role="log"' in h,'log resizable':'resize:vertical' in css,'keyboard shortcuts':"e.key.toLowerCase()==='l'" in a,'live region':'aria-live="polite"' in h,'narrow layout':'@media(max-width:650px)' in css,'offline modules':'presets.js' in sw and 'recovery.js' in sw}
for n,v in checks.items():print(('PASS' if v else 'FAIL')+': '+n)
if not all(checks.values()):sys.exit(1)
