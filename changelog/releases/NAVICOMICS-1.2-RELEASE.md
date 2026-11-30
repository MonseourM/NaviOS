# NaviComics 1.2

- Folder imports derive each visible title from the final folder that directly contains the pages. Archive extensions are omitted from default titles.
- The first naturally sorted page is decoded as the comic cover. Collection covers use the first page of the first nested issue. Two cover jobs run concurrently.
- Display titles and comma-separated collection assignments are editable through each card's overflow button. Source files and archive names are never changed.
- Search covers display titles and collection names. The collection filter and New collection control organize mixed libraries.
- Entering Comics clears NaviPhotos' active section styling before highlighting Comics, preventing Library and Comics from appearing selected together.
- Redundant NaviComics header navigation was removed. NaviPhotos' left navigation remains the app-level navigation.
- Reader zoom supports 25%–400%, plus/minus buttons, keyboard +/- shortcuts, and Fit reset.
- Decoded pages use a bounded 12-page object-URL cache; adjacent pages are prefetched after rendering to reduce page-turn delays.
