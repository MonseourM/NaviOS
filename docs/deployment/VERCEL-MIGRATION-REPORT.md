# NaviOS Vercel Migration Report

## Result

The supplied repository previously contained `vercel.json` with `framework: "express"`, which would misclassify NaviOS and risk deploying the optional root server instead of the intended static `public/` build. The configuration is now framework-free and publishes only `public/` after canonical verification and Vercel preflight.

## Configuration

- Framework: none (`null` in `vercel.json`)
- Build: `npm run vercel-build`
- Output: `public`
- Functions in output: prohibited
- Catch-all rewrite: deliberately absent
- Static runtime profile: required
- Connected capabilities: required disabled
- Individual public asset ceiling: 95 MiB
- Current output: approximately 27.4 MiB, 287 files before adding the 404 page; largest file approximately 6.3 MiB

Security/cache behavior was translated into `vercel.json`, including HSTS, nosniff, no-referrer, SAMEORIGIN, COOP, Permissions Policy, report-only CSP, root service-worker scope, shell/service-worker no-store, and code/style no-cache.

## Preserved compatibility

`public/_headers` and `public/_redirects` remain for alternative Cloudflare Pages deployments. These files are not NaviOS runtime dependencies and Vercel uses `vercel.json` instead.

## Not validated here

- A real Vercel Preview or Production deployment
- Vercel dashboard interpretation of Git settings
- Custom-domain DNS and certificate issuance
- Live response/CDN headers and cache behavior
- Preview deployment protection
- Live service-worker install, update and rollback on the Vercel hostname

These are mandatory post-deployment checks in `docs/deployment/VERCEL.md`.
