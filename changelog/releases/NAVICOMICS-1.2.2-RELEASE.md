# NaviComics 1.2.2 — image rendering repair

The reader's LRU page cache could revoke a Blob URL that was still assigned to the visible page. A prefetched page could become old in insertion order; later prefetching then evicted that URL while the image remained on screen, producing broken-image alternative text. The same cache race could affect a cover after library/reader transitions.

Visible reader URLs and cover URLs are now pinned against eviction. Cache hits refresh LRU order. Reader draws use a generation token so an older asynchronous JP2 decode cannot overwrite a newer page. Images are created as DOM nodes, use asynchronous decode, and invalidate only their own stale page-cache entry on failure. Cleanup cancels pending renders before revoking disposable URLs.
