# NaviPlayer Stage 4.2: Artwork backup and restore

Artwork backup classifies only provable JPEG, PNG, WebP, and GIF records. Embedded/cached covers and known `video-thumb-v2|` thumbnails are distinguished; remote HTTP(S) URLs remain references and are never fetched.

Images are SHA-256-addressed under `artwork/objects/`, deduplicated, indexed in `artwork/artwork-index.json`, and reported in `artwork/artwork-report.json`. Custom backup offers References only, Covers only, and Covers plus generated thumbnails. Full backup uses Covers only.

Restore verifies each object hash. Merge restores missing cache records; Replace Selected may overwrite artwork and keeps rollback copies. Individual objects are capped at 25 MiB and total binary artwork at 1 GiB.
