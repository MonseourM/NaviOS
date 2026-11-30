from pathlib import Path
import re,sys
r=Path(__file__).resolve().parents[2]
texts=[]
for p in r.rglob('*'):
 if p.is_file() and p.suffix.lower() in {'.md','.txt','.html'} and 'node_modules' not in p.parts:
  try:texts.append((p,p.read_text(errors='ignore')))
  except:pass
joined='\n'.join(t for _,t in texts)
read=(r/'README.md').read_text();sec=(r/'SECURITY.md').read_text();audit=(r/'docs/security/SECURITY-AUDIT.md').read_text()
checks={'AI model':'Microsoft Copilot powered by GPT-5.6' in read,'AI majority work':'performed most of the code implementation' in read,'owner guidance':'owner directed the project' in read,'no unreleased wording':not re.search(r'\bunreleased\b',joined,re.I),'no owner email request':not re.search(r'email\s+(?:the\s+)?(?:owner|maintainer|repository)|contact the repository owner',joined,re.I),'private GitHub reporting':'GitHub Private Vulnerability Reporting' in sec and 'private draft security advisory' in sec,'audit exists':len(audit)>4000,'CSP finding':'SA-01' in audit and 'Report-Only' in audit,'dynamic execution finding':'SA-02' in audit and 'new Function' in audit,'profile finding':'SA-03' in audit,'remote finding':'SA-04' in audit,'archive finding':'SA-05' in audit,'DOM finding':'SA-06' in audit,'service worker finding':'SA-07' in audit}
for n,v in checks.items():print(('PASS' if v else 'FAIL')+': '+n)
if not all(checks.values()):
 for p,t in texts:
  if re.search(r'\bunreleased\b|email\s+(?:the\s+)?(?:owner|maintainer|repository)|contact the repository owner',t,re.I): print('RESIDUAL',p.relative_to(r))
 sys.exit(1)
