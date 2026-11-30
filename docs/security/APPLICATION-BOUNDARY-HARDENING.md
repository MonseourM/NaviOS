# NaviOS Application Boundary Hardening

## Purpose-specific limits

Security limits are not globally uniform. NaviComics and NaviPlayer are intentionally large-media applications, while backups and office documents are structured state/document imports and retain tighter limits.

### NaviComics

- Top-level compressed archive: 256 GiB.
- Declared expanded archive content: 1 TiB.
- Entries: 250,000.
- Individual page: 8 GiB, including JP2/JPEG 2000.
- Nested archive: 64 GiB, nesting depth four.
- Archive paths: 2,048 characters, normalized and traversal-safe.
- Duplicated paths and extreme ratios above 1000:1 for entries over 1 GiB are rejected.
- Pages remain lazy and are extracted only when viewed. The limits permit a tested 4.5 GiB JP2 page without allocating 4.5 GiB during archive inspection.

Browser address space, zip.js, filesystem and device memory may impose lower real-world limits. A declared allowance is not a promise that every phone can decode an 8 GiB image.

### NaviPlayer

Source audio/video imports and persisted folders have no media-byte ceiling. Files above 100 GiB remain eligible because playback uses browser File/Blob URLs rather than copying media into NaviPlayer storage. The `.npbackup.zip` restore format remains capped separately because it contains structured application state, not source media.

### NaviWriter and backups

Document and state imports retain tight format-specific ceilings. Those formats are expected to remain far smaller and are high-value parser targets.

## Boundary changes

- NaviPlayer and NaviWriter file-intent receivers require exact parent source, same origin, Blob payload, bounded names and normalized action/schema fields.
- NaviWriter rich import sanitization now removes dangerous URL schemes, form actions, inline style URL/expression payloads and supplies `noopener noreferrer` on links.
- Dormant console worker accepts at most 65,536 source characters, 1,000 log entries and 256 KiB output, has network/storage/import/worker APIs disabled, closes after a result, and remains subject to the parent three-second timeout.
- Service worker bypasses APIs, Authorization and Range requests; rejects HTML returned for code assets; avoids opaque caching; and caps general network cache entries at 64 MiB.
- NaviPlayer artwork validates decoded dimensions: 64 megapixels and 16,384 pixels per axis.

## Still deferred

A complete DOM-XSS sink migration and enforced Content Security Policy remain separate work. The code runner is incomplete and should not be promoted into a public application until its opaque-frame protocol receives a nonce-bound handshake rather than its current source-only sandbox communication.
