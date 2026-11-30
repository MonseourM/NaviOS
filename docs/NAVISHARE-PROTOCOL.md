# NaviShare protocol v1

NaviShare uses an ordered WebRTC data channel with DTLS encryption. Pairing is manual: the sender creates an SDP offer, the receiver returns an SDP answer, and ICE attempts local, STUN-discovered, or configured TURN routes. Manual signaling intentionally avoids requiring a NaviOS server.

Transfers start with a `navishare-v1` manifest containing relative paths, sizes, MIME types, modification times, and per-file SHA-256. Paths reject traversal, exceed neither 1,024 characters nor 64 levels, and batches reject more than 10,000 files. The receiver inspects the manifest and chooses Keep both, Replace, or Skip.

Binary chunks are 64 KiB. The sender pauses when `RTCDataChannel.bufferedAmount` exceeds 8 MiB and resumes near 2 MiB. Progress acknowledgments are emitted approximately every 4 MiB and after each file. Transfer summaries persist in localStorage for diagnostics and history. Receiver files are committed to NaviOS Files only after their SHA-256 matches.

The receiver currently assembles one file at a time before committing it. Recommended single-file warning is 2 GiB on desktop and 512 MiB on mobile; practical limits remain browser, memory, storage quota, filesystem, and network dependent. Offline `.navishare` ZIP packages preserve the same manifest and hashes but may require substantial temporary memory; use direct WebRTC or Files export for very large folders.

Default ICE includes Google's public STUN service. Administrators may set `navios.navishare.ice` in localStorage to a JSON array of standard `RTCIceServer` objects, including private STUN/TURN. TURN credentials should be short-lived and supplied by authorized infrastructure, never hard-coded in a public build.
