# Known limitations
- Chunk 6 plans and previews asset/worker placement. Chunk 7 generates final runnable outputs and performs final path injection.
- The embedded registry is an intermediate representation. `navipack://asset:*` references are resolved by Chunk 7 output builders, not by ordinary browsers directly.
- Blob workers are supported only when the worker source is self-contained. Module workers with local imports remain external pending Chunk 7 graph output.
- Service Workers cannot function inside portable single HTML and are retained only for release-folder/PWA strategy.
- Media and PDF files remain external by default even when moderately sized to avoid explosive base64 growth.
- URL rewriting is literal/static and cannot resolve computed runtime paths.
