# NaviCode Remote Workspace Protocol 1.0
`navicode.remote/1` is a backend-neutral HTTPS and WebSocket contract for NaviCode J.3. The static frontend is not a compute environment. A backend is compatible only after an authenticated `/v1/handshake` returns the exact protocol identifier, operator identity, region disclosure, capabilities, runtimes, hard limits and security description.

## Required behavior
- Separate backend origin; HTTPS except loopback development.
- Bearer/OIDC access token over HTTPS. Tokens never belong in runtime-config.js, URLs, logs or exported settings.
- Strict allowlisted CORS and WebSocket Origin checks.
- Authorization on every workspace and file request; never authorize from workspace ID alone.
- Project-relative normalized paths; reject absolute paths, `..`, null bytes, symlink escape and case/canonical collisions.
- ETag/If-Match-style optimistic concurrency for writes.
- Two-step local upload: manifest plan, visible user approval, short approval ID, commit only approved paths.
- One-use WebSocket tickets issued over authenticated HTTPS, bound to user/workspace/channel/origin, expiring in at most 60 seconds.
- Structured errors `{error:{code,message,requestId}}`; no stack traces or secret material.
- Bounded terminal frames, output logs and request bodies.
- Command API accepts an executable plus argv; never concatenate user input into a shell string.
- Preview URLs must be authorized reverse-proxy URLs, not raw container ports.
