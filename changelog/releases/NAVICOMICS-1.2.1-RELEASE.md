# NaviComics 1.2.1

- Removed the retired internal NaviComics header row. Library and reader content now begin at the top of the NaviPhotos content pane and use the full available height.
- Fixed cover URLs being revoked when leaving the library for the reader. The page cache now protects every object URL retained by the cover cache, including during eviction and reader cleanup.
- Cover images use asynchronous decoding and lazy browser loading. A failed image removes its stale cached URL so a later library render can regenerate the cover instead of permanently showing broken alternative text.
- The reader and library retain the existing NaviPhotos sidebar, exclusive Comics selection, search, metadata titles, collections, prefetch, and zoom behavior.
