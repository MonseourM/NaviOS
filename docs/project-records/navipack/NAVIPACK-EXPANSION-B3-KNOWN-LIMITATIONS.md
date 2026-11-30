# Known limitations
- 7z staging uses the engine's in-memory filesystem. The hard operation limit is 1 GiB and practical mobile limits are lower.
- Solid archives can improve compression but make selective extraction and recovery more expensive; solid mode defaults off.
- 7z level is conservatively capped at 7. The Maximum profile uses a 64 MiB LZMA2 dictionary.
- The WASM is cached for offline availability, but it is fetched and instantiated only inside the Worker after explicit consent.
- Rendered browser Worker behavior remains a Stage 12 target; the exact engine passed Node create/test/extract with AES-256 header encryption and Unicode paths.
