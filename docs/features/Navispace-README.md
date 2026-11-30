# NaviOS Navispace integration build

## Deployment
For static hosting, deploy the contents of `navios/public` including the entire `apps` folder. No npm build is needed for these app integrations. The existing proxy/remote backends remain separate and are not activated by static hosting. Back up your current site and app data before replacing files. Keep the same origin to retain that origin's existing IndexedDB data.

## Included apps and versions
NaviWriter Pro 42.0.0 and NaviPlayer Pro 12.16.0 are bundled from your attachments. Their upstream versions are retained. NaviOS is labeled `1.0.0-integration.1`, an assigned integration-build identifier, not an inferred previous version. Bridge version 1.0.0. Settings > Navispace & versions shows these and database record counts, plus whole-origin usage (not fabricated per-app byte totals).

## Files handoff
Launch Writer/Player from their existing launcher positions. Each opens its real app in a NaviOS window. The app wrapper has Open from Files. Files context menus include Open in NaviWriter/Player. Media and native Writer containers open in their associated apps by default. Other supported documents can be explicitly sent to Writer. Import remote/WebDAV files into local Files first.

Writer uses its existing importers, including review/confirmation flows. Save native copy writes a new .navidoc into a selected Files folder. Save project copy and workspace backup use the existing native formats. Update linked file is explicit and checks the source modified time before overwriting. Writer autosave remains in NaviWriterDB, not in the Files copy. Closing a Writer window attempts a save and leaves the window open if it fails.

Player receives media from Files and remembers Files IDs for reconnection. Original media bytes remain in Files; metadata and Player settings stay in its own database. Trash/deletion makes those references unavailable. Save queue playlist writes an M3U with NaviOS file references; these references are NaviOS-specific, not portable filesystem paths. External streams are not imported by this bridge. Existing standalone Player playlist workflows remain available.

## Storage and limitations
App schemas are not merged or renamed. Existing data on another website origin does not transfer automatically; use the apps' native export/import workflows. Same-origin bundled apps are trusted and can access origin storage; this is not secure multi-user isolation. Reset/cache-clear behavior needs care because storage is origin-wide.

The service worker asset list includes bundled app resources. Offline reload was not successfully verified in this run. Player's blocking external HLS script was removed to prevent network-dependent startup; HLS streams may require a separately bundled HLS library. Ordinary local media still uses the original Player path. No claim that every format or feature was tested.

See Navispace-Test-Report.txt for passed checks and remaining unverified areas. This is an integration test build, not a certified production release.
