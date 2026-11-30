from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]; js=(r/'public/phase-i-clipboard.js').read_text(); css=(r/'public/phase-i-clipboard.css').read_text(); idx=(r/'public/index.html').read_text(); sw=(r/'public/sw.js').read_text(); doc=(r/'docs/PHASE-I-OFFLINE-DEPLOYMENT.md').read_text()
checks={
 'BroadcastChannel tier 1':"new BroadcastChannel(CHANNEL)" in js,
 'fallback transport':"addEventListener('storage'" in js and 'navios-tote-broadcast' in js,
 'supported payloads':all(x in js for x in ["kind==='text'","kind==='link'","kind==='json'","kind==='files'"]),
 'file references not bytes':'File bytes remain in NaviOS Files' in js,
 'explicit clipboard gestures':'navigator.clipboard?.writeText' in js and 'navigator.clipboard?.readText' in js,
 'offline pack':'navitote-offline-v1' in js and '.navitote' in js,
 'pack limits and expiry':'2*1024*1024' in js and '7*864e5' in js,
 'optional encryption':all(x in js for x in ['PBKDF2','210000','AES-GCM','AES-256-GCM']),
 'object URL revoked':'URL.revokeObjectURL' in js,
 'mobile UI':'@media(max-width:620px)' in css,
 'portable deployment docs':all(x in doc for x in ['same HTTPS origin','file://','without Wi-Fi','USB','Bluetooth','WebRTC']),
 'loaded':'phase-i-clipboard.js?v=i1' in idx and 'phase-i-clipboard.css?v=i1' in idx,
 'worker':'navios-phase-i1-20261101' in sw,
}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
