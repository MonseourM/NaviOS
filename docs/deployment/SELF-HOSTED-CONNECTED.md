# Self-hosted connected deployment

Connected mode is optional and unsupported by the official static instance. Bind Node, Python remote service and NaviBypass to `127.0.0.1`; place Caddy, nginx or Cloudflare Tunnel in front; terminate HTTPS; require authentication; apply rate limits; and isolate NaviBypass on a separate origin and process.

Refuse production startup when `PROXY_TOKEN` is shorter than 32 random bytes, `APP_ORIGIN` is missing/wildcarded, public binding is accidental, or target allowlists are broad. Use a read-only application filesystem, non-root service account, restricted outbound firewall and no cloud metadata route. Never expose development servers directly.
