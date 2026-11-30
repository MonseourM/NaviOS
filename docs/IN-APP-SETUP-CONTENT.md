# In-app setup/help content source

Use this text when updating NaviOS Help, onboarding or About surfaces.

## Getting started

NaviOS is local-first. Open apps from the shelf, use Settings to personalize the workspace, and use NaviStatus to inspect storage and connection health. The official web build is static; connected proxy/hosted/NaviBypass features are intentionally unavailable unless a fork is configured for connected mode.

## Local files and permissions

Files and media are selected through browser controls. Chromium browsers can remember directory handles, but authorization remains controlled by the browser and may require reconnection. NaviOS must never prompt for folder permission during startup. Use Forget/Reconnect when access changes.

## Backups

NaviPlayer’s `.npbackup.zip` archives contain app state, not original audio/video files. Validate a backup before restoring. Merge preserves existing categories; Replace affects only explicitly selected categories. Keep copies outside browser storage.

## Large files

NaviPlayer source media has no NaviOS byte cap. NaviComics uses lazy archive/page access and permits very large JP2/ZIP64 content, but browser/device memory and codecs may still fail. Security limits differ by app purpose.

## Privacy and security

Do not use NaviOS as a password vault or for highly sensitive secrets. Static mode keeps ordinary app activity local, but browser extensions, compromised devices and browser vulnerabilities remain outside NaviOS control. Report vulnerabilities privately through the repository Security policy.
