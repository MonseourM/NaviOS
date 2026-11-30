# NaviOS Phase E.1 — File Broker foundation

Phase E introduces a central `NaviOS.files` broker over NaviOS Files. Every transferred item is exposed as a canonical record with stable ID, name, MIME type, size, ISO creation/modification times, source, storage, owner application, workspace, metadata, and availability state. Object URLs are limited to temporary download views and are revoked.

Imports run through queued, reading, validating, storing, complete, failed, and cancelled states. The broker limits concurrent stores to two by default for mobile stability, provides per-item cancellation and retry, validates the NaviOS maximum file size, and applies `replace`, `keep-both`, or `cancel` collision policy consistently.

The intent API supports `NaviOS.files.open({fileId,targetApp,action})`. NaviPlayer receives canonical file/blob handoffs through a same-origin module bridge and imports through its established library pipeline. NaviWriter receives the same canonical intent as `naviwriter-file-intent`, preserving a single future insertion surface rather than app-specific object URLs. NaviPhotos and Files are direct broker targets.

Exports can download, save to NaviOS Files, or save then send to another NaviOS app. The responsive Transfer Center shows compact per-item state, progress, retry, and cancel controls. This release establishes the broker foundation; app-specific buttons can now call one stable API rather than each implementing independent storage logic.
