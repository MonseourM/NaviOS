from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1];e=(r/'public/navicomics/engine.js').read_text();a=(r/'public/navicomics/app.js').read_text();c=(r/'public/navicomics/app.css').read_text();i=(r/'public/index.html').read_text();checks={'zip64':'ZipReader' in e,'nested':'child(x)' in e and 'cbz|cba' in e,'natural':'numeric:true' in e,'junk':'__MACOSX' in e,'jp2':'NaviImageCompat' in a,'folders':'webkitRelativePath' in e,'modes':all(x in a for x in ['Single','Spread','Manga','Webtoon']),'progress':'navicomics.progress' in a,'responsive':'@media(max-width:700px)' in c,'loaded':'navicomics/app.js?v=1' in i and 'navicomics/app.css?v=1' in i}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
