import { compileHTML } from './html-compiler.js';
import { compileAssets } from './asset-compiler.js';
import { createZip } from './archive-manager.js';
import { packagePlan } from './bundle-manager.js';
import { opfsStage } from './large-operation.js';

function metadata(contract, files) {
  return {
    schema: 'navipack-build@1',
    contractId: contract.id,
    name: contract.filename,
    version: contract.version,
    mode: contract.outputMode,
    createdAt: new Date().toISOString(),
    files: files.map(file => ({ path: file.path, size: file.blob.size }))
  };
}

function generatedServiceWorker(contract, files) {
  const paths = files.map(file => JSON.stringify(file.path)).join(',');
  return [
    `const CACHE=${JSON.stringify(`${contract.filename}-${contract.version}`)};`,
    `const FILES=[${paths}];`,
    "self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES))));",
    "self.addEventListener('fetch',event=>event.respondWith(caches.match(event.request).then(hit=>hit||fetch(event.request))));"
  ].join('\n');
}

export async function build(nodes, contract, { onprogress, signal, password = null } = {}) {
  if (contract.resolvedIntent === 'bundle' || contract.outputMode === 'bundle-archive') {
    const plan = await packagePlan(nodes, contract);
    const result = await createZip(plan.files, { level: contract.zipCompression, onprogress, signal, password, encryptionStrength: 3 });
    const staged = result.size > 200 * 1024 * 1024 ? await opfsStage(`bundle-${Date.now()}.zip`, result) : null;
    return { blob: staged ? await staged.blob() : result, temporary: staged, filename: `${contract.filename}-${contract.version}.zip`, files: plan.files, metadata: plan.manifest, compiled: null, assets: null, intent: 'bundle' };
  }
  const compiled = await compileHTML(contract.entryPoint, nodes, contract);
  const assets = await compileAssets(nodes, contract);
  let files = [];

  if (contract.outputMode === 'single-html') {
    if (assets.external.length) {
      throw Error('Single HTML is inappropriate: external assets remain.');
    }
    files = [{
      path: `${contract.filename}.html`,
      blob: new Blob([compiled.html], { type: 'text/html' })
    }];
  } else if (contract.outputMode === 'clean-source') {
    files = nodes
      .filter(node => !contract.exclusions.some(rule => node.path.includes(rule.replace('/**', ''))))
      .map(node => ({ path: node.path, blob: node.blob }));
  } else {
    files = nodes.map(node => ({ path: node.path, blob: node.blob }));
    const entry = files.find(file => file.path === contract.entryPoint);
    if (entry) entry.blob = new Blob([compiled.html], { type: 'text/html' });

    if (contract.outputMode === 'offline-pwa') {
      files.push({
        path: 'navipack-sw.js',
        blob: new Blob([generatedServiceWorker(contract, files)], { type: 'text/javascript' })
      });
    }
  }

  const report = metadata(contract, files);
  files.push({
    path: 'navipack-build.json',
    blob: new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
  });

  const result = await createZip(files, {
    level: contract.zipCompression,
    onprogress,
    signal,
    password,
    encryptionStrength: 3
  });

  const staged = result.size > 200 * 1024 * 1024 ? await opfsStage(`build-${Date.now()}.zip`, result) : null;
  return {
    blob: staged ? await staged.blob() : result,
    temporary: staged,
    filename: `${contract.filename}-${contract.version}.zip`,
    files,
    metadata: metadata(contract, files),
    compiled,
    assets
  };
}
