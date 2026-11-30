import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const ui=read('public/apps/naviplayer/js/ui.js'),service=read('public/apps/naviplayer/js/data-export/custom-export.js'),modal=read('public/apps/naviplayer/js/data-export/custom-export-ui.js'),storage=read('public/apps/naviplayer/js/storage.js'),state=read('public/apps/naviplayer/js/state.js');
assert.match(ui,/createCustomExportBtn/);assert.match(ui,/openCustomExportModal/);assert.match(modal,/Select all/);assert.match(modal,/Select none/);assert.match(modal,/AbortController/);assert.match(service,/naviplayer-custom-backup/);assert.match(service,/schemaVersion:1/);assert.match(service,/activeRecordsModified:0/);assert.match(storage,/export const .*readUserData/);assert.match(state,/export const state/);
for(const id of ['exportAllPlaylistsBtn','exportBackupBtn','importBackupBtn','exportWatchedBtn','clearWatchDataBtn','clearCacheModuleBtn','storageDiagnosticsBtn'])assert.ok(ui.includes(id),`missing retained control ${id}`);
console.log('PASS: Stage 2 custom export integration guards');
