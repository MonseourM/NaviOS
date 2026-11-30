# NaviOS Phase B.12

Phase B.12 repairs the Workspace Diagnostics launch path. Phase B.11 attempted to replace `window.renderPage`, but the shell uses its module-local `renderPage` function, so the override never intercepted `navi://status`. The core shell router now handles `navi://status` explicitly and calls the exported `NaviDiagnostics.render` API.

The native Settings section previously returned before its shared delegated click handler was installed. The Workspace Diagnostics button now receives its click handler before that early return and opens the statically registered `status` app directly.

The diagnostics-only chrome suppression remains route-scoped. Cache-busting query revisions were added to every changed shell asset, and the service-worker cache generation was advanced to force replacement of stale Phase B.11 assets.
