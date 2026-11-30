# Stage 9 known limitations
- Zip.js performs compression through its own local worker support where available; NaviPack's new transferable operation worker currently handles general transferable hashing/copy infrastructure, not orchestration of the complete ZipWriter lifecycle.
- OPFS staging activates for outputs over 200 MB when OPFS is available. Browsers without OPFS retain Blob output and receive preflight warnings/refusal under storage pressure.
- JavaScript strings cannot be cryptographically zeroed with guarantees. NaviPack clears password fields and references immediately, never persists passwords, and does not log them.
- AES-encrypted ZIP interoperability depends on readers supporting WinZip AES. Legacy operating-system ZIP tools may not support AES archives.
- Input files are already browser Blobs from the workspace model. Truly end-to-end streaming from directory handles through compression without Blob materialization remains future hardening.
