# NaviOS Phase D.2 — extended gallery image formats

NaviPhotos now recognizes JPEG 2000 family extensions (`.jp2`, `.j2k`, `.j2c`, `.jpc`, `.jpx`) and decodes them locally with pinned `@cornerstonejs/codec-openjpeg` 1.3.6 WebAssembly before creating gallery thumbnails or viewer URLs. Originals remain untouched in NaviOS Files; only temporary PNG display blobs are generated.

The gallery also explicitly recognizes efficient browser-native formats AVIF, WebP, and APNG. PNG, JPEG, GIF, BMP, ICO, and SVG behavior is preserved. Browser-native formats remain zero-conversion; JPEG 2000 conversion is lazy and occurs only when a tile or full viewer needs the image.

The OpenJPEG codec, WASM, README, MIT license, and central third-party notice entry are included locally. No CDN is used.
