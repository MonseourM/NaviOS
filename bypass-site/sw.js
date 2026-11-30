importScripts('/vendor/scramjet/scramjet.all.js');
const {ScramjetServiceWorker}=$scramjetLoadWorker();const proxy=new ScramjetServiceWorker();let expiresAt=0;
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data?.type==='navibypass-lease'){expiresAt=Number(e.data.expiresAt)||0;e.ports[0]?.postMessage({ok:true})}});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==self.location.origin||!u.pathname.startsWith('/proxy/'))return;
 e.respondWith((async()=>{if(Date.now()>=expiresAt)return new Response('NaviBypass disconnected or expired. Return to the connection panel.',{status:403,headers:{'Content-Type':'text/plain','Cache-Control':'no-store'}});await proxy.loadConfig();return proxy.fetch(e)})());
});
