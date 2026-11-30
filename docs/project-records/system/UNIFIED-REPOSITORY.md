# NaviOS unified repository

This repository contains one canonical frontend in `public/` and the optional connected services needed for enhanced browsing modes. Publish `public/` to a static host such as Cloudflare Pages. Deploy optional services from their documented directories and connect them through Settings → Backend Connections.

`public/runtime-config.js` is public configuration and must never contain secrets. Access keys remain managed by the existing in-memory backend connection system.

The workspace status indicator reports local storage, browser connectivity, and independent relay/snapshot/hosted states. Unconfigured or unavailable services do not gate NaviWriter, NaviPlayer, Files, Camera, Settings, or other local apps.
