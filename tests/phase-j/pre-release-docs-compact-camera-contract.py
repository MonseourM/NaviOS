from pathlib import Path
import re,sys
r=Path(__file__).resolve().parents[2];read=(r/'README.md').read_text();known=(r/'KNOWNISSUES.md').read_text();change=(r/'CHANGELOG.md').read_text();cam=(r/'public/navicamera-redesign.css').read_text();nc=(r/'public/apps/navicode/index.html').read_text();np=(r/'public/apps/navipack/index.html').read_text();notice=(r/'public/compact-workspace-notice.js').read_text();sw=(r/'public/sw.js').read_text()
w=lambda s:len(re.findall(r"\b[\w’-]+\b",s))
shots=['navios-desktop.png','app-shelf-and-windows.png','naviplayer-library.png','naviwriter-editor.png','navicomics-reader.png','files-and-folders.png','mobile-layout.png','backup-and-restore.png']
apps=['Files','NaviWriter','NaviPlayer','NaviComics','NaviPhotos','NaviCamera','NaviCode','NaviPack','NaviStatus']
checks={'README >1000 words':w(read)>1000,'Knownissues >1000 words':w(known)>1000,'Changelog >1000 words':w(change)>1000,'all screenshot placeholders':all(x in read for x in shots),'app catalog':all(x in read for x in apps),'install before apps':read.find('## Install')<read.find('## Applications'),'NaviBypass backend docs':'## Connect NaviBypass' in read,'NaviCode backend docs':'## Connect a NaviCode backend' in read,'camera duplicate pseudo removed':'.camera-pro:after{display:none!important' in cam,'quick controls before recents':'margin-top:0!important' in cam and 'margin-top:164px!important' in cam,'compact dismissible':'Continue anyway' in notice and 'sessionStorage' in notice,'NaviCode notice loaded':'compact-workspace-notice.js' in nc,'NaviPack notice loaded':'compact-workspace-notice.js' in np,'offline notice':all(x in sw for x in ['compact-workspace-notice.js','compact-workspace-notice.css'])}
for n,v in checks.items():print(('PASS' if v else 'FAIL')+': '+n)
print('WORDS',w(read),w(known),w(change))
if not all(checks.values()):sys.exit(1)
