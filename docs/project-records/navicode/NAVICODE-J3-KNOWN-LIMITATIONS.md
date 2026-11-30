# Known limitations
- The included server is a protocol conformance mock, not a secure production execution backend. It intentionally refuses commands and Git and does not implement WebSocket upgrade.
- Frontend correctness was exercised against the mock HTTP API, not against Docker, Kubernetes, Coder, Eclipse Che or Firecracker.
- Authentication UX accepts a bearer token for backend-neutral compatibility. A production deployment should use OIDC authorization code with PKCE and secure server-managed sessions where feasible.
- Remote binary files, streamed large uploads, reconnecting terminals, collaborative editing and backend language-server transport remain later work.
- No frontend can compensate for an operator backend that omits isolation, quotas, authorization, network policy, secret management or audit logging.
