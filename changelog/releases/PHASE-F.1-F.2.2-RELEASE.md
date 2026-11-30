# NaviOS Phase F.1/F.2.2 — Settings load-order repair

The controls were absent because the Phase F scripts were synchronous scripts at the end of the body, while `FinalSettings` and other shell dependencies are created by earlier `defer` scripts only after HTML parsing completes. Phase F therefore executed too early, threw before wrapping `FinalSettings.render`, and silently left Windows & multitasking unchanged.

Both Phase F scripts now use `defer`, preserving document order behind the existing deferred Settings runtime. A dependency guard and `data-phase-f-settings="ready"` marker make future load-order failures explicit. The controls remain integrated beneath the existing Windows & multitasking content.
