# NaviOS maintenance release — 2026-11-02

## Fixed

- NaviWriter's retained-source/document viewer is now isolated as a fixed viewport overlay. Opening a Board attachment can no longer inherit Board canvas positioning or grid columns that push the preview to the right and leave a large blank pane.
- Image, PDF, office-conversion, and text viewer content now use a single centered stage column with bounded width and correctly contained scrolling.
- Viewer headers stack below 900 px and action rows scroll horizontally instead of colliding.
- Common NaviWriter tool strips and menus are bounded on displays below 620 px. Dense tool rows scroll; menus and dialogs remain inside the visual viewport.
- The NaviOS How To article for NaviWriter now documents Board attachment viewing and narrow-display behavior.
- The service-worker cache generation was advanced so the maintenance stylesheet is not hidden behind the prior cached shell.

## Audit performed

- Every project JavaScript file passed `node --check`.
- The canonical project verifier passed.
- Viewer structure, overlay isolation, single-column stage, centered images, narrow control scrolling, menu bounds, manual text, stylesheet loading, and service-worker generation passed dedicated maintenance contracts.
- ZIP CRC integrity was tested after packaging.

## Validation boundary

The supplied screenshot and source establish a concrete CSS inheritance/layout defect. This release repairs that class of defect structurally. Browser automation cannot recreate the user's IndexedDB document and retained asset from the screenshot alone, so final confirmation still requires reopening one Board attachment in the user's browser. The general audit found no additional statically confirmable P0/P1 defects; runtime-only workflows remain subject to ordinary physical-browser testing.
