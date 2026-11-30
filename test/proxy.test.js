import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp,publicIP,validateURL,validateDestination} from '../server.js';
const hosts=new Set(['example.com']);
test('URL and IP policy rejects private and alternate destinations',async()=>{
 for(const ip of ['127.0.0.1','10.0.0.1','169.254.169.254','192.168.1.1','::1','::ffff:127.0.0.1','2001:db8::1'])assert.equal(publicIP(ip),false,ip);
 assert.equal(publicIP('93.184.216.34'),true);
 for(const u of ['http://example.com','https://example.com:8443','https://user:pass@example.com','https://127.0.0.1','https://other.test','file:///etc/passwd'])assert.throws(()=>validateURL(u,hosts));
 await assert.rejects(validateDestination('https://example.com',hosts,async()=>[{address:'127.0.0.1',family:4}]));
 const result=await validateDestination('https://example.com',hosts,async()=>[{address:'93.184.216.34',family:4}]);assert.equal(result.address.address,'93.184.216.34');
});
test('proxy authentication, JSON isolation, rewrite, and signed assets',async()=>{
 const fetcher=async url=>({url,type:url.endsWith('.css')?'text/css':'text/html',body:Buffer.from(url.endsWith('.css')?'body{background:url(/picture.png)}':'<html><head><style>body{color:red}</style><link rel="stylesheet" href="/site.css"></head><body><h1 onclick="alert(1)">Demo</h1><script>alert(1)</script><img src="/picture.png"><a href="/next">Next</a><form><input></form></body></html>')});
 const app=createApp({hosts:'example.com',token:'test-secret',origin:'http://localhost:3000',fetcher});const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
 try{
  const q='/api/proxy?url='+encodeURIComponent('https://example.com/');
  assert.equal((await fetch(base+q)).status,401);
  const headers={'X-NaviOS-Token':'test-secret'};
  const text=await fetch(base+q,{headers});assert.match(text.headers.get('content-type'),/application\/json/);assert.equal(text.headers.get('set-cookie'),null);assert.equal(text.headers.get('x-frame-options'),null);assert.ok((await text.json()).html.includes('<script>'));
  const visual=await fetch(base+q+'&mode=visual',{headers});const data=await visual.json();assert.ok(!data.html.includes('<script'));assert.ok(!data.html.includes('onclick'));assert.ok(!data.html.includes('<form'));assert.ok(data.html.includes('Content-Security-Policy'));assert.ok(data.html.includes('mode=asset'));
  const match=data.html.match(/href="([^"]*mode=asset[^"]*)"/);assert.ok(match);const asset=new URL(match[1].replaceAll('&amp;','&'));const css=await fetch(base+asset.pathname+asset.search);assert.equal(css.status,200);assert.ok((await css.text()).includes('mode=asset'));
  asset.searchParams.set('url','https://other.test/');assert.equal((await fetch(base+asset.pathname+asset.search)).status,401);
  assert.equal((await fetch(base+'/api/proxy?url='+encodeURIComponent('https://other.test'),{headers})).status,403);
 }finally{await new Promise(r=>server.close(r))}
});
