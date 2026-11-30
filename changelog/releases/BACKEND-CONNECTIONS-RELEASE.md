# Backend connections / NaviBypass upgrade

## Included changes
Optional Backend connections panel in Network, Browser and Diagnostics Settings, with separate relay, snapshot and hosted origins. Public origins persist in profile preferences; access keys stay in memory and account flush clears them and panel password inputs. No global fetch interception and no offline-app dependency on backend availability.

NaviBypass receives the configured public relay origin from NaviOS, but never receives a secret from the shell. Enter its key inside the isolated app. Health and authenticated capability checks run before creating a lease. Test backend consumes no lease. A health request allows 90 seconds for cold starts; ordinary relay requests allow 15 seconds. Cancellation aborts the current request. Session POSTs are not automatically retried. A lost POST response may still reserve server time until expiry. Disconnect clears the key input. Active sessions must disconnect before testing another backend.

Relay /healthz exposes only service/protocol identity; CORS is allowed only for configured origins. /status remains origin-checked and bearer-authenticated and reports capabilities, host allowlist and quota storage caveats. Existing host/IP/port checks, DNS pinning, byte caps, expiry, one-time tickets and quotas remain. Vendor bundles were not upgraded.

Snapshot profile routes actual read-only browsing to the configured server. PUBLIC_ORIGIN sets the backend origin used by signed asset links; APP_ORIGIN remains the trusted shell origin. Different origins require PROXY_TOKEN. CORS is exact-origin, not wildcard. Snapshots remain script-free and form-free. The legacy same-origin endpoint remains available when no snapshot profile is configured. Old same-origin proxy keys are not forwarded to a newly selected remote backend.

Hosted profile saves through the existing hosted-browser configuration; its access-token prompt remains separate. Hosted diagnostics allow cold-start startup; ordinary actions keep their existing bounds. Node servers and Python hosted service now accept HOST, defaulting to loopback for local use.

## Deployment guide
No hosting service was deployed or account changed. Templates are examples, not live-deployment certification.

Keep public/ on the NaviOS static origin. Deploy bypass-site/ contents on a DIFFERENT HTTPS origin. Deploy bypass-relay/ as a separate Node service, or use its Dockerfile. Set HOST=0.0.0.0 for cloud deployment; PORT comes from the host. Platform TLS or an HTTPS reverse proxy must forward /wisp/ WebSocket upgrades and the /session, /status and /healthz HTTP routes.

Set BYPASS_TOKEN to a private random value of at least 32 characters. BYPASS_ORIGINS is a comma-separated exact origin list without trailing slashes: include the isolated app origin and the NaviOS shell origin if using shell connection tests. ALLOWED_HOSTS contains exact website and required CDN/API hostnames, not wildcards. Never put keys in config.js, public assets or YAML. Avoid logging authorization headers or WebSocket ticket query strings.

render-relay.yaml is intentionally a PAID starter-compute/persistent-disk example. Review costs before importing. It uses QUOTA_FILE=/var/data/quota.json. A free service can demonstrate connections but its ephemeral filesystem cannot enforce restart-persistent quotas. A path alone is not proof of durability. Keep one relay process and do not share the JSON ledger across replicas. Provider monitoring remains necessary: relay payload counters do not measure every provider-billed byte.

For a separate snapshot API, deploy the root Node package with HOST=0.0.0.0, APP_ORIGIN set to the shell origin, PUBLIC_ORIGIN set to the backend origin, PROXY_TOKEN and ALLOWED_HOSTS. For a separate hosted Chromium service, use remote/Dockerfile with HOST=0.0.0.0, APP_ORIGIN, REMOTE_TOKEN and ALLOWED_HOSTS. Its Docker build installs Chromium dependencies. These services do not start each other. Docker builds, production HTTPS and provider-specific resource needs remain unverified.

In NaviOS open Settings > Network, Browser or Diagnostics > Backend connections. Save and test the relay origin with its key. Use Configure isolated NaviBypass app to set the separate app origin. Enable NaviBypass in NaviGate, enter the key in the isolated app, test without a lease if desired, then connect. Start with non-sensitive test pages.

## Boundaries and remaining work
This is not a privacy service, complete sandbox, security certification or universal website-compatibility upgrade. Login, CAPTCHA, DRM, media, downloads and advanced browser APIs may fail. Third-party scripts remain on the isolated origin. Custom hosting CSP must permit chosen API/WSS endpoints in connect-src and the isolated app in frame-src; if the isolated app sets frame-ancestors it must allow the shell. Do not weaken all policies globally.

Validation: eight relay tests passed, including the no-lease health/capability test. Modified JavaScript syntax and Python compilation passed. All service-worker manifest assets exist, including the new connection script. Chromium shell smoke test loaded NaviBackends with no captured page errors. Full offline browser test timed out. Root snapshot runtime tests could not run because dependency installation was incomplete (cheerio). No live Render deployment, public website compatibility, Docker build or full hosted-browser regression was verified. See BACKEND-VALIDATION.json.

Historical release/test documents are retained and do not certify this update.
