# Browser handoff and mode repair

Automatic / Ask first / Off controls recognized authentication handoff. Off retains warnings and read-only login restrictions. Browser popup policies can require the visible Continue button. No cookie/session transfer. Detection is deliberately limited to explicit known hosts/routes, not every login page.

Text remains inert allowlisted content. Snapshot remains an opaque, script-free, form-free iframe; ordinary snapshots retain server-sanitized signed assets, while private snapshots remain strict. Snapshot internal navigation still does not synchronize shell history.

Hosted setup: optionally set REMOTE_SERVICE_ORIGIN=http://127.0.0.1:3001 in the Node server environment to forward /api/remote to the separately running Python service. The remote service must have matching APP_ORIGIN and REMOTE_TOKEN. Tokens stay in browser memory. Diagnostics require authentication. This does not start/install the Python service.

NaviBypass remains experimental. Source/origin-validated navigation notifications improve address display and recognized auth handoff; this is not comprehensive interception or a security audit. Vendor bundles were not patched from generated summaries.
