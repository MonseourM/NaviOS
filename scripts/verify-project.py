from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
errors=[]
for p in root.rglob('*'):
    if p.name=='.DS_Store' or p.name.startswith('._') or '__MACOSX' in p.parts:
        errors.append(f'macOS metadata: {p.relative_to(root)}')
for required in ['public/index.html','public/apps/naviwriter','public/apps/naviplayer','public/runtime-config.js','public/runtime-capabilities.js','remote','bypass-relay','bypass-site','services/README.md','UNIFIED-REPOSITORY.md']:
    if not (root/required).exists(): errors.append(f'missing: {required}')
if errors:
    print('\n'.join(errors)); sys.exit(1)
print('PASS: canonical project structure and metadata checks')
