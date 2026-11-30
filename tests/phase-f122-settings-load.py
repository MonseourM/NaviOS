from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]; idx=(r/'public/index.html').read_text(); js=(r/'public/phase-f-settings.js').read_text(); sw=(r/'public/sw.js').read_text()
checks={'deferred scripts':'phase-f-windowing.js?v=f122" defer' in idx and 'phase-f-settings.js?v=f122" defer' in idx,'dependency guard':'!window.FinalSettings||!window.NaviWindowManager' in js,'ready marker':"dataset.phaseFSettings='ready'" in js,'windows integration':"section==='windows'" in js and 'Upper window bars' in js,'worker':'navios-phase-f122-20261101' in sw}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
