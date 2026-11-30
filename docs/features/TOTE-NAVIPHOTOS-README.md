# NaviOS: Tote + NaviPhotos, stage one

This release concentrates on local file access, clipboard history, photo organization and reversible still-image editing. It does not claim complete ChromeOS or macOS feature parity.

## Tote 2.0

A full draggable/resizable workspace replaces the basic native Tote page. Overview, pinned files, recent files, downloads, captures and clipboard collections have search, thumbnail cards, grid/list views, multi-selection, file actions and local drag-and-drop. Pinned files can be reordered by dragging within the Pinned collection. Open, rename, reveal in Files, export, and dock/desktop pin actions use existing NaviOS integrations. The current dock uses the Tote app entry; the legacy standalone Files Tote popover remains available there.

Clipboard history supports text snippets, PNG clipboard images and internal Files references. Use Read current clipboard, the explicit Paste area, or Add text snippet. Copy/cut capture within NaviOS and same-origin bundled app frames is opt-in. Ctrl+Shift+V opens Tote's Clipboard collection, although the host browser may reserve that shortcut. External clipboard reads require browser permission; no background system clipboard polling is performed. Historical file Cut entries replay as Copy to avoid moving files unexpectedly.

Automatic capture and persistent unpinned history are OFF by default. Unpinned history is session-only unless enabled, with a default 50-item/24-hour limit. Limits are configurable (5-100 unpinned entries; 1-168 hours); pinned clips persist unencrypted and are exempt from the unpinned limit. Total clipboard entries are capped at 150, individual images at 5 MiB and text at 100,000 characters. Password fields, explicitly sensitive elements and private Navigator windows are excluded from automatic text capture. This is not reliable detection of secrets pasted into ordinary documents. Do not store passwords, private keys or other sensitive material in clipboard history. Removing history does not clear the host OS clipboard. Account labels filter saved clips but are not a security boundary over this shared browser origin.

## NaviPhotos 1.0

Gallery is now named NaviPhotos with a unique generated aperture icon. Existing gallery app IDs and routes remain compatible. Files opens supported local images/videos in NaviPhotos; Navigator and existing file viewers remain available through their own routes.

Library, Favorites, Recently added (last 30 days), Videos, GIFs, Edited, Exact duplicates, Hidden and Recently deleted collections are included. Sort by date/name/size, group by import month, resize thumbnails, search names/titles/captions/keywords, and select with Ctrl/Cmd or Shift. Manual albums reference originals without copying bytes. Smart albums match text, favorites and media type. Album deletion does not delete originals. Hidden is an organization feature, not encryption; hidden originals remain accessible in Files.

The viewer includes previous/next, fit/zoom, two-item comparison, slideshow, video controls, file information, titles/captions/keywords, rename, wallpaper and Tote pinning. Browser decoding determines which media can play. Unsupported media shows a fallback rather than promising conversion. Printing is browser-dependent; SVG printing is deliberately excluded from the embedded print path.

The in-app still editor includes 90-degree rotation, flip, crop percentages and aspect presets, brightness, contrast, saturation, color filters, undo/redo, reset, original comparison and output dimensions. Saved recipes update NaviPhotos previews without replacing source bytes. Export unmodified originals or edited PNG/JPEG/WebP copies to the device or Documents. Edited exports flatten still images and do not preserve EXIF. Editing is limited to 64 MiB inputs, 40 megapixels and an 8192-pixel output side. GIF/SVG/ICO are preview/original-export only, avoiding accidental animation flattening or vector rasterization.

Exact duplicates use SHA-256 of original bytes, not visual similarity. The scan is explicit, cancellable and limited to 1 GiB of original data per library scan. It never automatically deletes or merges files. Recently deleted uses the shared Files Trash; moving originals there affects all apps. Restore is supported; permanent deletion remains in Files.

Organization backups export albums, captions, keywords, hidden flags and recipes as JSON, not photo bytes. Restore merges metadata only for existing Files IDs; missing originals are skipped. Back up original Files separately. Source modification checks invalidate stale recipes.

## Storage, installation and compatibility

New metadata lives in IndexedDB navios-media-v1 (schema 1). Original media stays in NaviFS. Browser storage can be cleared or evicted; export backups and originals. No new cloud service or network dependency was added. The service-worker cache version is navios-tote-photos-01 and includes the new modules and icon.

Use the project's existing hosting workflow and replace the public folder with this release's public folder. Keep the same origin if retaining browser-local data. Existing service-worker installations may need a reload after their updated cache activates. Do not clear site data to update, since that also removes local files and metadata.

## Deliberate limits and unverified paths

This is not full macOS Photos parity. No RAW/HEIC decoder, EXIF read/write, capture-date editing, face recognition, OCR, semantic search, maps, Live Photos, advanced retouching, markup tools, video trimming, or automatic visual-duplicate merging is implemented. Browser-supported MOV playback is not guaranteed. Photo month grouping currently uses import time, not EXIF capture time. Album/metadata backup restore is implemented with validation but was not included in the end-to-end regression run. Browser print dialogs, hardware camera capture, cross-browser clipboard behavior, external drag-and-drop and real-world codec combinations require device testing. Large-library stress testing was not performed. Original embedded apps and remote services were preserved, not fully re-tested in this media stage.

## Verification performed

Headless Chromium regression checked app mounting, image preview, metadata saving, keyword search, crop/rotation/light edits, undo/redo, edited export dimensions, unchanged original bytes, favorites, manual albums, exact duplicates, Trash/restore, Tote pins, clipboard text read/write, image clipboard import, multiline snippets, checkbox settings, retention limits, password-field exclusion, persistent reload, session-only clearing, smart album matching, JPEG export to Files, slideshow start/stop, two-photo comparison and window cleanup. Width checks at 375, 800 and 1440 pixels found no horizontal app overflow. A separate service-worker test reopened both apps offline with no page JavaScript errors. Fourteen changed/new JavaScript modules passed Node syntax checks.

The automated test media consisted of generated solid-color canvas fixtures, not user photos. Tests and logs are included under media-tests. The icon was generated with Microsoft Copilot.

## Research references

[ChromeOS Tote](https://blog.google/products-and-platforms/devices/chromebooks/chromebook-keeps-important-files-at-your-fingertips/)
[Apple Photos user guide](https://support.apple.com/guide/photos/welcome/mac)
[MDN Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API)
