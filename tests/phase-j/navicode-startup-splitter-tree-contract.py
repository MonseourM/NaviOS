from pathlib import Path
import sys
root=Path(__file__).resolve().parents[2];app=root/'public/apps/navicode';js=(app/'navicode.js').read_text();html=(app/'index.html').read_text();css=(app/'navicode.css').read_text()
checks={'no removed preview dialog reference':"$('#previewDialog')" not in js and 'id="previewDialog"' not in html,'optional tree listener':"$('#fileTree')?.addEventListener" in js,'FS listener wrapper':"addEventListener?.('change',()=>refreshTree(false))" in js,'event not force':"force=force===true" in js,'split divider markup':'id="previewDivider"' in html,'pointer capture':'setPointerCapture' in js,'right-edge drag math':'rect.right-event.clientX' in js,'compact bottom drag math':'rect.bottom-event.clientY' in js,'split bounded':'Math.min(max,px)' in js,'split persisted':'state.settings.previewSize=size' in js,'native CSS resize disabled':'resize:none!important' in css,'new file persisted':'await FS().create(parent,name,blob' in js,'new file opened':'await openFile(id)' in js,'new folder cache verified':"!FS()?.get(id)" in js}
for n,v in checks.items():print(('PASS' if v else 'FAIL')+': '+n)
if not all(checks.values()):sys.exit(1)
