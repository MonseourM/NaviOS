# Cloudflare Pages deployment

Connect this repository to Cloudflare Pages and set the build output directory to `public`. No backend process is started by Pages. The same GitHub repository contains optional service implementations, but those services must be deployed on compatible runtimes and configured in NaviOS Settings → Backend Connections.

The frontend starts in local mode when no service is configured. The workspace status indicator reports each optional service independently and local applications remain available.
