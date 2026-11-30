from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]; css=(r/'public/apps/naviwriter/css/board-viewer-small-display-fix.css').read_text(); idx=(r/'public/apps/naviwriter/index.html').read_text(); helpjs=(r/'public/phase-g-manual.js').read_text(); sw=(r/'public/sw.js').read_text(); app=(r/'public/apps/naviwriter/js/app.js').read_text()
checks={
'viewer exists':'retainedSourceViewerModal' in app and 'retainedSourceStage' in app,
'overlay isolated':'#retainedSourceViewerModal:not(.hidden)' in css and 'position:fixed!important' in css and 'contain:layout paint!important' in css,
'one-column stage':'grid-template-columns:minmax(0,1fr)!important' in css and 'grid-column:1!important' in css,
'image centered':'justify-self:center!important' in css and 'object-fit:contain!important' in css,
'narrow controls scroll':'@media(max-width:620px)' in css and 'overflow-x:auto!important' in css and 'flex-wrap:nowrap!important' in css,
'menus bounded':'max-width:min(92vw,360px)!important' in css and 'max-height:min(70dvh,560px)!important' in css,
'css loaded last':'board-viewer-small-display-fix.css?v=20261102-maint1' in idx,
'how-to updated':'In Board mode, open an attached document or image with View' in helpjs,
'cache advanced':'navios-maint-viewer1-20261102' in sw,
}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
