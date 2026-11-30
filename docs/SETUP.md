# NaviOS Setup Guide

## Official static setup

For ordinary users and the official site, deploy the repository to Vercel using the committed `vercel.json`. Vercel runs `npm run vercel-build` and publishes `public/`. Optional connected services remain disabled. See `docs/deployment/VERCEL.md`. Cloudflare Pages remains an alternative static host. Before deployment, run `python scripts/verify-project.py` or the complete `npm run vercel-build`.

## Local browser setup

Serve `public/` over localhost. NaviOS stores local state in browser storage. Persistent folders work best in Chromium browsers and must be selected by the user; startup must never trigger a permission prompt.

## Connected forks

Read `docs/deployment/SELF-HOSTED-CONNECTED.md`. Generate strong secrets, bind services to loopback, use HTTPS reverse proxying, exact origin allowlists, restricted egress and rate limits. Never make NaviBypass an anonymous public relay.

## Updating

Deploy a new static build, allow the service worker to activate, then reload. If an interrupted update causes stale behavior, use `update-reset.html` or clear the NaviOS cache through Settings/diagnostics.

## Troubleshooting

- If an app will not start, open NaviStatus and browser developer console.
- If a connected feature is disabled, confirm the runtime profile; this is expected in the official static build.
- If a persistent folder is missing, reconnect it through a user gesture and verify browser permission.
- If a massive comic/media file fails, check browser codec/JP2/ZIP64 support and available memory before changing security ceilings.
