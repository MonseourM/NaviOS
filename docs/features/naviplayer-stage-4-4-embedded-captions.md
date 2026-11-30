# NaviPlayer Stage 4.4: Embedded caption tracks

NaviPlayer now discovers browser-exposed native `subtitles` and `captions` TextTracks after metadata/source changes and presents Off plus each available track in the existing Captions control. Only one track is shown at a time. Labels, language codes, and embedded/external source are displayed.

The last chosen language/label preference is remembered. Imported SRT/VTT tracks are explicitly marked External and share the same selector. Support remains browser-native: NaviPlayer does not demux unsupported MKV streams or bitmap subtitles.

Desktop tool resize now has a 44 px corner target, larger visible grip, Resize hover hint, pointer capture, and a live outline. Mobile still disables freeform resizing.
