# Known limitations
- The TypeScript service is worker-based and supports browser JavaScript/TypeScript source; it does not install npm packages or provide Node runtime types unless present in the project.
- Rename API returns reviewed locations; applying edits across Files remains guarded and is not blind text replacement.
- Diff is a readable current-versus-saved comparison, not a full merge editor.
- Live preview remains J.1's restrictive sandbox and does not support arbitrary service workers, servers, CORS or privileged NaviOS APIs.
- Browser-rendered and physical-device validation remains pending.
