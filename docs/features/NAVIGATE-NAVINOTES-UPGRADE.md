# NaviOS: NaviGate and NaviNotes upgrade

This is a complete updated project bundle based on the supplied navios.txt archive. Existing server, NaviBypass pilot, NaviDate, NaviCamera, Files, Photos and Tote sources remain included. Replace project files, not browser storage. Keep a backup of your existing project and export important local notes first.

## NaviGate
Navigator is renamed NaviGate in the app launcher and principal browsing UI. Internal NavigatorTabs/NavigatorProfiles names and old storage keys are retained for compatibility.

The three-dot menu now groups window/tab commands, libraries, zoom, NaviBypass and its setup, rendering modes, page tools, layout tools and settings. The profile card is inside the menu. Redundant toolbar controls and the older sidebar are hidden in favor of the new interface. The original split-pane engine is retained.

The resizable left/right panel has bookmarks, reading list, history, local Downloads, tabs, quick notes and customization. Its icon rail can be hidden. Optional HTTPS web panels use direct sandboxed iframes; websites may block embedding. They do not bypass network restrictions and are not NaviBypass sessions. The Downloads panel lists local Files entries, not the host browser's downloads.

Appearance includes light/dark/system selection, accent and background colors, title, shortcut visibility, image/GIF upload or Files selection, cover/contain and readability shade. Images are stored as local blobs per profile, with a 10 MiB upload limit. Private windows cannot persist customization or quick notes. Existing shortcut editing is accessible from customization.

Profile management includes named/color-coded initial avatars, add/edit/remove/open controls, private snapshot windows, legacy library import/export and access to system accounts/passwords. Profiles are local library/preference namespaces, not Chrome website-login containers. Switching reloads NaviOS. Files and the browser origin remain shared. System accounts retain the existing password checks and receive refreshed cards.

## NaviNotes
The scratchpad becomes a three-column note workspace with account-scoped storage, migration from the original note key, title/content autosave, folders, tags, search, sorting, pinning, archive, recently deleted and restoration. Notes remain plain text/Markdown source. Formatting insertion buttons and safe preview support headings, emphasis, links, code, quotations, lists and interactive checklists. Local file attachments can be opened, and supported image attachments receive thumbnails.

Other controls include duplicate, Markdown export, save-copy to Documents, JSON backup/import, plain text/Markdown import, basic Simplenote activeNotes JSON import, literal find/replace, printing, editor size/wrap and focus mode. Folder management can rename folders or move their notes to the default folder before deletion.

Version history is bounded to 30 snapshots and two million stored revision characters per note. Snapshots are spaced at least 30 seconds apart. Restore replaces title/content. Export important work before restoration. Recently deleted notes are not automatically purged. Note content is limited to one million characters and the collection to 5,000 notes. Imports are limited to 8 MiB per file and create copies rather than merging.

Backups include note data and folder metadata, but attachment file bytes are not copied. Imported attachment references work only when the corresponding local Files entries still exist. Revision history is not restored by the current import normalizer. Browser storage clearing deletes local data. Notes are not encrypted, and local account checks are not secure storage isolation.

## Deliberate limits
This is not full Chrome, Vivaldi, Apple Notes or Simplenote parity. It does not add cloud sync/collaboration, extension APIs, isolated website cookies, an image collection service, handwriting, OCR, scanned-document tools or WYSIWYG rich-text editing. Markdown preview is a basic subset, not a complete CommonMark implementation. Cross-origin/remote page content cannot be searched or printed by the local text tools. NaviBypass networking and public website compatibility were not re-certified by this UI pass.

## Validation
Two headless Chromium suites exercised the menu and zoom, panel resizing and placement, image display/storage/reload, quick notes, profile creation/switching, system-account entry point, web-panel creation, bookmark display, note migration/autosave, escaped Markdown, interactive checklist persistence, tags/search/pinning, Files export, trash/restore, revision restoration, folders, backup import and immediate-close saving. Four-pane layout regression and 375/800/1440 viewport bounds were checked. Final suites completed without page errors. Syntax checks passed for modified principal JavaScript files. This is targeted validation, not a production certification or a full accessibility/cross-browser audit.

The existing project deployment guides remain applicable. Serve the public directory through the existing server or static host; do not open index.html as file://. The service-worker cache version was advanced for this upgrade.
