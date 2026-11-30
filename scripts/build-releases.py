from pathlib import Path
import shutil, zipfile, sys
root=Path(__file__).resolve().parents[1]
release=root/'release'
if release.exists(): shutil.rmtree(release)
static=release/'static'; connected=release/'connected'
shutil.copytree(root/'public',static)
# Connected artifact: canonical public plus services/sites and operator docs.
connected.mkdir(parents=True)
shutil.copytree(root/'public',connected/'public')
for name in ['remote','bypass-relay','bypass-site','test','tests','media-tests','refinement-tests','stabilization-tests']:
    p=root/name
    if p.exists(): shutil.copytree(p,connected/name)
for p in root.iterdir():
    if p.is_file() and p.suffix.lower() in {'.md','.txt','.yaml','.yml','.json'}:
        shutil.copy2(p,connected/p.name)

def pack(folder,name):
    z=release/name
    with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED,allowZip64=True) as out:
        for p in sorted(folder.rglob('*')):
            if p.is_file(): out.write(p,p.relative_to(folder))
pack(static,'NaviOS-static.zip')
pack(connected,'NaviOS-connected.zip')
print(release)
