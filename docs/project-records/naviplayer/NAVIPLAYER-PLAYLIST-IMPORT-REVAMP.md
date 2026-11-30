# NaviPlayer playlist import revamp

- Keeps unresolved local M3U/M3U8 entries instead of discarding them when the media library has not been scanned yet.
- Resolves retained paths after later library scans/reconnections through the existing path fallback.
- Handles UTF-8 BOMs, case-insensitive EXTINF directives, URL-encoded paths, Windows separators, macOS Unicode normalization, smart apostrophes, and Unicode dash variants.
- Matches exact relative paths, filenames with extensions, extensionless basenames, and a Unicode-normalized library fallback.
- Removes .m3u, .m3u8, and appended .txt suffixes from imported playlist display names.
- Reports entries matched immediately, entries retained for later matching, and unsupported remote entries separately.
- Cache revision advanced from playlistfix4 to playlistfix5.
