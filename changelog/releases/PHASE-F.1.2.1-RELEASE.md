# NaviOS Phase F.1/F.2.1 — Settings integration correction

The app-specific upper-window-bar controls now live inside the existing **Windows & multitasking** page. Phase F previously attempted to provide a separate Window management route, but the mature Settings implementation already owns the `windows` section through `FinalSettings`; the extra route was therefore neither necessary nor reliably visible.

Phase F now extends `FinalSettings.render()` and appends an **Upper window bars** group after the existing hover layouts, animations, close confirmation, arrange/task-monitor actions, and pinned-window note. No duplicate sidebar item is created. The per-app toggles and Recalculate visible windows action are unchanged.
