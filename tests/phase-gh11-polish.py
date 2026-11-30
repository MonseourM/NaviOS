from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]; gcss=(r/'public/phase-g-manual.css').read_text(); hcss=(r/'public/phase-h-status.css').read_text(); g=(r/'public/phase-g-manual.js').read_text(); dock=(r/'public/dock-align.js').read_text(); idx=(r/'public/index.html').read_text(); sw=(r/'public/sw.js').read_text()
checks={'expanded article spans grid':'article:has(details[open]){grid-column:1/-1}' in gcss,'opened article readable':'max-width:920px' in gcss and 'max-width:72ch' in gcss,'app help guidance':'Help inside NaviWriter' in g and 'Help inside NaviPlayer' in g,'health button cohesive':'[data-health-refresh]' in hcss and 'background:transparent!important' in hcss and 'font-size:9px!important' in hcss,'dock label':"clock:'Clock / Status'" in dock,'cache':'phase-g-manual.css?v=gh11' in idx and 'phase-h-status.js?v=gh11' in idx and 'navios-phase-gh11-20261101' in sw}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
