# Optional NaviOS services

The deployable service implementations are retained at the repository root for backward-compatible deployment paths:

- `../remote/` — hosted-browser service
- `../bypass-relay/` — NaviBypass/Wisp relay
- `../bypass-site/` — separately scoped NaviBypass site

They are intentionally not moved in this iteration because existing Render/Vercel/process configuration may refer to their current paths. Cloudflare Pages should publish `public/`; it does not start these services. The frontend runs locally without them and reports each service as unconfigured or unavailable.
