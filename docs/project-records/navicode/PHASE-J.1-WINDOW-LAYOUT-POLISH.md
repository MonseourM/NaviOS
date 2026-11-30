# NaviCode window and layout polish

- NaviCode, NaviWriter, and NaviPlayer are now marked as first-party native application windows. Their NaviOS shell retains the draggable titlebar and window controls but omits Navigator's back, forward, refresh, address, grid, and browser-status chrome. NaviGate and ordinary browser windows are unchanged.
- NaviCode now uses a fully bounded grid/flex height chain. The top toolbar and 28 px application status bar remain fixed while CodeMirror's scroller owns document overflow.
- The Files sidebar no longer forces a workspace refresh during initial rendering. It renders the valid NaviFS cache after readiness, avoiding the active-workspace lock error observed in the review build.
- Manual refresh remains available through the ↻ button. Refresh errors now include Retry and Dismiss controls rather than permanently replacing the tree with wall text.
