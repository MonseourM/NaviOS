# NaviComics 1.2.4 — deterministic image lifecycle

The prior repair continued to cache object URLs. Blob URLs are view resources, not durable decoded-image records; asynchronous JP2 cover generation, reader transitions, prefetch, and bounded eviction still allowed lifecycle conflicts.

NaviComics now caches decoded image Blobs, not reader object URLs. Concurrent requests for the same page share one decode promise. Every reader render creates fresh object URLs from stable cached Blobs and revokes only the URLs owned by the previous render. Covers retain a separate URL lifecycle. Stale render generations are discarded, empty decode results are rejected, and a failed page removes its decoded Blob so selecting the page again performs a genuine decode retry.
