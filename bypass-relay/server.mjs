import http from 'node:http';
import net from 'node:net';
import dns from 'node:dns/promises';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {WebSocketServer} from 'ws';
import ipaddr from 'ipaddr.js';

export const defaults={sessionMs:300000,dailyMs:900000,sessionBytes:25*1024*1024,dailyBytes:100*1024*1024,monthlyBytes:1024*1024*1024,maxConnections:2,maxStreams:6,bytesPerSecond:65536};
const number=(value,fallback)=>{const n=Number(value??fallback);if(!Number.isSafeInteger(n)||n<=0)throw Error('Limits must be positive integers');return n};
export function publicAddress(value){try{const ip=ipaddr.process(value);return ip.range()==='unicast'}catch{return false}}
export async function destination(host,port,hosts){
 if(![80,443].includes(port)||!hosts.has(host)||!/^[a-z0-9.-]+$/.test(host)||host.endsWith('.'))throw Error('Destination not allowed');
 const records=await dns.lookup(host,{all:true});
 if(!records.length||records.some(r=>!publicAddress(r.address)))throw Error('Non-public address blocked');
 return {host:records[0].address,port,family:records[0].family};
}
export class Ledger{
 constructor(file,limits,now=Date.now){this.file=file;this.limits=limits;this.now=now;this.data={day:'',month:'',dailyBytes:0,monthlyBytes:0,dailyMs:0};
  if(file&&fs.existsSync(file)){this.data=JSON.parse(fs.readFileSync(file,'utf8'));for(const k of ['dailyBytes','monthlyBytes','dailyMs'])if(!Number.isSafeInteger(this.data[k])||this.data[k]<0)throw Error('Invalid quota ledger; refusing to reset');}
  this.roll();this.save();
 }
 roll(){const iso=new Date(this.now()).toISOString();const day=iso.slice(0,10),month=iso.slice(0,7);if(this.data.day!==day){this.data.day=day;this.data.dailyBytes=0;this.data.dailyMs=0}if(this.data.month!==month){this.data.month=month;this.data.monthlyBytes=0}}
 save(){if(!this.file)return;fs.mkdirSync(path.dirname(this.file),{recursive:true});const tmp=this.file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(this.data),{mode:0o600});fs.renameSync(tmp,this.file)}
 reserve(){this.roll();const ms=Math.min(this.limits.sessionMs,this.limits.dailyMs-this.data.dailyMs);if(ms<=0)throw Error('Daily time allowance exhausted');if(this.data.dailyBytes>=this.limits.dailyBytes||this.data.monthlyBytes>=this.limits.monthlyBytes)throw Error('Relay byte allowance exhausted');this.data.dailyMs+=ms;this.save();return ms}
 charge(n){this.roll();if(this.data.dailyBytes+n>this.limits.dailyBytes||this.data.monthlyBytes+n>this.limits.monthlyBytes)return false;this.data.dailyBytes+=n;this.data.monthlyBytes+=n;this.save();return true}
 status(){this.roll();return {...this.data,dailyTimeRemainingMs:Math.max(0,this.limits.dailyMs-this.data.dailyMs),dailyBytesRemaining:Math.max(0,this.limits.dailyBytes-this.data.dailyBytes),monthlyBytesRemaining:Math.max(0,this.limits.monthlyBytes-this.data.monthlyBytes),limits:this.limits}}
}
const frame=(type,id,payload=Buffer.alloc(0))=>{const b=Buffer.alloc(5+payload.length);b[0]=type;b.writeUInt32LE(id,1);payload.copy(b,5);return b};
const count=(n)=>{const b=Buffer.alloc(4);b.writeUInt32LE(n);return b};
export function createRelay(options={}){
 const limits={...defaults,...options.limits};for(const [k,v]of Object.entries(limits))number(v,defaults[k]);
 const token=options.token??process.env.BYPASS_TOKEN??'';if(token.length<32)throw Error('BYPASS_TOKEN must contain at least 32 characters');
 const origins=new Set(options.origins??(process.env.BYPASS_ORIGINS??'').split(',').filter(Boolean));if(!origins.size)throw Error('BYPASS_ORIGINS required');
 const hosts=new Set(options.hosts??(process.env.ALLOWED_HOSTS??'').split(',').map(h=>h.trim().toLowerCase()).filter(Boolean));if(!hosts.size)throw Error('ALLOWED_HOSTS required; no open relay default');
 const ledger=new Ledger(options.ledgerFile??path.resolve('quota.json'),limits);const tickets=new Map(),leases=new Map(),rate=new Map();let active=0;
 const wss=new WebSocketServer({noServer:true,maxPayload:65536,perMessageDeflate:false});
 const authorized=req=>{const a=Buffer.from(req.headers.authorization??''),b=Buffer.from('Bearer '+token);return a.length===b.length&&crypto.timingSafeEqual(a,b)};
 const server=http.createServer(async(req,res)=>{
  if(req.method==='GET'&&req.url==='/healthz'){if(origins.has(req.headers.origin)){res.setHeader('Access-Control-Allow-Origin',req.headers.origin);res.setHeader('Vary','Origin')}res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({ok:true,service:'navibypass-relay',protocol:1}));return}
  const origin=req.headers.origin;if(!origins.has(origin)){res.writeHead(403);res.end('Origin not authorized');return}
  res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
  if(req.method==='OPTIONS'){res.setHeader('Access-Control-Allow-Headers','Authorization,Content-Type');res.setHeader('Access-Control-Allow-Methods','POST,GET,DELETE,OPTIONS');res.writeHead(204);res.end();return}
  const now=Date.now();for(const [k,v]of rate)if(now-v.time>60000)rate.delete(k);const key=req.socket.remoteAddress;const r=rate.get(key)??{time:now,n:0};r.n++;rate.set(key,r);if(r.n>60||rate.size>2000){res.writeHead(429);res.end();return}
  res.setHeader('Content-Type','application/json');const reply=(code,data)=>{res.writeHead(code);res.end(JSON.stringify(data))};
  if(!authorized(req)){reply(401,{error:'Relay access key required'});return}
  const u=new URL(req.url,'http://relay');
  try{
   if(req.method==='GET'&&u.pathname==='/status'){reply(200,{...ledger.status(),service:'navibypass-relay',protocol:1,capabilities:{wisp:true,interactive:true,snapshot:false,hosted:false},allowedHosts:[...hosts],quotaStorage:'file',durability:'Operator must configure persistent storage; a path alone does not guarantee durability'});return}
   if(req.method==='DELETE'&&u.pathname.startsWith('/session/')){const id=u.pathname.slice(9);const s=leases.get(id);if(s){s.stop?.('Disconnected');tickets.delete(s.ticket);leases.delete(id)}reply(200,{closed:true});return}
   if(req.method==='POST'&&u.pathname==='/session'){
    for(const [id,s]of leases)if(s.expiresAt<=now){s.stop?.('Session expired');tickets.delete(s.ticket);leases.delete(id)}
    if(leases.size>=limits.maxConnections)throw Error('Relay connection limit reached');
    const duration=ledger.reserve(),id=crypto.randomBytes(24).toString('base64url'),ticket=crypto.randomBytes(32).toString('base64url');
    const lease={id,ticket,origin,expiresAt:now+duration,connectBy:now+30000,bytes:0,connected:false};leases.set(id,lease);tickets.set(ticket,lease);
    reply(200,{id,ticket,expiresAt:lease.expiresAt,durationMs:duration,...ledger.status()});return
   }
   reply(404,{error:'Unknown relay endpoint'});
  }catch(e){reply(429,{error:e.message,...ledger.status()})}
 });
 server.requestTimeout=10000;server.headersTimeout=10000;
 server.on('upgrade',(req,socket,head)=>{
  const reject=()=>{socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');socket.destroy()};
  let u;try{u=new URL(req.url,'http://relay')}catch{return reject()}
  const lease=tickets.get(u.searchParams.get('ticket'));if(u.pathname!=='/wisp/'||!lease||lease.origin!==req.headers.origin||lease.connected||Date.now()>lease.connectBy||Date.now()>lease.expiresAt||active>=limits.maxConnections)return reject();
  tickets.delete(lease.ticket);lease.connected=true;active++;
  wss.handleUpgrade(req,socket,head,ws=>{
   const streams=new Map();let closed=false,queued=0,serial=Promise.resolve(),nextSend=0;
   const stop=reason=>{if(closed)return;closed=true;clearTimeout(timer);for(const s of streams.values())s.socket?.destroy();streams.clear();leases.delete(lease.id);active--;ws.close(1008,reason);setTimeout(()=>ws.terminate(),250).unref()};lease.stop=stop;
   const timer=setTimeout(()=>stop('Session time limit reached'),Math.max(1,lease.expiresAt-Date.now()));timer.unref();
   const charge=n=>{if(closed)return false;if(Date.now()>=lease.expiresAt){stop('Session time limit reached');return false}if(lease.bytes+n>limits.sessionBytes||!ledger.charge(n)){stop('Relay byte limit reached');return false}lease.bytes+=n;return true};
   const send=(type,id,payload)=>{if(closed||ws.readyState!==1)return;const b=frame(type,id,payload);if(!charge(b.length))return;if(ws.bufferedAmount>262144){stop('Slow client');return}ws.send(b)};
   const end=(id,reason=2)=>{const s=streams.get(id);if(s){streams.delete(id);s.socket?.destroy()}send(4,id,Buffer.from([reason]))};
   send(3,0,count(16));
   ws.on('message',(raw,binary)=>{
    if(!binary||raw.length<5){stop('Invalid Wisp packet');return}if(!charge(raw.length))return;if(++queued>32){stop('Input queue limit');return}
    serial=serial.then(async()=>{
     if(closed)return;const type=raw[0],id=raw.readUInt32LE(1),body=raw.subarray(5);
     if(type===1){
      if(id===0||streams.has(id)||streams.size>=limits.maxStreams||body.length<4||body[0]!==1){end(id,0x42);return}
      const port=body.readUInt16LE(1),host=body.subarray(3).toString('utf8');
      const state={socket:null,credit:16};streams.set(id,state);
      try{
       const target=await (options.resolveDestination??destination)(host,port,hosts);if(closed||!streams.has(id))return;
       const upstream=(options.connect??net.connect)(target);state.socket=upstream;upstream.setTimeout(15000,()=>end(id));upstream.on('error',()=>end(id));upstream.on('end',()=>end(id));
       upstream.on('data',chunk=>{
        upstream.pause();const delay=Math.max(0,nextSend-Date.now());nextSend=Math.max(Date.now(),nextSend)+Math.ceil((chunk.length+5)*1000/limits.bytesPerSecond);
        setTimeout(()=>{if(!closed&&streams.has(id)){send(2,id,chunk);upstream.resume()}},delay).unref();
       });
       send(3,id,count(16));
      }catch{end(id,0x42)}
     }else if(type===2){
      const s=streams.get(id);if(!s?.socket){end(id);return}if(--s.credit<0){stop('Wisp flow limit');return}
      await new Promise((resolve,reject)=>s.socket.write(body,e=>e?reject(e):resolve()));s.credit++;send(3,id,count(s.credit));
     }else if(type===4){const s=streams.get(id);s?.socket?.destroy();streams.delete(id)}
     else if(type!==3){stop('Unsupported Wisp packet')}
    }).catch(()=>stop('Relay stream error')).finally(()=>queued--);
   });
   ws.on('close',()=>stop('Disconnected'));ws.on('error',()=>stop('Relay connection error'));
  });
 });
 const sweep=setInterval(()=>{for(const [id,s]of leases)if(s.expiresAt<=Date.now()||!s.connected&&s.connectBy<=Date.now()){s.stop?.('Expired');tickets.delete(s.ticket);leases.delete(id)}},1000);sweep.unref();
 return {server,ledger,leases,close:async()=>{clearInterval(sweep);for(const s of leases.values())s.stop?.('Relay shutdown');wss.close();await new Promise(r=>server.close(r))}};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const limits={};for(const [key,env]of Object.entries({sessionMs:'SESSION_MS',dailyMs:'DAILY_MS',sessionBytes:'SESSION_BYTES',dailyBytes:'DAILY_BYTES',monthlyBytes:'MONTHLY_BYTES',maxConnections:'MAX_CONNECTIONS',bytesPerSecond:'BYTES_PER_SECOND'}))limits[key]=number(process.env[env],defaults[key]);
 const relay=createRelay({limits,ledgerFile:process.env.QUOTA_FILE??path.resolve('quota.json')});relay.server.listen(Number(process.env.PORT??3002),process.env.HOST??'127.0.0.1',()=>console.log('NaviBypass relay listening. Public deployment requires platform TLS and WebSocket support.'));
}
