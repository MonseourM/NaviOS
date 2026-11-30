# NaviOS: NaviDate and NaviCamera expansion

Tote is now NaviTote. Existing route and storage identifiers remain unchanged to preserve pins, clipboard records and saved files. All three apps have distinct generated icons, including launcher and window icons.

## NaviDate 2.0.0

Day, week, month, year and 90-day agenda views; searchable events; multiple named/color-coded local calendars with visibility toggles; timed, all-day and multi-day events; IANA time zones; daily/weekly/monthly/yearly recurrence with intervals, selected weekly weekdays, count OR end-date limits, and individual occurrence exceptions. Series and occurrence editing, duplication, deletion, day-to-day drag movement and 15-minute pointer/keyboard duration resizing for non-recurring events are implemented. Busy/free status, overlap notices, location, notes, HTTP(S) links, local participant notes and Files attachment references are available. Daily journal/review/rating data migrates from the prior account-scoped store and retains autosave. Tasks have due dates, priorities and completion controls.

In-app alerts are checked while NaviOS is open and visible. They do not wake a closed browser or provide reliable OS background notifications. Alerts more than two minutes overdue are not replayed. ICS import/export and JSON backup/restore are implemented; ICS can be downloaded or saved to Documents in Files. JSON backup includes calendars, events, tasks and journal, but references rather than attachment file contents. Restore replaces the current account's calendar data. Calendar data is account-scoped; Files and captured media remain shared, as in the existing NaviOS architecture.

### Calendar limitations

This is a substantial local scheduling upgrade, not full Apple Calendar or Outlook parity. There is no cloud sync, invitations/RSVP delivery, attendee availability, subscriptions, travel-time calculation, OS background alarm service, multi-category management, natural-language event parsing or work-week-only view. Search covers the selected date and next 90 days in agenda mode, not an unlimited all-time search. Recurrence expansion is bounded to 100 years from the series start and 2,000 occurrences per series/query; stored event limit is 5,000. Monthly day-of-month recurrence skips months without that date; February 29 yearly recurrence skips non-leap years. Nonexistent daylight-saving wall times are rejected on creation; recurring occurrences falling in a nonexistent time are skipped. Ambiguous repeated wall times use the engine's deterministic conversion; there is no explicit first/second occurrence selector.

ICS is a conservative minute-precision subset. Supports DATE, UTC, floating local and recognized IANA TZID dates, supported RRULE frequencies/interval/count/until/weekly BYDAY, EXDATE and minute DISPLAY alarms. Unsupported rule fields, explicit RDATE, RECURRENCE-ID overrides and DURATION-only records are skipped with warnings rather than silently simplified. Windows-specific/custom VTIMEZONE identifiers are not mapped. Export uses IANA TZID names without embedded VTIMEZONE definitions; external client interoperability beyond the tested subset is not guaranteed. Participants are local notes, not invitations. Tasks, journal and attachment references use JSON backup rather than ICS.

## NaviCamera 2.0.0

Dedicated responsive camera workspace with Photo, Video, Burst, Interval and Document modes. Camera selection/switching; requested resolutions up to 3840 x 2160 and frame rates up to 60; actual negotiated dimensions/FPS display; 3/10-second photo timer; JPEG/PNG/WebP photos and JPEG/WebP quality control; sensor/square/wide/portrait crops; separate preview and saved-image mirroring; composition grid; digital crop zoom; clearly labeled software brightness/color filters; native ImageCapture preference with rendered-frame fallback; local recent-capture thumbnail and NaviPhotos integration. The rendered preview matches the software crop/effects used for saved frames.

Video uses the browser's supported WebM/MP4 encoder with pause/resume and opt-in microphone audio. Recording is bounded to ten minutes or approximately 128 MiB; final encoder chunks may exceed the threshold. Burst is 2–20 frames; interval capture is 2–100 still images with 1–60-second spacing, not an encoded time-lapse video. Document mode is a crop/contrast still-image aid, not OCR, automatic edge detection, perspective correction or a multi-page PDF scanner. Hardware zoom, focus, exposure, white balance, torch and other imaging controls are offered only when the active track exposes capabilities. A downloadable capabilities report is available; review device IDs before sharing it.

Camera does not start automatically. HTTPS/localhost and browser permission are required. Tracks stop on explicit stop, close, route exit, hidden tab, page exit, workspace lock, account switch and camera privacy changes. Microphone privacy stops both original and cloned recording audio tracks. Stopping a recording finalizes the local file; abrupt browser termination cannot guarantee recovery. Captures save in Files / Camera and enter NaviTote's working set. Preferences persist, but microphone consent and device IDs are not persisted.

### Camera limitations

This does not reproduce Android/iPhone computational photography: no genuine HDR fusion, depth-based Portrait mode, Night mode, RAW/ProRAW, Live Photos, panorama stitching, optical stabilization control or guaranteed lens selection. Resolution and FPS are requests, not guarantees. Native ImageCapture photos ignore software crop, mirror and effects. Video encoding and performance depend on the browser/device. Real-camera image quality, physical lenses/torch/focus, Safari/iOS and Android devices were not tested here.

## Verification

Automated Chromium tests used simulated camera and microphone devices. Tested startup, event editor save, weekly recurrence across daylight-saving offset changes, nonexistent-time rejection, occurrence deletion, supported ICS round-trip and unsupported-rule warnings, all five calendar views, calendar creation, tasks/journal, persistence, pointer and keyboard resizing, drag movement, one-shot alert deduplication, all-day overlap, ICS Files export, JSON restore, JPEG capture, burst, document capture, video pause/resume and decode, cancelled countdown, camera/microphone privacy cleanup, close cleanup, square PNG interval captures, offline app startup and calendar widths at 375/800/1440 viewport sizes. Final runs reported no page JavaScript errors. Root public JavaScript files passed node syntax checks. These are functional regression checks, not a guarantee of every browser/hardware combination.

## Deployment

This archive preserves the supplied project structure. The runnable NaviOS shell is in navios/public; deploy that folder with the existing hosting workflow. Keep the same origin to retain browser-local data. Do not clear site storage when replacing application files. The service-worker cache version was bumped for the new assets. Export calendar JSON and existing Files backups before deployment. Original documentation for earlier stages remains in the bundle; this note describes the new calendar/camera implementation.

The app icons were generated with Microsoft Copilot.
