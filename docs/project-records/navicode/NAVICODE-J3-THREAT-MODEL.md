# NaviCode J.3 threat model
## Assets
User source, Git credentials, package-registry tokens, environment secrets, workspace disk, terminal/process control, preview applications, audit records and the operator host.

## Trust boundaries
Static NaviOS origin; remote API gateway; identity provider; workspace orchestrator; isolated workspace; durable storage; preview reverse proxy; outbound internet; operator control plane.

## Required mitigations
1. OIDC/OAuth authorization code with PKCE or equivalent short-lived identity. Never shared static passwords for multi-user service.
2. Per-request subject/workspace authorization and deny-by-default RBAC.
3. One unprivileged container or microVM per workspace; no host Docker socket; no privileged sidecar; drop capabilities; seccomp/AppArmor; read-only base image; separate writable volume; user namespaces/rootless runtime where applicable.
4. CPU quota, memory hard limit, PID limit, disk quota, maximum workspace count, command duration, output limit, idle suspension and deletion policy.
5. Default-deny ingress. Egress allowlist or explicit operator policy; block cloud metadata endpoints, RFC1918/control-plane ranges and internal DNS rebinding targets unless required.
6. Secrets delivered as short-lived scoped credentials, redacted from logs, never returned in workspace metadata, and revoked when a workspace is deleted.
7. Signed/reviewed base images, vulnerability scanning, patch cadence, dependency provenance and immutable image digests.
8. Encrypted transport, encrypted backups, tested restore, deletion verification and retention policy.
9. Audit workspace create/start/stop/delete, file upload, command, Git, secret access, port exposure and administrative action without recording secret values or terminal contents by default.
10. Abuse controls: rate limits, concurrent-workspace limits, network and crypto-mining detection, incident response and an operator contact.

## Stop conditions
Do not expose command, terminal, Git, package installation or ports if authentication, workspace isolation, quotas, secure persistence, network policy, secret handling and audit logging are not implemented and tested. The bundled conformance backend deliberately refuses process and Git execution.
