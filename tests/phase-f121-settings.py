from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]; js=(r/'public/phase-f-settings.js').read_text(); css=(r/'public/phase-f-settings.css').read_text(); idx=(r/'public/index.html').read_text(); sw=(r/'public/sw.js').read_text()
checks={'extends existing FinalSettings windows':"const finalRender=FinalSettings.render" in js and "section==='windows'" in js,'does not add duplicate sidebar section':'data-settings-section' not in js,'app toggles':'Upper window bars' in js and 'setTitlebarHidden' in js,'integrated separator':'phase-f-window-settings' in css and 'border-top:1px solid var(--line)' in css,'cache':'phase-f-settings.js?v=f121' in idx and 'navios-phase-f121-20261101' in sw}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
