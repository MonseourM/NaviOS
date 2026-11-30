# NaviOS Phase I — NaviTote shared clipboard

Tier 1 is implemented with `BroadcastChannel` for same-origin tabs and windows, plus a localStorage storage-event fallback. Text, links, bounded JSON, and stable local file references are supported. File bytes never enter the channel. Incoming content is added to NaviTote through the established NaviMedia clip store.

Browser clipboard Copy/Paste remains explicit and user-triggered because browser security restrictions prevent universal background clipboard access. The interface reports unsupported secure-context or permission cases rather than pretending background clipboard access exists.

For different devices with no network path, NaviTote can export and import portable `.navitote` packs. Packs are limited to 2 MiB, expire after seven days, and can be protected with PBKDF2-SHA-256 (210,000 iterations) plus AES-256-GCM. Packs can move by USB, Bluetooth, AirDrop, Quick Share/Nearby Share, SD card, or any offline operating-system file transfer. Large Files content remains separate and should use Files export or a workspace backup.

The full NaviOS folder remains deployable to another device from the same relative structure. It must be served from HTTPS or localhost rather than opened through `file://`, because service workers, IndexedDB origin identity, WebCrypto, capture APIs, and modern clipboard permissions depend on a secure origin. An initial complete load primes the offline shell; browser-profile data does not automatically follow the code package.

Tier 2 WebRTC and Tier 3 relay mailbox are not falsely advertised as offline. WebRTC still needs signaling and a network path, and some networks require TURN. A relay mailbox requires a configured backend. Neither is enabled by default in this static-capable build.
