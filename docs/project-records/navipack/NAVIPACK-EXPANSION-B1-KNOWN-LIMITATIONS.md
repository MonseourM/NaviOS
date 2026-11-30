# Known limitations
- BZIP2 and XZ are buffer-oriented WASM engines. Inputs are transferred to a Worker without cloning, but each operation requires a contiguous ArrayBuffer.
- The hard per-operation limit is 1 GiB; recommended practical limits are lower on mobile devices.
- XZ presets 7–9 and large BZIP2 operations can be CPU/memory intensive and trigger NaviPack's slow-operation warning.
- Browser-rendered Worker tests remain pending; the exact engines were round-tripped in Node and checked with native bzip2/xz tools.
