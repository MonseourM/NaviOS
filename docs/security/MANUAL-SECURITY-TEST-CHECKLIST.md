# Manual security test checklist

## Vercel Preview
- Confirm shell, service worker update, `_headers`, `_redirects`, 404/fallback and report-only CSP console reports.
- Confirm no request probes localhost or optional backends in static mode.
- Confirm connected-service settings explain that static mode is disabled.

## Persistent folders (Chrome/Edge)
- Select, scan, reload, reconnect, revoke permission in browser settings, reload, reconnect manually and forget folder.
- Test empty folder, 25,000-file fixture, nested folders, hidden directories, depth limit and cancellation.
- Confirm startup never prompts for permission and exported backups contain descriptors rather than handles.

## Imports
- Test traversal names, duplicate normalized names, 20,001 entries, high compression ratio, oversized entries, malformed JSON, prototype keys, deep JSON and huge image dimensions.

## Bridges
- Send messages from wrong windows/origins, wrong nonce/channel, unknown type, oversized payload and replayed handshake.

## Connected services
- Test missing/weak token, mismatched Origin, cross-site fetch, blocked host, private/mixed DNS answers, redirects to private networks, decompression limits, timeout, concurrency and shutdown.
