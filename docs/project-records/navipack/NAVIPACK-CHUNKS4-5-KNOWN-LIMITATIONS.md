# Known limitations
- Chunk 5 creates compilation previews, not downloadable final outputs. Output builders begin in Chunk 7.
- ES modules are dependency-ordered and preserved as a graph. They are not transformed into a single executable bundle without a full parser/linker.
- Optional minification is conservative whitespace/comment reduction, not identifier mangling or advanced dead-code elimination.
- CSS URL rewriting is literal-path based. Asset embedding begins in Chunk 6.
- Source maps are preserved or omitted by contract, but high-quality transformed maps are not generated.
- Async scripts remain classified and reported; semantic reordering is not attempted.
