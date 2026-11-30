# NaviOS Third-Party Notices

This file is the front door for third-party licensing. Full texts are in the root `LICENSES/` directory so they remain easy to locate in source archives and deployed artifacts.

## Media and NaviPlayer

| Component | Distributed path | License text |
|---|---|---|
| hls.js 1.6.13 | `public/apps/naviplayer/vendor/hls/hls.min.js` | `LICENSES/hls.js-1.6.13-Apache-2.0.txt` |
| jsmediatags browser bundle | `public/apps/naviplayer/js/vendor/jsmediatags.min.js` | `LICENSES/jsmediatags-BSD-3-Clause.txt` |
| music-metadata browser bundle | `public/apps/naviplayer/js/vendor/music-metadata.bundle.js` | `LICENSES/music-metadata-MIT.txt` |

## Documents and NaviWriter

| Component | Distributed path | License text |
|---|---|---|
| JSZip browser bundle | `public/apps/naviwriter/js/vendor/jszip.min.js` | `LICENSES/jszip-MIT-or-GPL-3.0.txt` (NaviOS relies on the MIT option) |
| Mammoth browser bundle | `public/apps/naviwriter/js/vendor/mammoth.browser.min.js` | `LICENSES/mammoth-BSD-2-Clause.txt` |
| PDF.js 3.11.174 and worker | `public/apps/naviwriter/js/vendor/pdf.min.js`, `pdf.worker.min.js`, and `public/vendor/pdfjs/` | `LICENSES/pdfjs-3.11.174-Apache-2.0.txt` |
| officeparser browser bundle | `public/apps/naviwriter/js/vendor/officeparser/` | `LICENSES/officeparser-MIT.txt` |
| Tiptap/ProseMirror editor bundle | `public/apps/naviwriter/js/vendor/navitiptap.bundle.js` | `LICENSES/tiptap-MIT.txt`, `LICENSES/prosemirror-MIT.txt` |
| Tesseract.js runtime/worker | `public/apps/naviwriter/js/vendor/tesseract/tesseract.min.js`, `worker.min.js` | `LICENSES/tesseract.js-Apache-2.0.txt` |
| Tesseract.js Core WASM/loader | `public/apps/naviwriter/js/vendor/tesseract/tesseract-core*` | `LICENSES/tesseract.js-core-Apache-2.0.txt` |
| Tesseract OCR English trained data | `public/apps/naviwriter/js/vendor/tesseract/tessdata/eng.traineddata.gz` | `LICENSES/tesseract-ocr-and-tessdata-Apache-2.0.txt` |

## Provenance note

Several historical bundles predate this notice inventory and did not preserve an exact package lock beside the generated asset. The license families above are therefore reproduced conservatively, but an unknown legacy bundle version is not falsely claimed. Future vendor refreshes should be reproducible from an exact lockfile and should update this inventory. The pinned hls.js version is exact and recorded separately in `public/apps/naviplayer/vendor/hls/VERSION.txt`.

NaviOS itself does not claim ownership of third-party code. Copyright remains with the respective authors and contributors. No trademark rights are granted by this notice.

| OpenJPEG JS/WASM 1.3.6 | `public/vendor/openjpeg/` | `LICENSES/openjpeg-codec-MIT.txt` |


## @zip.js/zip.js 2.8.17
- License: BSD-3-Clause
- Asset: `public/vendor/zipjs/zip.js`
- Use: NaviComics ZIP64 and nested archives.

## CodeMirror 6 and Lezer packages (NaviCode)
NaviCode includes a locally bundled CodeMirror 6 editor runtime and its CodeMirror/Lezer dependency family. All included packages are distributed under the MIT License. Exact pinned versions are recorded in `public/apps/navicode/vendor/codemirror/package-lock.json`; the primary license text is stored at `LICENSES/codemirror6/LICENSE.txt`. Upstream project: https://codemirror.net/

## bzip2-wasm 1.0.1
- Upstream: https://github.com/misterhat/bzip2-wasm
- SPDX/license: bzip2-1.0.6-style license; bundled implementation contains bzip2 1.0.8.
- Distributed paths: `public/apps/navipack/vendor/bzip2/`
- Modified: no; copied from the npm package. Worker orchestration is original NaviPack code.

## lzma-wasm 1.0.7
- Upstream: https://github.com/Wu-Yijun/lzma-wasm
- SPDX: MIT OR Apache-2.0
- Distributed path: `public/apps/navipack/vendor/lzma/index.js`
- Modified: no; copied from the npm package ESM distribution. The WASM payload is base64-inlined upstream.

## node-unrar-js 2.0.2
- Upstream: https://github.com/YuJianrong/node-unrar.js
- Wrapper license: MIT. Bundles the official RARLAB UnRAR extraction source; use is extraction-only and does not permit use to recreate the RAR compression algorithm.
- Distributed path: `public/apps/navipack/vendor/unrar/`
- NaviPack provides no RAR creation path. Multi-volume archives are not supported by this engine.

## 7z-wasm 1.2.0
- Upstream: https://github.com/use-strict/7z-wasm
- Based on 7-Zip 24.09.
- License: GNU LGPL 2.1 or later plus the UnRAR restriction for the bundled decompression code.
- Distributed path: `public/apps/navipack/vendor/7z/`
- NaviPack uses the engine in a dedicated lazy Worker. RAR creation remains unavailable.

## TypeScript 5.7.3
- Upstream: https://github.com/microsoft/TypeScript
- SPDX: Apache-2.0
- Distributed path: `public/apps/navicode/vendor/typescript/typescript.js`
- Modified: no. Loaded only inside NaviCode's J.2 project Worker.
