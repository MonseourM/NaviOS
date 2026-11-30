# NaviOS Phase I offline deployment

The NaviOS folder is self-contained and uses relative asset paths. Serve the complete `public/` directory from the same HTTPS origin on every device. Do not open `index.html` directly with `file://`; service workers, Clipboard API permissions, IndexedDB origin identity, camera capture, and WebCrypto secure-context behavior require `https://` or `http://localhost`.

After the first complete online load on a device, the service worker provides the bundled shell offline. Imported user data remains in that browser profile's IndexedDB and does not travel merely by uploading the same NaviOS code package elsewhere.

NaviTote Tier 1 uses BroadcastChannel and a storage-event fallback. It works without Wi-Fi between NaviOS tabs/windows on the same device and same origin. Browser clipboard read/write remains explicit because Chromium, Firefox, and Safari require permissions and user gestures.

For different devices with no network, export a `.navitote` transfer pack and move that small file by USB, Bluetooth, AirDrop, Quick Share/Nearby Share, SD card, or another operating-system file transfer. Optional passphrases use PBKDF2-SHA-256 with 210,000 iterations and AES-256-GCM. Packs expire after seven days and are limited to 2 MiB; Files content remains separate and should be transferred through Files export/backup.

WebRTC is intentionally not presented as no-Wi-Fi magic. It still requires an IP path and signaling. A later configured Tier 2 may use manual or relay signaling; TURN may be required. No relay mailbox is enabled by default, so NaviOS does not claim asynchronous cross-device delivery without a configured backend.
