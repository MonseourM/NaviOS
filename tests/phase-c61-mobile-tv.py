from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]; css=(r/'public/apps/naviplayer/css/tv-mode-fix.css').read_text(); idx=(r/'public/apps/naviplayer/index.html').read_text(); sw=(r/'public/sw.js').read_text()
tail=css[css.rfind('Phase C.6.1'):]
checks={'mobileNav hidden in TV':all(x in tail for x in ['body.tvMode .mobileNav','display:none!important','pointer-events:none!important','height:0!important']),'mobile transport inset':'@media(max-width:719px)' in tail and 'bottom:max(10px' in tail,'video reserve':'padding-bottom:82px!important' in tail,'cache':'build=c61' in idx and 'navios-phase-c61-20261101' in sw}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
