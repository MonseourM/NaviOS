# NaviOS Phase B.11

Workspace Status is now Workspace Diagnostics, a built-in support and diagnostic mode at `navi://status`. It reports the current release/profile and origin, viewport and internal desktop geometry, IndexedDB and storage estimates, service-worker state and registrations, backend endpoints and live capability state, the last captured application error, rejected imports, and installed application versions.

The app can refresh its snapshot, retest configured backend services, open Settings, and export a timestamped JSON diagnostic report. The generic browser toolbar and address bar are suppressed only for the diagnostics route; normal browser and other NaviOS app chrome is unchanged.

Phase B.10 behavior and its documentation remain in place.
