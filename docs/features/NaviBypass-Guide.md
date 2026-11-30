# NaviBypass pilot

## What is implemented
NaviOS Navigator has a NaviBypass toggle and setup menu. This selects a separate-origin interactive browser app using pinned Scramjet 1.1.0, BareMux 2.1.9 and Epoxy 2.1.28. Scripts and ordinary links can run through an authenticated Wisp v1 relay. Existing snapshot and hosted-browser code remains separate. NaviBypass does not silently select the hosted Chromium service, a paid provider, or a public demo relay.

## Cloudflare boundary
Deploy `public/` to your existing NaviOS static site. Deploy the CONTENTS of `bypass-site/` at the root of a SECOND static site, on a different origin. Do not put it under the NaviOS origin: rewritten third-party scripts share the proxy origin and must not share NaviOS file storage. The browser app can be hosted as static Cloudflare Pages assets, but the included Node relay is NOT a Pages Function or Worker. A static deployment alone cannot run this relay.

Cloudflare documents free/unlimited static-asset requests and a separate Workers Free request allowance. These are not a blanket proxy-bandwidth entitlement. Workers TCP sockets cannot connect to Cloudflare IP ranges, so a simple Worker Wisp relay would not provide broad compatibility. No Cloudflare account quota was inspected or integrated. The caps below are conservative application defaults, not claimed Cloudflare plan limits.
Sources: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/ and https://developers.cloudflare.com/workers/runtime-apis/tcp-sockets/

## Relay setup
The `bypass-relay/` package needs Node 22.9+ and its two pinned dependencies. Run `npm install` there. Copy `.env.example` to `.env`. Set BYPASS_TOKEN to a private random value of at least 32 characters. Set BYPASS_ORIGINS to the exact isolated browser-app origin, without a trailing slash. Set ALLOWED_HOSTS to a comma-separated exact hostname list. Include required CDN/API hosts explicitly; wildcards are not supported. Only TCP ports 80 and 443 are accepted. UDP, private/reserved IPs, and nonallowlisted destinations are rejected. DNS results are validated and connections use the selected public IP rather than resolving again.

Run `npm start`. It listens on loopback port 3002. Public deployment needs an HTTPS reverse proxy with WebSocket upgrade support for `/wisp/`, and normal forwarding for `/session`, `/session/:id`, and `/status`. Do not expose the Node process directly. Do not log ticket query strings or authorization headers. Relay hosting/egress costs and limits belong to the actual relay host. No relay is deployed by this archive.

Run ONE relay process with persistent storage for QUOTA_FILE. Do not share its JSON ledger between multiple processes. Restarting preserves counters; deleting the ledger or using ephemeral storage resets them. A malformed ledger fails startup instead of silently resetting. This is a small authenticated pilot, not a public multi-tenant production service.

## Connect in NaviOS
In Navigator, open the menu and choose NaviBypass setup. Enter the isolated browser-app origin. Toggle NaviBypass for the current tab. The connection panel asks for the relay origin, access key and target website. Only the relay origin is remembered; the access key is not saved to localStorage or NaviOS preferences. It remains in browser memory/input during the session, so use this only with trusted pilot users and avoid sensitive accounts.

In `bypass-site/config.js`, optionally set relayOrigin as a public default and parentOrigins to the exact NaviOS origin. This permits a validated parent stop message. Never put the private access key in config.js. The app also sends a best-effort DELETE on pagehide. The server expiry remains authoritative if browser cleanup fails.

## Default limits
Five minutes per lease. Fifteen minutes of reserved session time per UTC day across the whole relay, not per IP. Starting reserves the full lease immediately; early disconnects do not refund it. Refreshing/reconnecting cannot reset the ledger. The last lease can be shorter when only part of the daily allowance remains.

25 MiB per connection, 100 MiB per UTC day, and 1 GiB per UTC calendar month, shared across the relay. Two concurrent leases, six streams per connection, a 64 KiB/s paced downstream per connection, 15-second upstream inactivity timeout, bounded WebSocket payloads and queues, and 60 API calls/minute per directly connected IP. The reverse proxy is not trusted to supply arbitrary forwarded client-IP headers.

These byte counters measure accepted Wisp packet payloads in both directions. They do NOT measure all provider-billed traffic: TLS/WebSocket overhead, static assets, rejected requests, and upstream socket buffers are outside the ledger. Keep headroom and use provider-side limits/monitoring too. Caps close sockets and stop further accepted traffic, but are not a zero-overrun billing guarantee.

## Testing and limitations
Seven relay tests passed: public-address rejection, host/port rejection, persisted quotas/UTC rollover, origin/key authorization, server expiry with reconnect denial, byte cutoff, and ticket replay/explicit disconnect.

A local browser fixture loaded through Scramjet + Epoxy + the Wisp relay. Its JavaScript counter changed to Clicked 1; an ordinary link navigated to a rewritten second-page address; Disconnect removed the frame. A syntax warning was also observed from the pinned proxy stack during fixture navigation, despite the tested script and link working. This remains a known pilot issue, not a clean compatibility certification. Navigator integration loaded and its menu entry was found. Public-site compatibility, production HTTPS, Cloudflare deployment, media/login flows, and load testing are NOT verified. Service-worker restart fails closed until reconnection. No automatic reconnection spends another lease.

Third-party scripts share the isolated proxy origin. The iframe is not a complete security sandbox for the proxy app itself. Do not treat this as a privacy service or use sensitive credentials while testing. The exact host allowlist intentionally restricts browsing until the operator adds necessary hosts. DRM, some authentication, media, and advanced browser APIs may fail.

## Licensing
Pinned third-party package metadata and available notices/source maps are in the vendor folders and sources.zip. Scramjet is AGPL-3.0-only. The npm/source-map bundle is not a complete upstream Rust/build source archive. Review the upstream license and corresponding-source requirements before public release. No license-compliance certification is asserted.
