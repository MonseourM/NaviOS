# Secure rendering and CSP migration

`public/secure-render.js` is the shared compatibility helper for new or migrated UI. Prefer `textContent` and DOM construction. Use `NaviSecureRender.sanitize()` only when rich HTML is genuinely required; it is deliberately conservative and not presented as a replacement for independent review or a maintained sanitizer library.

Run `python scripts/csp-compat-report.py` after changes. The JSON report inventories inline scripts, event handlers, `srcdoc`, eval-like execution and dynamic script creation. CSP remains report-only until each finding is understood and ordinary apps can run without broad `unsafe-*` exceptions.

Migration order: shell/Files/Settings; NaviPlayer/NaviComics; NaviWriter rich import/preview; remote browser; future code runner. Add adversarial tests for filenames, metadata, URLs, SVG/MathML, clobbering names and malformed document markup.
