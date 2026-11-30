# Known limitations
- The scanner is intentionally static and regex/DOM-pattern based. Computed imports and runtime URL construction are classified as dynamic rather than guessed.
- JavaScript syntax checking uses the browser parser only for classic scripts without top-level import/export. Module grammar receives dependency parsing but not a full parser diagnostic in Chunk 3.
- HTML parsing captures common URL-bearing elements but is not a full HTML5 parser model.
- CSS parsing handles `@import` and `url()` literals; custom properties and computed runtime URLs remain dynamic.
- Scan execution is main-thread and intended for current Chunk 2 project sizes. Worker indexing and cancellation belong to later hardening.
