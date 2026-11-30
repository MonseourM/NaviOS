#!/usr/bin/env python3
from pathlib import Path
import json,re
root=Path(__file__).resolve().parents[1]/'public'; findings=[]
patterns={'inline-script':re.compile(r'<script(?:\s[^>]*)?>(?!\s*</script>)',re.I),'inline-handler':re.compile(r'\son[a-z]+\s*=',re.I),'eval-like':re.compile(r'\b(?:eval|new\s+Function)\s*\('),'srcdoc':re.compile(r'\bsrcdoc\b'),'dynamic-script':re.compile(r'createElement\(["\']script["\']\)',re.I)}
for path in root.rglob('*'):
    if not path.is_file() or path.suffix.lower() not in {'.html','.js','.mjs'} or 'vendor' in path.parts or path.name.endswith('.min.js'):continue
    text=path.read_text(errors='ignore')
    for name,pattern in patterns.items():
        count=len(pattern.findall(text))
        if count:findings.append({'file':str(path.relative_to(root.parent)),'type':name,'count':count})
report={'generatedBy':'scripts/csp-compat-report.py','note':'Inventory only; review each finding before CSP enforcement.','totals':{},'findings':findings}
for item in findings:report['totals'][item['type']]=report['totals'].get(item['type'],0)+item['count']
(root.parent/'docs/security/CSP-COMPATIBILITY-REPORT.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report['totals'],sort_keys=True))
