from pathlib import Path
import sys
root=Path(__file__).resolve().parents[2];p=root/'public/apps/navipack';app=(p/'js/app.js').read_text();c=(p/'js/build-contract.js').read_text();b=(p/'js/bundle-manager.js').read_text();e=(p/'js/export-manager.js').read_text();sw=(root/'public/sw.js').read_text()
checks={'intent field':'projectIntent' in c and 'Auto-detect' in app,'conditional entry':'Entry point is required for application output modes.' in c,'auto fallback':"x.entryPoint?'application':'bundle'" in c,'bundle output':'bundle-archive' in c and 'Bundle archive' in app,'bundle bypass compiler':"contract.resolvedIntent === 'bundle'" in e and 'packagePlan' in e,'deterministic sort':"sort((a,b)=>a.path.localeCompare(b.path))" in b,'inventory':'navipack-inventory.json' in b,'checksums':'SHA256SUMS.txt' in b,'build metadata':'navipack-build.json' in b,'exclusions':'contract.exclusions' in b,'entry UI disabled':'elements.entryPoint.disabled=bundle' in app,'bundle controls':'bundleInventory' in app and 'bundleChecksums' in app,'offline':'bundle-manager.js' in sw}
for n,v in checks.items():print(('PASS' if v else 'FAIL')+': '+n)
if not all(checks.values()):sys.exit(1)
