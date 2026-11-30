# Bring your own hosted backend

Hosted is optional. NaviOS does not provide a public browser server, pay for users' sessions, or connect to a public relay automatically. Users supply an already-running compatible backend, or operate the included Python service themselves. The static UI works without Hosted. This update changes the connection model; it does not eliminate server operation or guarantee free hosting.

## For users connecting to an existing backend
1. Ask your trusted operator for the backend HTTPS origin and a private access token. The backend must implement the NaviOS Hosted protocol version 1 in this source archive. A generic proxy, Wisp relay, Cloudflare API key, or website login is not compatible.
2. In NaviOS, open Settings > How-to & safety > Backend setup. The same button is available in the Hosted toolbar.
3. Enter the server origin only, for example `https://browser.example.net`. Do not include `/api/remote`, a subdirectory, username/password, query or fragment. A trailing slash is normalized away. Same-origin deployment is still possible: enter your NaviOS site's HTTPS origin if its API is routed there.
4. Enter the access token. Only the backend origin is saved to the active account's preferences. The token stays in browser memory, is not written to localStorage/IndexedDB, and is cleared on workspace lock or reload. A blank token can be entered later when connecting.
5. Click Test connection. This authenticates and checks the service name, protocol version and ready state; it does not start a browsing session or prove that a particular website is supported.
6. Open a permitted HTTPS website in Hosted mode and click Connect. Uploads, downloads, popup pages and audio use that same selected backend.
7. To change providers, save a different origin and token. Existing sessions are disconnected and the panel is rebuilt. Forget backend clears the saved origin and in-memory token. A connection currently being created must finish/disconnect before configuration changes.

Treat the token as a secret. Do not enter your school password or a hosting-provider account password. Do not paste a token into a URL. The selected operator can see pages, uploaded files and entered data. No browser UI can make an untrusted operator safe.

## For operators running the included backend
Use a machine you own or are authorized to administer. These commands run on the backend host, not on a school-managed visitor device. The service needs Python with the bundled requirements, Playwright Chromium, an HTTPS reverse proxy and sufficient CPU, memory, disk and bandwidth. Dependencies and browsers must be installed on that host; the ZIP alone does not run them.

From the extracted `navios/` directory, in a POSIX shell:

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r remote/requirements.txt
python -m playwright install chromium
```

On a supported Linux host, missing Chromium system libraries can be installed by an authorized administrator using `python -m playwright install-deps chromium`. Do not disable Chromium's sandbox to avoid installation problems. See the official [Playwright Python installation documentation](https://playwright.dev/python/docs/intro) and [browser installation documentation](https://playwright.dev/python/docs/browsers).

Generate a token on the backend host:

```sh
python -c 'import secrets; print(secrets.token_urlsafe(48))'
```

Store that output privately. Set the environment before launching; the Python service does not automatically read an `.env` file:

```sh
export APP_ORIGIN='https://navios.example.net'
# Replace this placeholder with the generated private token. Never deploy the placeholder.
export REMOTE_TOKEN='REPLACE_WITH_YOUR_GENERATED_PRIVATE_TOKEN'
export ALLOWED_HOSTS='example.com,www.example.com'
export PORT='3001'
python remote/server.py
```

`APP_ORIGIN` is the exact origin of the visitor's NaviOS frontend, NOT the backend origin. Use HTTPS, no trailing slash, path, query or credentials. This build authorizes one frontend origin per service instance; it does not allow wildcard origins. `REMOTE_TOKEN` must have at least 32 characters. `ALLOWED_HOSTS` is a comma-separated exact destination hostname list, including required CDN/API hosts. No wildcard host matching is implemented. Recognized authentication destinations remain external handoffs.

The process listens on loopback at port 3001 by default. Configure your authorized HTTPS reverse proxy to forward both `/api/remote` and `/api/remote/upload`, including POST and OPTIONS requests, to that process. Keep the Origin, Authorization, Content-Type, X-Remote-Session and X-Remote-Chooser request headers intact. Preserve response CORS headers and X-Remote-URL/Content-Disposition. Do not redirect API requests: the frontend rejects redirects rather than forwarding a token to another location. Use a valid publicly trusted certificate; visitors should not disable certificate checks.

The updated backend handles CORS preflight itself, allowing only its exact APP_ORIGIN, POST and the specified request headers. Actual requests still require both exact Origin and bearer authentication. Do not add wildcard CORS at the reverse proxy. CORS behavior is described in the [MDN CORS guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS).

Run Chromium sandboxed as an unprivileged user, with host/container egress controls, disk quotas, CPU/memory/process limits and patched dependencies. Keep the loopback service private behind HTTPS. Do not log tokens, Authorization headers, upload bodies or session content. The included service uses a shared operator token, not individual user identities or production multi-tenant authorization. Use a separate service instance/token for separate trust groups; sharing one token shares access to the service.

## Troubleshooting
- **Not configured:** save a backend origin first. No automatic same-origin or public-server fallback is used.
- **Network/CORS error:** check that the backend is running, the HTTPS certificate is valid, the frontend origin exactly matches APP_ORIGIN, and OPTIONS/POST routes reach the updated Python service. Browser error messages may not identify the exact CORS cause.
- **Unauthorized:** token is missing, wrong or rotated. Enter the operator's token again; it is not saved across reloads.
- **Incompatible/not ready:** update the backend from this archive. The diagnostic response must identify NaviOS Hosted protocol 1 and a ready browser. This is a compatibility check, not a security attestation.
- **Navigation failed:** required website/CDN/API hosts may be absent from ALLOWED_HOSTS, or the website may refuse the hosted session. Do not loosen the destination policy indiscriminately.
- **Static site only:** uploading public assets does not launch Python or Chromium. Cloudflare Pages is not required; a generic API key is not a substitute for a compatible running backend.
- **Localhost backend:** this frontend intentionally requires HTTPS even for localhost. Local networking permissions, certificate trust and managed-device restrictions can still prevent access. Local setup was not certified on school devices.

## Existing limits and privacy
Uploads: four files, 8 MiB combined. Retained downloads: 8 MiB per file, eight records and 32 MiB per session; explicit device-save action. Chromium can buffer larger in-progress artifacts, so server disk quotas remain necessary. Temporary files are deleted, not securely shredded or encrypted at rest. Use encrypted ephemeral host storage and crash cleanup. Four pages per session; five-minute inactivity and thirty-minute total expiry. CAPTCHA is manual; media capture is best-effort mono main-page audio, not universal media/DRM/WebRTC support. Ordinary NaviOS files are not encrypted by workspace locks.

## Validation scope
See BYOB-TEST-RESULTS.json and BYOB-RELEASE.md for this build's tests. Local fixture tests do not establish public hosting, real website, Safari, school-device or production security compatibility. No hosting provider was deployed or billed by this update.
