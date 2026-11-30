'use strict';
const CACHE='navios-navicode-j3-protocol-1';
const CORE=[
  './','index.html','compact-workspace-notice.js','compact-workspace-notice.css','ui-scroll-repair.css','navicamera-redesign.css','icons/navipack.svg','security-hardening.js','howto.js','styles.css','resource-policy.js','resource-settings.js','control-settings.js','app.js','offline.js','runtime-config.js','runtime-capabilities.js',
  'apps/naviwriter/index.html','apps/naviwriter/css/phase-b-fixes.css',
  'apps/naviwriter/js/app.js','apps/naviwriter/js/phase-b6-runtime.js',
  'apps/naviplayer/index.html',
  'apps/navipack/index.html','apps/navipack/app-icon.svg','apps/navipack/css/app.css','apps/navipack/css/themes.css','apps/navipack/css/dialogs.css','apps/navipack/js/app.js','apps/navipack/js/storage.js','apps/navipack/js/workspace.js','apps/navipack/js/ui.js','apps/navipack/js/filesystem.js','apps/navipack/js/project-scanner.js','apps/navipack/js/build-contract.js','apps/navipack/js/path-resolver.js','apps/navipack/js/css-compiler.js','apps/navipack/js/javascript-compiler.js','apps/navipack/js/html-compiler.js','apps/navipack/js/asset-compiler.js','apps/navipack/js/worker-compiler.js','apps/navipack/js/archive-roadmap.js','apps/navipack/js/archive-manager.js','apps/navipack/js/sevenzip-client.js','apps/navipack/js/workers/sevenzip-worker.js','apps/navipack/vendor/7z/index.js','apps/navipack/vendor/7z/7zz.wasm','apps/navipack/js/rar-client.js','apps/navipack/js/workers/rar-worker.js','apps/navipack/vendor/unrar/index.js','apps/navipack/vendor/unrar/js/Extractor.js','apps/navipack/vendor/unrar/js/ExtractorData.js','apps/navipack/vendor/unrar/js/ExtractorData.helper.js','apps/navipack/vendor/unrar/js/ExtractorFile.js','apps/navipack/vendor/unrar/js/unrar.js','apps/navipack/vendor/unrar/js/unrar.singleton.js','apps/navipack/vendor/unrar/js/unrar.wasm','apps/navipack/js/compressor-client.js','apps/navipack/js/workers/compressor-worker.js','apps/navipack/vendor/bzip2/index.js','apps/navipack/vendor/bzip2/bzip2-1.0.8/bzip2.mjs','apps/navipack/vendor/bzip2/bzip2-1.0.8/bzip2.wasm','apps/navipack/vendor/lzma/index.js','apps/navipack/js/tar-manager.js','apps/navipack/js/presets.js','apps/navipack/js/recovery.js','apps/navipack/js/contract-store.js','apps/navipack/js/large-operation.js','apps/navipack/js/password-dialog.js','apps/navipack/js/worker-client.js','apps/navipack/js/workers/operation-worker.js','apps/navipack/js/bundle-manager.js','apps/navipack/js/export-manager.js','apps/navipack/js/dependency-graph.js','apps/navipack/js/diagnostics.js','apps/navipack/js/project-loader.js','apps/navipack/vendor/zip.js',
  'apps/navicode/index.html','apps/navicode/navicode-j2.js','apps/navicode/remote-workspace.js','apps/navicode/js/remote/index.js','apps/navicode/js/remote/protocol.js','apps/navicode/js/remote/client.js','apps/navicode/js/remote/store.js','apps/navicode/js/remote/audit-log.js','apps/navicode/js/project-model.js','apps/navicode/js/file-history.js','apps/navicode/js/project-service.js','apps/navicode/js/workers/project-worker.js','apps/navicode/vendor/typescript/typescript.js','apps/navicode/navicode.css','apps/navicode/navicode.js','apps/navicode/language-packs.js',
  'apps/navicode/vendor/codemirror/navicode-codemirror.bundle.js','vendor/zipjs/zip.js'
];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const verified=[];
  for(const path of CORE){
    try{const url=new URL(path,self.registration.scope).href;const response=await fetch(new Request(url,{cache:'reload'}));if(response.ok){await cache.put(url,response.clone());verified.push(path)}}catch(error){console.warn('[NaviOS SW] optional core asset skipped',path,error)}
  }
  if(!verified.includes('index.html'))throw new Error('NaviOS shell index could not be cached');
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith('navios-')&&key!==CACHE).map(key=>caches.delete(key)));
  await self.clients.claim();
  const clients=await self.clients.matchAll({type:'window'});
  clients.forEach(client=>client.postMessage({type:'NAVIOS_SW_ACTIVE',cache:CACHE}));
})()));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',event=>{
  const request=event.request;if(request.method!=='GET'||request.headers.has('authorization')||request.headers.has('range'))return;
  const url=new URL(request.url);if(url.origin!==location.origin||url.pathname.startsWith('/api/'))return;
  const navigation=request.mode==='navigate',code=/\.(?:html|js|mjs|css|json|webmanifest)$/i.test(url.pathname);
  if(navigation){event.respondWith((async()=>{try{const fresh=await fetch(new Request(request,{cache:'no-store'}));if(fresh.ok){const cache=await caches.open(CACHE);await cache.put(new URL('index.html',self.registration.scope).href,fresh.clone())}return fresh}catch{return await caches.match(new URL('index.html',self.registration.scope).href)||Response.error()}})());return;}
  if(code){event.respondWith((async()=>{try{const fresh=await fetch(new Request(request,{cache:'no-store'}));if(fresh.ok){const type=fresh.headers.get('content-type')||'';if(!url.pathname.endsWith('.html')&&type.includes('text/html'))return new Response('Asset type mismatch',{status:502,headers:{'Content-Type':'text/plain'}});const cache=await caches.open(CACHE);await cache.put(request,fresh.clone())}return fresh}catch{return await caches.match(request,{ignoreSearch:true})||Response.error()}})());return;}
  event.respondWith((async()=>{const hit=await caches.match(request);if(hit)return hit;try{const fresh=await fetch(request);const length=Number(fresh.headers.get('content-length')||0);if(fresh.ok&&fresh.type!=='opaque'&&length<=64*1024*1024){const cache=await caches.open(CACHE);await cache.put(request,fresh.clone())}return fresh}catch{return Response.error()}})());
});
