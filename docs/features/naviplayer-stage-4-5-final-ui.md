# NaviPlayer Stage 4.5: Caption entry point and Status History polish

The Metadata > Uploads subtab now presents a Captions & subtitles card for video items with Choose caption track and Upload SRT/VTT. The chooser uses the browser-native embedded/external track selector introduced in Stage 4.4.

Status History search, severity and actions now live in one sticky header. Pause Capture, Clear and Export Log share one desktop row at equal widths. Mobile uses two columns with Export Log spanning the row.

No generic small-screen warning was added. NaviPlayer already has explicit mobile layouts and bounded tool sheets; a warning would punish supported devices. Layout should degrade responsively instead. Status history remains a separate JSON export rather than being mixed into Workspace Layout export because the former is operational log data and the latter is UI configuration.
