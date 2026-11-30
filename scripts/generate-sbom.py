#!/usr/bin/env python3
from pathlib import Path
import json,datetime
root=Path(__file__).resolve().parents[1]; components=[]
for pkg in [root/'package.json',root/'bypass-relay/package.json']:
    if not pkg.exists(): continue
    data=json.loads(pkg.read_text())
    for scope in ('dependencies','devDependencies'):
        for name,version in sorted(data.get(scope,{}).items()):components.append({'type':'library','name':name,'version':version.lstrip('^~'),'purl':f'pkg:npm/{name}@{version.lstrip("^~")}'})
req=root/'remote/requirements.txt'
if req.exists():
    for line in req.read_text().splitlines():
        line=line.strip()
        if not line or line.startswith('#'):continue
        name,_,version=line.partition('==');components.append({'type':'library','name':name,'version':version or 'unspecified','purl':f'pkg:pypi/{name}@{version}' if version else f'pkg:pypi/{name}'})
sbom={'bomFormat':'CycloneDX','specVersion':'1.5','serialNumber':'urn:uuid:navios-generated','version':1,'metadata':{'timestamp':datetime.datetime.now(datetime.timezone.utc).isoformat(),'component':{'type':'application','name':'NaviOS'}},'components':components}
(root/'SBOM.cdx.json').write_text(json.dumps(sbom,indent=2)+'\n');print(f'PASS: SBOM generated with {len(components)} package components')
