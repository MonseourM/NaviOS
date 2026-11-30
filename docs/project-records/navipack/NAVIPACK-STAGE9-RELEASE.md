# NaviPack Stage 9 and pre-Stage fixes
- Bundle Compile Preview now produces a package preview and never invokes HTML compilation.
- Build Contracts moved from localStorage to IndexedDB with awaited transactions and visible load/save failures.
- ZIP selection accepts spaced and uppercase filenames, extended ZIP MIME types, and repeat selection of the same file.
- Added storage/memory preflight, OPFS temporary staging for outputs over 200 MB when supported, startup/interruption cleanup, and transferable operation-worker infrastructure.
- Added optional established WinZip AES-256 encryption through bundled Zip.js. Passwords require confirmation, are not persisted, and are cleared after use.
