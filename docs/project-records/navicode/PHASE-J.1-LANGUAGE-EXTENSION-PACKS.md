# NaviCode language extension packs

## Clarified product direction
The simple declarative language profiles in the current review build are useful for lightweight syntax coloring, but they are not the intended final extensibility system.

The intended system accepts a prepackaged NaviCode Language Pack (`.nclanguage.zip`) containing only the capabilities missing from the installed NaviCode runtime. NaviOS must not attempt to rewrite or "strip" arbitrary JavaScript bundles after upload. JavaScript tree-shaking and dependency de-duplication are build-time operations; attempting them in the browser is unreliable and unsafe.

Instead, the packager targets a documented external API and marks the CodeMirror core as external. The resulting pack contains only a language parser/mode and optional trusted capabilities. NaviCode validates the manifest, hashes every file, checks API and CodeMirror compatibility, rejects duplicate package IDs and conflicting extensions, and stores the accepted files locally.

## Proposed manifest
```json
{
  "format": "navicode-language-pack@1",
  "id": "org.example.rust",
  "name": "Rust",
  "version": "1.0.0",
  "navicodeApi": "1",
  "codeMirror": "6",
  "extensions": ["rs"],
  "entry": "language.js",
  "capabilities": ["syntax"],
  "files": {
    "language.js": "sha256-BASE64_DIGEST"
  }
}
```

## Trust levels
- **Data-only packs** use NaviCode's safe StreamLanguage profile format and may be installed directly.
- **Code packs** contain executable JavaScript. They must be clearly identified, integrity checked, reviewed/signed, and enabled with explicit user consent. They run with the editor's privileges and therefore cannot be treated as ordinary documents.
- **Runtime/preview packs** such as Pyodide for Python or WebAssembly toolchains for Rust are separate from syntax packs. A language parser lets NaviCode edit a language. It does not execute that language.

## Deduplication rule
Pack authors must bundle with NaviCode's CodeMirror API as an external dependency. NaviOS rejects packs that include another copy of `@codemirror/state`, `@codemirror/view`, or the base `codemirror` package because duplicate CodeMirror state classes can break extension recognition. NaviOS de-duplicates by package ID, version, and content hash; it does not mutate uploaded JavaScript.
