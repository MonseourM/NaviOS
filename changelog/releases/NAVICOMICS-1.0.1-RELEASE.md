# NaviComics 1.0.1 launcher repair

The first build loaded the UMD distribution of zip.js through an ES-module named import. UMD exposes `globalThis.zip` and does not provide ES-module named exports, so NaviComics failed before its mutation observer could add the Comics launcher. The ZIP library now loads as a classic script before the NaviComics module, and the engine consumes the documented global namespace.

NaviPhotos now receives two redundant discoverable launch surfaces: Comics in the left navigation and Comics beside Import in the top toolbar. Event propagation is stopped so the existing NaviPhotos delegated click handler cannot consume the new control.
