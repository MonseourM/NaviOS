# NaviCode Remote Protocol conformance backend
This server exists to test the frontend protocol. It is intentionally **not a production remote execution service**: it never starts a shell, runs Git, installs packages, or exposes preview ports. It validates authentication headers, CORS origin, workspace lifecycle, safe virtual paths, ETags, explicit two-step uploads, resource limits, structured errors, and one-use WebSocket-ticket issuance.

Run for local conformance testing:
```bash
NAVICODE_TEST_TOKEN=development-only-token NAVICODE_ALLOWED_ORIGIN=http://localhost:8080 node reference-backend/server.mjs
```
Configure NaviCode with `http://127.0.0.1:8787` and the test token. A production operator must replace this mock with isolated containers or microVMs, real identity, authorization, quotas, durable encrypted storage, audited process control, secret management, network policy, backup/recovery, and a real WebSocket upgrader.
