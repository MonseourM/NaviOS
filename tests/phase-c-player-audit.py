from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]
css=(r/'public/apps/naviwriter/css/app.css').read_text(); fixes=(r/'public/apps/naviwriter/css/phase-b-fixes.css').read_text(); runtime=(r/'public/apps/naviwriter/js/phase-b4-runtime.js').read_text(); app=(r/'public/app.js').read_text(); idx=(r/'public/apps/naviwriter/index.html').read_text(); report=(r/'PHASE-C.1-NAVIPLAYER-AUDIT.md').read_text()
checks={
 'mobile title hierarchy': '@media (max-width:719px)' in css and '-webkit-line-clamp:2' in css and '.doc-descendant-count' in css,
 'B.7 watermark removed': 'Semantic Export B.7' not in fixes,
 'runtime build mark removed': 'phaseB4Mark' not in runtime and 'document.body.append(mark)' not in runtime,
 'writer cache advanced': 'apps/naviwriter/index.html?build=c1' in app and 'css/app.css?build=c1' in idx,
 'Phase C report': 'C1-01' in report and 'Recommended repair order' in report,
}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
