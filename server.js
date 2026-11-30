import {isAuthURL} from './auth-policy.js';
import express from 'express';
import https from 'node:https';
import {lookup} from 'node:dns/promises';
import {isIP} from 'node:net';
import {createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import ipaddr from 'ipaddr.js';
import * as cheerio from 'cheerio';
import postcss from 'postcss';
import valueParser from 'postcss-value-parser';

export function decodeDocument(body,type=''){let label=/charset\s*=\s*["']?([^;\s"']+)/i.exec(type)?.[1];if(body[0]===0xff&&body[1]===0xfe)label='utf-16le';else if(body[0]===0xfe&&body[1]===0xff)label='utf-16be';else if(body[0]===0xef&&body[1]===0xbb&&body[2]===0xbf)label='utf-8';if(!label){const head=body.subarray(0,4096).toString('latin1');label=/<meta[^>]+charset\s*=\s*["']?([^\s"'/>;]+)/i.exec(head)?.[1]}try{return new TextDecoder(label||'utf-8').decode(body)}catch{throw error('Unsupported upstream character encoding.',415)}}
const MAX_BYTES=2*1024*1024;
const error=(message,status=400)=>Object.assign(new Error(message),{status});
export function publicIP(address){try{let ip=ipaddr.parse(address);if(ip.kind()==='ipv6'&&ip.isIPv4MappedAddress())ip=ip.toIPv4Address();return ip.range()==='unicast'}catch{return false}}
export function validateURL(value,hosts){
 if(isAuthURL(value))throw error('Authentication requires continuing outside NaviGate.',403);
 let u;try{u=new URL(value)}catch{throw error('Invalid target URL.')}
 if(u.protocol!=='https:'||u.username||u.password||(u.port&&u.port!=='443'))throw error('Only credential-free HTTPS URLs on port 443 are supported.');
 if(isIP(u.hostname.replace(/^\[|\]$/g,''))||!hosts.has(u.hostname.toLowerCase()))throw error('Destination not permitted. Add its exact hostname to ALLOWED_HOSTS if you are authorized to fetch it.',403);
 u.hash='';return u;
}
export async function validateDestination(value,hosts,resolver=lookup){
 const url=validateURL(value,hosts);const addresses=await resolver(url.hostname,{all:true,verbatim:true});
 if(!addresses.length||addresses.some(a=>!publicIP(a.address)))throw error('Private, loopback, reserved, or non-public destination blocked.',403);
 return {url,address:addresses.find(a=>a.family===4)||addresses[0]};
}
// Connect ONLY to a validated IP. Keep original Host, SNI, and TLS verification.
function requestPinned(url,address,signal){return new Promise((resolve,reject)=>{
 const req=https.request(url,{method:'GET',agent:false,signal,family:address.family,lookup:(_host,options,cb)=>options.all?cb(null,[address]):cb(null,address.address,address.family),headers:{'User-Agent':'NaviOS-ReadOnly/0.3','Accept':'text/html,text/plain,text/css,image/*,font/*;q=0.8','Accept-Encoding':'identity'}},res=>{
  if([301,302,303,307,308].includes(res.statusCode)){const location=res.headers.location;res.destroy();resolve({redirect:location});return}
  if(res.statusCode<200||res.statusCode>=300){res.destroy();reject(error('Upstream returned HTTP '+res.statusCode+'.',502));return}
  if(res.headers['content-encoding']&&res.headers['content-encoding']!=='identity'){res.destroy();reject(error('Upstream ignored identity encoding; compressed response not supported.',502));return}
  if(Number(res.headers['content-length'])>MAX_BYTES){res.destroy();reject(error('Response exceeds 2 MiB.',413));return}
  let size=0;const chunks=[];res.on('data',chunk=>{size+=chunk.length;if(size>MAX_BYTES){res.destroy(error('Response exceeds 2 MiB.',413));return}chunks.push(chunk)});
  res.on('end',()=>resolve({body:Buffer.concat(chunks),type:String(res.headers['content-type']||'').split(';')[0].trim().toLowerCase(),contentType:String(res.headers['content-type']||''),url:url.href}));res.on('error',reject);
 });req.on('error',reject);req.end();
})}
export async function fetchTarget(value,hosts,signal){
 let target=value;
 for(let redirects=0;redirects<=4;redirects++){
  const {url,address}=await validateDestination(target,hosts);
  if(signal.aborted)throw error('Request timed out or cancelled.',504);
  const result=await requestPinned(url,address,signal);
  if(Object.hasOwn(result,'redirect')){if(!result.redirect)throw error('Invalid upstream redirect.',502);target=new URL(result.redirect,url).href;continue}
  return result;
 }
 throw error('Too many redirects.',502);
}
function sameSecret(a,b){const x=Buffer.from(a||''),y=Buffer.from(b||'');return x.length===y.length&&timingSafeEqual(x,y)}
export function createApp(options={}){
 const hosts=new Set((options.hosts||process.env.ALLOWED_HOSTS||'example.com,www.example.com').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean));
 const token=options.token??process.env.PROXY_TOKEN??'';
 const origin=options.origin||process.env.APP_ORIGIN||'http://localhost:3000';
 if(process.env.VERCEL&&(!token||!process.env.APP_ORIGIN))throw new Error('Deployment requires PROXY_TOKEN and APP_ORIGIN.');
 const secret=token||randomBytes(32).toString('hex');
 const fetcher=options.fetcher||fetchTarget;
 const app=express();app.disable('x-powered-by');
const rateBuckets=new Map();function rateLimit({windowMs=60000,limit=30,burst=10}={}){return(req,res,next)=>{const now=Date.now(),key=`${req.socket.remoteAddress||'unknown'}:${req.path}`,bucket=rateBuckets.get(key)||{tokens:limit+burst,at:now},elapsed=Math.max(0,now-bucket.at),refill=elapsed/windowMs*limit;bucket.tokens=Math.min(limit+burst,bucket.tokens+refill);bucket.at=now;if(bucket.tokens<1){res.set('Retry-After',String(Math.ceil(windowMs/1000)));return res.status(429).json({error:'Too many requests'})}bucket.tokens-=1;rateBuckets.set(key,bucket);if(rateBuckets.size>10000)for(const[k,v]of rateBuckets)if(now-v.at>windowMs*2)rateBuckets.delete(k);next()}}
app.set('trust proxy',false);app.use((req,res,next)=>{res.set({'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'SAMEORIGIN','Cross-Origin-Opener-Policy':'same-origin','Permissions-Policy':'camera=(self), microphone=(self), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), interest-cohort=()'});if(req.secure)res.set('Strict-Transport-Security','max-age=31536000; includeSubDomains');next()});
 const publicOrigin=options.publicOrigin||process.env.PUBLIC_ORIGIN||origin;if(new URL(publicOrigin).origin!==publicOrigin)throw Error('PUBLIC_ORIGIN must be an origin without a trailing slash');const endpoint=new URL('/api/proxy',publicOrigin).href;const crossOrigin=publicOrigin!==origin;if(crossOrigin&&!token)throw Error('Remote snapshot deployment requires PROXY_TOKEN');
 app.use('/api/proxy',rateLimit({limit:30,burst:10}));app.use('/api/capabilities',rateLimit({limit:60,burst:20}));app.use((req,res,next)=>{if(!['/api/proxy','/api/capabilities'].includes(req.path))return next();if(req.headers.origin&&req.headers.origin!==origin)return res.status(403).json({error:'Origin not permitted'});if(req.headers['sec-fetch-site']==='cross-site')return res.status(403).json({error:'Cross-site request not permitted'});if(req.headers.origin===origin)res.set({'Access-Control-Allow-Origin':origin,'Vary':'Origin'});if(req.method==='OPTIONS'){res.set({'Access-Control-Allow-Methods':'GET,OPTIONS','Access-Control-Allow-Headers':'X-NaviOS-Token,Accept','Access-Control-Max-Age':'600'});return res.status(204).end()}return next()});
 app.get('/api/capabilities',(req,res)=>{if(req.headers.origin&&req.headers.origin!==origin)return res.status(403).json({error:'Origin not permitted'});if(token&&!sameSecret(req.headers['x-navios-token'],token))return res.status(401).json({error:'Access key required'});res.set('Cache-Control','no-store').json({service:'navios-snapshot',protocol:1,capabilities:{snapshot:true,interactive:false,hosted:false}})});
 if(new URL(origin).origin!==origin)throw new Error('APP_ORIGIN must be an origin without a trailing slash or path.');
 const sign=(url,mode,expires)=>createHmac('sha256',secret).update(JSON.stringify([url,mode,expires])).digest('hex');
 function proxyURL(raw,base,mode){
  try{const u=new URL(raw,base);validateURL(u.href,hosts);const expires=String(Date.now()+5*60*1000);const q=new URLSearchParams({url:u.href,mode,expires,sig:sign(u.href,mode,expires)});return endpoint+'?'+q}catch{return ''}
 }
 function rewriteCSS(css,base){
  const ast=postcss.parse(css);
  function rewrite(value){const parsed=valueParser(value);parsed.walk(node=>{if(node.type==='function'&&node.value.toLowerCase()==='url'){const raw=valueParser.stringify(node.nodes).trim().replace(/^['"]|['"]$/g,'');const safe=proxyURL(raw,base,'asset');node.nodes=[{type:'string',quote:'"',value:safe||'about:blank'}];return false}});return parsed.toString()}
  ast.walkComments(c=>c.remove());
  ast.walkDecls(d=>{if(/expression\s*\(|image-set\s*\(|-moz-binding|behavior/i.test(d.value+' '+d.prop)){d.remove();return}d.value=rewrite(d.value)});
  ast.walkAtRules(a=>{if(a.name.toLowerCase()==='namespace'){a.remove();return}if(a.name.toLowerCase()==='import'){const parsed=valueParser(a.params),first=parsed.nodes.find(n=>n.type!=='space');if(first?.type==='string'){first.value=proxyURL(first.value,base,'asset')||'about:blank';a.params=parsed.toString()}else a.params=rewrite(a.params)}else a.params=rewrite(a.params)});
  return ast.toString();
 }
 function visualHTML(html,base){
  const $=cheerio.load(html);
  $('script,iframe,frame,frameset,object,embed,svg,math,canvas,video,audio,source,track,form,input,button,select,textarea,base,meta,template,noscript').remove();
  $('*').each((_i,el)=>{const node=$(el);for(const name of Object.keys(el.attribs||{})){if(/^on/i.test(name)||['srcdoc','srcset','integrity','nonce','crossorigin','ping','target','download','formaction','action','background','manifest','poster','xlink:href'].includes(name))node.removeAttr(name)}
   if(node.attr('style')){try{const clean=rewriteCSS('x{'+node.attr('style')+'}',base);node.attr('style',clean.slice(clean.indexOf('{')+1,clean.lastIndexOf('}')))}catch{node.removeAttr('style')}}
   if(el.tagName==='a'){const href=node.attr('href');node.removeAttr('href');if(href?.startsWith('#'))node.attr('href',href);else if(href){const safe=proxyURL(href,base,'visual');if(safe)node.attr('href',safe)}}
   else if(el.tagName==='link'){if((node.attr('rel')||'').toLowerCase()!=='stylesheet'){node.remove();return}const safe=proxyURL(node.attr('href')||'',base,'asset');if(safe)node.attr('href',safe);else node.remove()}
   else node.removeAttr('href');
   if(node.attr('src')){if(el.tagName==='img'){const safe=proxyURL(node.attr('src'),base,'asset');if(safe)node.attr('src',safe);else node.removeAttr('src')}else node.removeAttr('src')}
  });
  $('style').each((_i,el)=>{try{$(el).text(rewriteCSS($(el).text(),base))}catch{$(el).remove()}});
  const csp="default-src 'none'; script-src 'none'; style-src 'unsafe-inline' "+publicOrigin+"; img-src "+publicOrigin+"; font-src "+publicOrigin+"; connect-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'";
  $('head').prepend('<meta charset="utf-8">');$('<meta>').attr({'http-equiv':'Content-Security-Policy',content:csp}).prependTo('head');
  $('body').prepend($('<div>').attr('style','padding:12px;background:#151a35;color:white;font:13px system-ui;position:relative;z-index:2147483647').text('NaviOS read-only snapshot | '+base+' | scripts, forms, and login disabled'));
  return $.html();
 }
 const buckets=new Map();let active=0;
 app.use('/api/proxy',(req,res,next)=>{
  res.set({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Access-Control-Allow-Origin':origin,'Vary':'Origin'});
  if(req.method!=='GET')return res.status(405).json({error:'GET only.'});
  const requestOrigin=req.headers.origin;
  // Signed asset/frame URLs can be used from the opaque iframe origin.
  const q=req.query;const signed=typeof q.url==='string'&&typeof q.mode==='string'&&typeof q.expires==='string'&&typeof q.sig==='string'&&Number(q.expires)>Date.now()&&Number(q.expires)<Date.now()+6*60*1000&&sameSecret(q.sig,sign(q.url,q.mode,q.expires));
  if(!signed){
   if(!token&&req.headers.host!==new URL(origin).host)return res.status(403).json({error:'Host not permitted. Use the configured APP_ORIGIN.'});
   if(requestOrigin&&requestOrigin!==origin)return res.status(403).json({error:'Request origin not permitted.'});
   if(req.headers['sec-fetch-site']==='cross-site'&&!(crossOrigin&&requestOrigin===origin&&token))return res.status(403).json({error:'Cross-site request not permitted.'});
   if(token&&!sameSecret(req.headers['x-navios-token'],token))return res.status(401).json({error:'Enter your proxy access token in NaviOS Settings.'});
  }
  const now=Date.now();for(const [k,v] of buckets)if(v.until<now)buckets.delete(k);
  const key=req.ip||'unknown';let bucket=buckets.get(key);if(!bucket){if(buckets.size>2000)return res.status(429).json({error:'Server busy.'});bucket={count:0,until:now+60000};buckets.set(key,bucket)}
  if(++bucket.count>240||active>=12)return res.status(429).json({error:'Proxy request limit reached. Try again later.'});
  next();
 });
 app.get('/api/proxy',async(req,res)=>{
  if(req.query.diagnostic==='1')return res.json({service:'NaviOS read-only proxy',version:2,ready:true,scope:'Authorized HTTPS fetches only; no Wi-Fi or VPN control'});
  const {url,mode='text'}=req.query;
  if(typeof url!=='string'||!['text','visual','asset'].includes(mode))return res.status(400).json({error:'Expected a URL and mode text, visual, or asset.'});
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),12000);const disconnect=()=>{if(!res.writableEnded)controller.abort()};res.on('close',disconnect);active++;
  try{
   validateURL(url,hosts);const result=await fetcher(url,hosts,controller.signal);
   if(result.body.length>MAX_BYTES)throw error('Response exceeds 2 MiB.',413);
   const isText=['text/html','text/plain'].includes(result.type);
   if(mode==='asset'){
    const types=new Set(['text/css','image/png','image/jpeg','image/gif','image/webp','image/avif','image/x-icon','image/vnd.microsoft.icon','font/woff','font/woff2','application/font-woff']);
    if(!types.has(result.type))throw error('Unsupported asset type. Scripts, SVG, and active documents are not served as assets.',415);
    const body=result.type==='text/css'?Buffer.from(rewriteCSS(decodeDocument(result.body,result.contentType||result.type),result.url)):result.body;
    if(body.length>MAX_BYTES)throw error('Rewritten asset exceeds 2 MiB.',413);
    res.set({'Content-Type':result.type,'Content-Security-Policy':"default-src 'none'; sandbox"});res.send(body);return;
   }
   if(!isText)throw error('Only HTML and plain text pages are supported.',415);
   const html=decodeDocument(result.body,result.contentType||result.type);
   if(mode==='text'){const payload=JSON.stringify({html,url:result.url,contentType:result.type});if(Buffer.byteLength(payload)>MAX_BYTES)throw error('Serialized response exceeds 2 MiB.',413);res.type('json').send(payload);return}
   let visual=result.type==='text/plain'?visualHTML('<pre>'+html.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))+'</pre>',result.url):visualHTML(html,result.url);
   if(req.query.privacy==='strict'){const $=cheerio.load(visual);$('style,link,iframe,frame,object,embed,script,form,video,audio,source').remove();$('*').each((_i,el)=>{for(const a of ['src','srcset','href','style','background','poster'])$(el).removeAttr(a)});$('head').prepend('<meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; style-src &apos;unsafe-inline&apos;; form-action &apos;none&apos;; base-uri &apos;none&apos;">');visual=$.html();}
   if(Buffer.byteLength(visual)>MAX_BYTES)throw error('Rewritten page exceeds 2 MiB.',413);
   // Upstream headers are NOT forwarded. Replace them with our own isolation policy.
   if(req.query.sig){res.set({'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"sandbox; default-src 'none'; style-src 'unsafe-inline' "+publicOrigin+"; img-src "+publicOrigin+"; font-src "+publicOrigin+"; base-uri 'none'; form-action 'none'"});res.send(visual)}
   else {const payload=JSON.stringify({html:visual,url:result.url,contentType:'text/html'});if(Buffer.byteLength(payload)>MAX_BYTES)throw error('Serialized response exceeds 2 MiB.',413);res.type('json').send(payload);}
  }catch(e){if(!res.headersSent&&!res.destroyed)res.status(e.status||502).json({error:e.name==='AbortError'?'Proxy request timed out or cancelled.':e.status?e.message:'Upstream network, DNS, or TLS request failed.'})}
  finally{active--;clearTimeout(timer);res.removeListener('close',disconnect)}
 });
const remoteOrigin=options.remoteOrigin??process.env.REMOTE_SERVICE_ORIGIN;
 if(remoteOrigin){const remote=new URL(remoteOrigin);if(remote.protocol!=='http:'||!['127.0.0.1','localhost','[::1]'].includes(remote.hostname)||remote.username||remote.password||remote.pathname!=='/'||remote.search||remote.hash)throw Error('REMOTE_SERVICE_ORIGIN must be a loopback HTTP origin.');app.post('/api/remote',express.raw({type:'application/json',limit:'16kb'}),async(req,res)=>{if(req.headers.origin&&req.headers.origin!==origin||req.headers['sec-fetch-site']==='cross-site')return res.status(403).json({error:'Hosted request origin not authorized.'});const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),35000);try{const upstream=await fetch(new URL('/api/remote',remote),{method:'POST',headers:{'Content-Type':'application/json','Authorization':req.headers.authorization||'','Origin':origin},body:req.body,signal:ac.signal,redirect:'error'});res.status(upstream.status);for(const name of ['content-type','x-remote-url','cache-control']){const v=upstream.headers.get(name);if(v)res.set(name,v)}const chunks=[];let size=0;for await(const chunk of upstream.body){size+=chunk.length;if(size>4*1024*1024){ac.abort();throw Error('Remote response too large')}chunks.push(chunk)}res.send(Buffer.concat(chunks))}catch{if(!res.headersSent)res.status(502).json({error:'Hosted service unreachable or timed out. Check REMOTE_SERVICE_ORIGIN and the running Python service.'})}finally{clearTimeout(timer)}})}
 app.use('/api',(req,res)=>res.status(404).json({error:'Unknown NaviOS API route. Expected /api/proxy.'}));
 app.use(express.static(path.join(path.dirname(fileURLToPath(import.meta.url)),'public'),{dotfiles:'deny',fallthrough:true,index:'index.html',maxAge:0,setHeaders(res,file){if(/\.(?:html?|js|css|json|webmanifest)$/i.test(file))res.set('Cache-Control','no-cache')}}));
 app.use((err,req,res,next)=>{if(res.headersSent)return next(err);if(req.path.startsWith('/api/'))return res.status(500).json({error:'NaviOS API request failed.'});next(err)});
 return app;
}
const app=createApp();
export default app;
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const port=Number(process.env.PORT||3000);app.listen(port,process.env.HOST||'127.0.0.1',()=>console.log('NaviOS ready on localhost:'+port+' (read-only proxy).'));
}
