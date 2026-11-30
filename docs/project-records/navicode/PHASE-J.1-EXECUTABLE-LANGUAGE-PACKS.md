# NaviCode executable language packs

NaviCode accepts `.nclanguage.zip` or `.zip` language packs from **More > Install language pack**. Executable packs can add a real CodeMirror 6 extension for syntax parsing, highlighting, indentation, folding, autocomplete, linting, or formatting. They do not automatically provide a language runtime. Python execution still requires a separate runtime such as a reviewed local Pyodide bundle; Rust execution requires a separate WebAssembly or connected toolchain.

## Required archive files
- `manifest.json`
- `language.js`
- Optional `LICENSE.txt`
- Optional `README.md`

Archives are limited to 10 MB compressed, 12 MB expanded, 20 entries, and 5 MB per entry. Paths are normalized and traversal is rejected. Unknown files are rejected.

## Registration API
`language.js` must be prebundled with NaviCode's CodeMirror core treated as external and call:

```javascript
NaviCodeLanguagePacks.register('org.example.language', ({CM, manifest}) => {
  return CM.StreamLanguage.define({
    token(stream) {
      stream.next();
      return null;
    }
  });
});
```

The pack must not include another copy of `codemirror`, `@codemirror/state`, or `@codemirror/view`. Duplicate CodeMirror state classes are rejected because they can make legitimate extensions fail identity checks.

## Installation and trust
NaviCode verifies the manifest, semantic version, API versions, capabilities, archive limits, declared SHA-256 digest, duplicate ID/version/hash, and extension conflicts. It also performs a conservative source scan for obvious network, storage, DOM, dynamic evaluation, and duplicate-core access. A user must then explicitly acknowledge that the package contains executable JavaScript.

Static inspection is not a security sandbox and cannot prove arbitrary JavaScript safe. Packs execute inside NaviCode after explicit consent. Installed source is hashed again at every startup; changed or failing packs are disabled. Removing a pack deletes its persisted record and active registration.

## Demonstration pack
A complete `Glimmer Example` package is included at `tests/phase-j/fixtures/glimmer-example.nclanguage.zip`. It claims `.glimmer` files and highlights a few demonstration tokens. The editable source and manifest are in `docs/navicode-language-pack-example/`.
