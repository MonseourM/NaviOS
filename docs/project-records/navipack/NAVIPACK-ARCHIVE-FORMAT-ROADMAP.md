# Archive format roadmap
Additional archive formats are possible and remain an explicit product goal after the ZIP core is stable.

## Near-term, practical
- **TAR**: create/open with a small deterministic USTAR/PAX implementation.
- **GZIP**: create/open through `CompressionStream`/`DecompressionStream` where supported, plus a pinned local fallback.
- **TAR.GZ / TGZ**: compose TAR with GZIP. This is a strong candidate immediately after Chunk 8 ZIP hardening.

## Feasible through pinned WASM
- **BZIP2 / TAR.BZ2**: use a local bzip2 WASM engine.
- **XZ / TAR.XZ**: use a local liblzma/XZ WASM engine.
- **7z**: use a pinned 7-Zip-compatible WASM engine. This is substantially heavier and more memory-intensive than ZIP/TAR.

## Constrained
- **RAR extraction** is feasible with an appropriate local engine. **RAR creation is not planned** because interoperable creation tooling and licensing are materially constrained.
- Native installers, disk images, and self-extracting binaries remain inappropriate for an ordinary browser-only application without a trusted native helper.

NaviOS Files already contains local Zip.js and NaviPack reuses that implementation family. Chunk 8 remains the correct milestone for production ZIP creation, mutation, integrity, progress, cancellation, and worker execution. TAR/TAR.GZ should be the first archive expansion after Chunk 8 rather than being deferred indefinitely.
