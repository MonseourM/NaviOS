# NaviPack 0.8 startup repair
All controls were inert because `app.js` eagerly imported `export-manager.js`, whose generated Offline PWA branch contained an unmatched parenthesis. The browser therefore rejected the complete ES-module graph before `bind()` attached any event handler.

The export manager has been rewritten as readable multi-line source. A packaging gate now runs `node --check` against every NaviPack module and verifies script load order, the eager import, bind invocation, file action, and stage action. A successful ZIP-engine fixture still requires the browser-loaded local Zip.js global; Node-only module import is not treated as a replacement for that browser dependency.
