#!/usr/bin/env python3
from pathlib import Path
import hashlib,sys
root=Path(__file__).resolve().parents[1]; manifest=root/'LICENSES/VENDORED-ASSET-SHA256.txt'; failures=[]
for line in manifest.read_text().splitlines():
    line=line.strip()
    if not line or line.startswith('#'): continue
    expected,name=line.split(None,1); path=root/name
    if not path.is_file(): failures.append(f'missing: {name}'); continue
    actual=hashlib.sha256(path.read_bytes()).hexdigest()
    if actual!=expected: failures.append(f'hash mismatch: {name}')
if failures:
    print('\n'.join(failures),file=sys.stderr);sys.exit(1)
print(f'PASS: {sum(1 for x in manifest.read_text().splitlines() if x.strip() and not x.startswith("#"))} vendored assets verified')
