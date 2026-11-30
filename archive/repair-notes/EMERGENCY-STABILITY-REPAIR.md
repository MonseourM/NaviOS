# Emergency stability repair

The screenshot showed both embedded applications requesting `/mnt/NaviOS/public/apps/...`, a host-filesystem-shaped URL rejected by the nohost Web Browser Server. NaviWriter and NaviPlayer payloads were present and byte-identical to the accepted maintenance baseline; their iframe URLs were being resolved relative to the shell's host-specific pathname.

The two embedded app URLs are now origin-root paths: `/apps/naviwriter/index.html` and `/apps/naviplayer/index.html`. No NaviWriter or NaviPlayer payload file was edited. A regression gate confirms all required payloads exist, rejects file-system URLs, compares unchanged core files against the accepted maintenance baseline, syntax-checks every JavaScript file, runs the canonical verifier, and verifies every application route maps to a real nonempty package file.
