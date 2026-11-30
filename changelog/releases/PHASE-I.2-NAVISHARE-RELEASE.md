# NaviOS Phase I.2 — NaviShare

NaviShare adds direct NaviOS-to-NaviOS files and folder transfer through native WebRTC data channels. Manual SDP offer/answer exchange removes the requirement for a NaviOS signaling server; ICE attempts local host candidates and the configured STUN/TURN list. The default configuration includes public STUN only. Direct transfers remain DTLS encrypted by the browser.

Folder manifests preserve relative paths, MIME types, sizes, modification times, and per-file SHA-256. Paths reject traversal, cap at 1,024 characters and 64 levels, and batches cap at 10,000 files. Receivers see the root, file count, byte total, storage estimate, and collision policy before accepting. Completed files enter NaviOS Files only after SHA-256 verification.

Transport uses 64 KiB chunks, 8 MiB high-water backpressure, and a 2 MiB low-water threshold. Pause, resume, cancel, progress acknowledgments, transfer history, and NaviStatus transfer rows are included. The history journal persists transfer summaries, not file bytes.

Offline `.navishare` packages use the already-bundled JSZip engine, preserve the same manifest/hashes, and can move through USB, Bluetooth, AirDrop, Quick Share, SD card, or any file-transfer method. Because browser ZIP generation may require temporary memory, direct WebRTC or Files export remains preferable for multi-gigabyte folders.

No signaling, TURN, or mailbox server is bundled. Administrators can configure standard `RTCIceServer` entries through `navios.navishare.ice`. TURN credentials must be short-lived and operated by an authorized service.
