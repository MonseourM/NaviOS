# NaviOS Phases G and H

Phase G replaces the decorative FAQ with a locally bundled, searchable manual covering all seventeen implementation-stage categories. Every article provides purpose, limitation, steps, expected result, common failure, recovery, static/connected availability, and desktop/mobile behavior. `NaviHowTo.open(articleId)` provides a stable contextual deep-link surface.

Phase H adds an evidence-based Workspace State model and integrates its full panel into NaviStatus. The calm global pill reports Local, Connected, Limited, Offline, or Error. NaviStatus independently reports frontend profile, IndexedDB health, snapshot proxy, hosted browser, NaviBypass, Wisp, service worker, and workspace backup. Optional services with no endpoint are Unconfigured, not broken. Configured services become Connected only after a bounded `/health` request succeeds; an endpoint string alone is never treated as evidence.

Health checks use the configured eight-second timeout, run on demand and every five minutes, and avoid sending credentials. Static mode remains valid and neutral. Backup is Due until a recorded workspace backup exists and becomes Current for seven days after the recorded timestamp.
