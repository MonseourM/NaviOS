# NaviOS Phase C.5 — TV mode, diagnostics, season queue, and licensing

C.4 mistakenly applied the TV viewing shell to expanded-video arrow mode. C.5 removes every C.4 `expandedVideo` override and applies the bottom transport, hidden gutters, full viewport, and video-stage cleanup only to `tvMode`, the mode reached from the minified-video menu. Expanded-video arrow mode returns to its native layout.

Queue Visible now bypasses the generic visibility cache while a show is open and queues `selectedShowItems()` directly. The visible cache signature also includes the normalized selected season, preventing a prior All-seasons result from surviving a season change.

Player notifications are rebuilt per error, dismiss noncritical failures automatically after 6.5 seconds, and use a 260 ms leave animation. Errors are posted to the shell origin. NaviStatus stores the last 25 application errors in session storage and restores them if diagnostics or the app window is reopened.

Third-party licensing is centralized at root-level `THIRD-PARTY-NOTICES.md` and `LICENSES/`. The notice maps each distributed engine to its file path and full license text. A vendored-asset checksum inventory is included. Exact legacy bundle versions are not fabricated where historical provenance was absent; that limitation is stated visibly in the notice.
