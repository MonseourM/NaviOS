# NaviPlayer 4.1: Backup and restore modal polish

All Stage 2-4 data modals now share one modal shell with Escape dismissal, backdrop dismissal, focus trapping, focus restoration, and single-modal enforcement. Backdrop/Escape dismissal is disabled only during an active write/checksum/restore operation; the visible Cancel action remains available for cancellable exports.

Progress text and bars are hidden at rest and hidden again after completion, cancellation, or failure. Restore/validate uses a visually integrated file-picker button with truncated filename display rather than the browser-native file input.

Desktop dialogs use narrower content widths, compact 34 px close controls, consistent spacing, quieter cards, and fixed action footers. At 600 px and below, dialogs become full-screen `100dvh` sheets with safe-area-aware footers, stacked file controls, full-width actions, contained scrolling, and reduced typography at 380 px.
