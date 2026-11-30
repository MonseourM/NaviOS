# Official NaviOS deployment on Vercel

NaviOS is deployed as a static, framework-free project. Vercel serves `public/`; React, Next.js, FastHTML and Vercel Functions are not required.

## Import the GitHub repository

1. In Vercel, choose **Add New → Project** and import the NaviOS repository.
2. Leave **Root Directory** at the repository root.
3. The committed `vercel.json` supplies the build command and output directory. If the dashboard asks:
   - Framework Preset: **Other**
   - Build Command: `npm run vercel-build`
   - Output Directory: `public`
   - Install Command: leave blank/default; the root project has no runtime dependencies
4. Deploy a Preview first. Promote to Production only after completing the checklist below.
5. Add the custom domain in Vercel, then point the domain provider’s DNS records exactly as Vercel requests. Keep the GitHub repository/releases as the canonical distribution in case the free domain is suspended or recycled.

## What the build checks

`npm run vercel-build` runs canonical project verification plus `scripts/vercel-preflight.mjs`. The preflight fails when:

- The output directory is not `public`.
- The build is changed from framework-free/static.
- A required shell/service-worker/security asset is missing.
- Any individual public asset exceeds 95 MiB.
- A dotfile appears inside `public/`.
- The static runtime profile or disabled connected capabilities are changed.
- `public/api/` or `public/functions/` would accidentally deploy serverless code.
- Required browser security headers are absent.
- A catch-all `/index.html` rewrite is added.

The current public payload is approximately 27.4 MiB across 287 files; the largest individual asset is approximately 6.3 MiB.

## Routing decision

NaviOS uses real static files and directories. The official `vercel.json` deliberately has **no SPA catch-all rewrite**. Missing JavaScript, CSS or WASM must return 404, not `index.html`. The service worker separately provides navigation recovery while rejecting HTML returned for code assets.

Cloudflare compatibility files `_headers` and `_redirects` remain under `public/` for alternate deployments. Vercel ignores them and uses `vercel.json`.

## Security and caching

`vercel.json` applies:

- `nosniff`, no-referrer, SAMEORIGIN and COOP
- Permissions Policy
- HTTPS HSTS
- Report-only CSP
- No-store for `sw.js` and the shell HTML
- No-cache for JavaScript, modules and CSS
- Root service-worker scope

CSP remains report-only until the compatibility inventory is reduced application by application. Do not move secrets into public files or client-side environment variables; anything bundled into the static site is public.

## Post-deployment checklist

1. Open the production URL and every major app.
2. Confirm `/sw.js` responds with JavaScript, `Service-Worker-Allowed: /`, and no-store caching.
3. Request a deliberately missing `.js` file and confirm a 404, not NaviOS HTML.
4. Inspect production response headers for CSP Report-Only, nosniff, no-referrer, Permissions Policy and HSTS.
5. Confirm the browser console contains no startup/module MIME errors.
6. Reload twice and verify service-worker installation/update.
7. Use `update-reset.html` and confirm cache recovery.
8. Confirm static mode never probes localhost or optional backends.
9. Test persistent folders in Chrome/Edge and fallback selection in Firefox/Safari where available.
10. Attach the production domain only after Preview passes.

## GitHub and Vercel operations

- Deploy only from a protected `main` or `release` branch.
- Require the security workflow and preflight to pass.
- Disable force pushes.
- Use passkeys/hardware keys on GitHub, Vercel and the domain account.
- Scope Vercel’s GitHub access to the NaviOS repository when possible.
- Enable Vercel deployment protection for previews if private preview URLs matter.

## Rollback

Vercel retains prior deployments. If a release breaks startup, immediately promote the last known-good deployment, then investigate. Keep matching Git tags, release ZIPs and SHA-256 files so the deployed bundle can be traced to source.
