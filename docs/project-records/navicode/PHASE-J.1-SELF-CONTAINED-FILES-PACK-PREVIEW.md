# NaviCode self-contained dialogs, Files scope, and language-pack preview

- NaviCode's Files panel defaults to folders plus files recognized by a built-in, declarative, or executable language profile. A new toggle beside refresh exposes all active-workspace files when desired.
- Switching tabs re-renders the tree selection and scrolls the active file into view. Draft/recovery tabs without a NaviFS ID correctly have no tree selection.
- All remaining browser `prompt`, `confirm`, and `alert` calls were removed. File naming, folder naming, large-file confirmation, unsaved-close confirmation, package consent/conflicts/removal, and error messages now use NaviCode's themed in-app dialog.
- Executable language packs may declare `preview` and return `{extension, preview}`. `preview({source,name,extension})` may return an HTML string or `{html}`; NaviCode displays it inside the existing `sandbox="allow-scripts"` iframe. A pack cannot register preview without declaring the capability. Preview code is executable trusted package code and remains subject to the same explicit installation consent and source-integrity checks.
