# NaviOS 1.0.0-stabilization.1

## Delivered
Title-bar icon containers are 24 px with 18 px artwork. The external-browser action uses a matching 30 px icon control with an accessible label and focus styling. Live website notices are shortened with full limitations in a tooltip; narrow notices scroll horizontally. Hosted toolbars also scroll rather than wrap. Settings has a How-to & safety section with nine topics.

Hosted browser now includes explicit device uploads and device downloads, bounded in-session popup pages, explicit website dialogs, and opt-in best-effort main-page HTML media audio. CAPTCHA remains manual interaction only; no solving or evasion automation. Audio is mono PCM capture, not full browser audio: cross-origin media, DRM, WebRTC, audio-only CAPTCHA, passkeys, directory uploads, drag/drop uploads and general website compatibility are not guaranteed.

The vault remains AES-256-GCM, with PBKDF2-SHA-256 increased from 310,000 to 600,000 iterations. Successful legacy unlock migrates the ciphertext; wrong-password rejection and subsequent unlock were tested. Ordinary files, app databases and workspace locks are not encrypted/secure isolation. No security certification is claimed.

## Security changes and preserved boundaries
Exact Origin plus bearer-token authentication remains required for hosted API calls, including upload/download. Tokens stay in browser memory. Remote HTML is never inserted into the shell. Remote filenames, URLs and dialog messages are rendered as text. API JSON is capped at 16 KiB. Uploads are capped at four files and 8 MiB combined, with a 30-second processing timeout. Completed downloads are capped at 8 MiB each, eight retained records and 32 MiB retained data per session. Downloads require an explicit device-save click and are not executed or opened automatically. Four pages maximum per session; dialogs expire after 30 seconds. Session close removes temporary retained downloads. Polling does not reset the five-minute user inactivity timer; total expiry remains 30 minutes.

The existing HTTPS destination allowlist and public-IP-pinned egress proxy remain. Existing exact source/origin checks in NaviBypass messaging were retained. Added restrictive object/base/frame-ancestor headers, no-referrer policy and HTTPS HSTS for static deployment. This is a partial CSP, not comprehensive script-XSS mitigation. No third-party dependency audit or penetration test was completed.

## Validation
Current results are in stabilization-tests/. JavaScript syntax checks, Python compilation, cache-asset existence checks and mocked egress-policy tests passed. Chromium UI checks passed at 375, 390, 768 and 1440 px with no document horizontal overflow or page errors. Legacy vault migration, wrong-password rejection and re-unlock passed.

Hosted fixture tests passed for authentication rejection, URL policy rejection, oversized JSON rejection, upload, oversized-upload rejection, download bytes, popup select/close, dialog response, nonzero PCM capture, muting, JPEG frames, polling inactivity behavior and temporary-file cleanup. Shell-to-backend tests passed for actual device file selection, device download bytes, popup switching, dialog response, audio-context activation and disconnect/reconnect, with no shell page errors. Fixtures use local synthetic content and intercepted network routes; they do not establish public-site compatibility. Test-only browser sandbox disabling is not the production default.

The legacy Node proxy/relay test suite could not run because express/ws dependencies were absent in the execution environment. The older remote test script also assumes a pre-login shell; its API portion ran but its shell stage failed at the account gate. Current hosted tests explicitly authenticate a fixture account. No physical MacBook, Safari, school policy, real deployment TLS, real CAPTCHA, malware scanning or independent security audit was tested.

## Deployment and operational limitations
The static ZIP has index.html at its root. It does NOT deploy the Python hosted service, Node proxy or Wisp relay. Hosted changes require updating both public assets and remote/ on the authorized server. No installation or administrator change on the managed MacBook is required by the static UI changes.

The hosted server requires its existing Python dependencies and Playwright Chromium, APP_ORIGIN, REMOTE_TOKEN and ALLOWED_HOSTS configuration. Forward /api/remote and /api/remote/upload to the same-origin hosted service over HTTPS. Set reverse-proxy body and timeout limits consistent with the application. Do not log Authorization headers or uploaded bodies. Keep Chromium sandbox enabled in production, run as an unprivileged user, enforce host/container egress restrictions and disk quotas, and patch dependencies. Do not expose the loopback service directly.

Download size checks bound retained files, but Playwright/Chromium may buffer an in-progress artifact internally before size checks observe it. A server/container disk quota is necessary; these checks are not a hard total browser-disk or bandwidth budget. Temporary files are deleted, not securely shredded or encrypted at rest. A process crash can leave artifacts; use an ephemeral encrypted volume and host cleanup policy. The hosting operator can see pages, uploads and entered data. HTTPS protects transport, not against the operator. Avoid sensitive accounts on untrusted hosting.

Back up files and vault preferences before replacing a stable build. Keep the old build available for rollback. Existing release notes describe earlier snapshots; this file describes only this stabilization pass.
