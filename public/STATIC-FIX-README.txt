STATIC HOSTING PATCH

Deploy this OUTER ZIP or its extracted root contents. index.html, apps/ and _headers are at the root, not inside navios-static-ready/. macOS metadata was removed. Backend services are unchanged.

Changes: embedded app URLs use canonical directory paths; service-worker navigation maps directory and index.html URLs to the same app document; cached document responses are rebuilt to remove redirect provenance; app responses retain same-origin framing. A new cache version retires the old shell cache after successful installation. App pages and sw.js have revalidation headers. No account database or media store is cleared.

Local Chromium tests with 308 index.html-to-directory redirects verified both app readiness online and after an offline shell reload. Live requests from the test environment returned 403, so live site configuration is not certified. The attached source files matched the previously repaired source; corruption claims in automated text summaries were not used.

After deploying, reopen the site online so the new worker can install. If the old error persists, open static-diagnostics.html on the deployed site. Check deployed app responses, then use Unregister old NaviOS service workers if needed. Close all site tabs and reopen online. This does not delete IndexedDB, localStorage, or your documents. Do not clear all site data as a first step.

If the diagnostic reports 403, the deployed server/access rules need investigation; this ZIP cannot change Cloudflare dashboard rules. If it reports DENY or frame-ancestors none, the actual response is still receiving a blocking policy outside this package or from an older deployment. The supplied _headers uses SAMEORIGIN and frame-ancestors self. Cloudflare applies _headers only to static asset responses, not Functions-generated responses.

This package contains the editable static source only. The working backend project is unchanged and is not included.
