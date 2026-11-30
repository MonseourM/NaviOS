from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]; js=(r/'public/phase-d-camera.js').read_text(); css=(r/'public/phase-d-camera.css').read_text(); idx=(r/'public/index.html').read_text(); app=(r/'public/app.js').read_text(); sw=(r/'public/sw.js').read_text()
checks={
 'NaviCamera first class name':"id:'camera',name:'NaviCamera'" in app,
 'four layer desktop':all(x in css for x in ['.camera-stage','.camera-capture','.camera-modes','.phase-d-recents']),
 'desktop recent side strip':'grid-column:2!important' in css and 'phase-d-recents-toggle' in js,
 'mobile full bleed':'@media(max-width:720px)' in css and 'inset:0!important' in css,
 'mobile settings sheet':'bottom:max(10px,env(safe-area-inset-bottom))' in css,
 'orientation controls':'orientation:landscape' in css,
 'screenshots':'getDisplayMedia' in js and "stamp('Screenshot','png')" in js,
 'screen recording':'new MediaRecorder' in js and "stamp('Screen-recording','webm')" in js,
 'required states':all(x in js for x in ['permission-not-requested','permission-denied','no-camera','no-microphone','in-use','initializing','ready','recording','processing','storage-failed']),
 'capture storage':"NaviFS.create('camera'" in js,
 'NaviStatus reporting':"type:'navios-app-error'" in js,
 'assets loaded':'phase-d-camera.css?v=d1' in idx and 'phase-d-camera.js?v=d1' in idx,
 'worker generation':'navios-phase-d1-20261101' in sw,
}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
