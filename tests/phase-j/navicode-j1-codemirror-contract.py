from pathlib import Path
import re,sys,json
root=Path(__file__).resolve().parents[2]
app=root/'public/apps/navicode'
js=(app/'navicode.js').read_text(); html=(app/'index.html').read_text(); sw=(root/'public/sw.js').read_text(); bundle=(app/'vendor/codemirror/navicode-codemirror.bundle.js').read_text(errors='ignore')
checks={
 'bundle exists and substantial': len(bundle)>1_000_000,
 'bundle before app': html.index('navicode-codemirror.bundle.js')<html.index('navicode.js'),
 'native textarea removed': '<textarea id="editor"' not in html,
 'CodeMirror view': 'new CM.EditorView' in js,
 'multiple selections': 'allowMultipleSelections' in js,
 'dynamic language compartment': 'languageCompartment' in js and '.reconfigure' in js,
 'custom profiles local': 'navicode-language-profiles-v1' in js,
 'custom profiles declarative': 'JSON.parse' in js and 'customMode' in js,
 'custom profile limits': '.slice(0,500)' in js and '.slice(0,20)' in js,
 'no profile eval': not re.search(r'(eval|new Function)\s*\([^\n]*profile',js,re.I),
 'offline bundle': 'apps/navicode/vendor/codemirror/navicode-codemirror.bundle.js' in sw,
 'license': (root/'LICENSES/codemirror6/LICENSE.txt').exists(),
 'lock provenance': (app/'vendor/codemirror/package-lock.json').exists(),
 'source map': (app/'vendor/codemirror/navicode-codemirror.bundle.js.map').exists(),
}
for n,v in checks.items(): print(('PASS' if v else 'FAIL')+': '+n)
if not all(checks.values()):sys.exit(1)
