# Known limitations
- Multi-volume RAR archives are not supported by node-unrar-js 2.0.2 and are rejected.
- Header-encrypted archives may surface a generic engine error before metadata listing; NaviPack retries after requesting a password.
- The engine is buffer-oriented with a 1 GiB hard input/output cap and 200:1 expansion-ratio guard.
- RAR creation is intentionally unavailable for technical and licensing reasons.
