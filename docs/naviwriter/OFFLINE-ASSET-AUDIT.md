# NaviWriter offline asset audit

## Compared packages
- Standalone `naviwriter.zip`
- Embedded NaviWriter from `NaviOS Phase B.5 Verified`

## Inventory result
The standalone application contains 50 files. The embedded application contains the same 50 baseline files plus two NaviOS-only stabilization files:

- `css/phase-b-fixes.css`
- `js/phase-b4-runtime.js`

Across shared paths, 45 files are byte-identical and five are different because the NaviOS copy contains integration, Phase B, export-layout, or theme changes:

- `index.html`
- `js/app.js`
- `js/export-tree-preview.js`
- `js/export.js`
- `js/themes.js`

There are no standalone-only files.

## PDF.js auxiliary resources
Neither package contains:

- `vendor/pdfjs/cmaps/`
- `vendor/pdfjs/standard_fonts/`
- `vendor/pdfjs/wasm/`

Neither package configures `cMapUrl`, `cMapPacked`, `standardFontDataUrl`, or `wasmUrl`. Both use the same adapter call:

```js
pdfjsLib.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) })
```

Therefore the 168 CMap, 16 standard-font, and seven PDF.js WASM paths in the historical NaviOS service-worker manifest were stale speculative entries, not resources used by this NaviWriter implementation. They are unnecessary for reproducing the standalone application's current behavior.

This does not mean those resources could never improve support for specialized PDFs. Adding them would be a new PDF.js capability project requiring a version-matched distribution, explicit PDF.js configuration, licenses, file-size review, and representative PDF tests. It is not a restoration of files present in standalone NaviWriter.

## Offline conclusion
The current NaviWriter's offline requirement is satisfied by caching the files it actually ships and references. Build validation must fail on missing local HTML references and service-worker core entries. It must not invent auxiliary assets merely because PDF.js distributions sometimes provide them.
