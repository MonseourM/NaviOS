import { readdir, readFile, stat } from 'node:fs/promises';
import { extname, relative, resolve } from 'node:path';
const root=resolve(process.cwd()),publicRoot=resolve(root,'public'),config=JSON.parse(await readFile(resolve(root,'vercel.json'),'utf8'));
const errors=[],warnings=[],files=[];const MAX_FILE=95*1024*1024;
async function walk(dir){for(const name of await readdir(dir)){const path=resolve(dir,name),info=await stat(path);if(info.isDirectory())await walk(path);else files.push({path,size:info.size,rel:relative(publicRoot,path).replaceAll('\\','/')});}}
await walk(publicRoot);
if(config.outputDirectory!=='public')errors.push('vercel.json outputDirectory must remain public.');
if(config.framework!==null)errors.push('Vercel framework must remain null; NaviOS is a static standards-based project.');
if(!String(config.buildCommand||'').includes('vercel-build'))errors.push('Vercel buildCommand must run the repository preflight.');
for(const required of ['index.html','sw.js','runtime-config.js','security-guards.js'])if(!files.some(x=>x.rel===required))errors.push(`Missing required public asset: ${required}`);
for(const file of files){if(file.size>MAX_FILE)errors.push(`${file.rel} is ${(file.size/1024/1024).toFixed(1)} MiB; keep individual Vercel assets below 95 MiB.`);if(file.rel.startsWith('.')||file.rel.split('/').some(x=>x.startsWith('.')))errors.push(`Dotfile must not be deployed from public/: ${file.rel}`);}
const runtime=await readFile(resolve(publicRoot,'runtime-config.js'),'utf8');if(!/profile:\s*['"]static['"]/.test(runtime))errors.push('The official Vercel build must use the static runtime profile.');
for(const capability of ['snapshotProxy:false','hostedBrowser:false','naviBypass:false','hostedStorage:false'])if(!runtime.includes(capability))errors.push(`Static capability must remain disabled: ${capability}`);
const serverFiles=files.filter(x=>/^(api|functions)\//.test(x.rel));if(serverFiles.length)errors.push(`Official static output must not contain Vercel Functions: ${serverFiles.map(x=>x.rel).join(', ')}`);
const executable=files.filter(x=>['.js','.mjs','.css','.html','.json','.webmanifest','.wasm'].includes(extname(x.rel).toLowerCase()));
for(const file of executable){if(file.size===0)warnings.push(`Empty deployable asset: ${file.rel}`);}
const headers=config.headers||[],allHeaders=headers.flatMap(x=>x.headers||[]).map(x=>x.key.toLowerCase());for(const key of ['x-content-type-options','referrer-policy','permissions-policy','content-security-policy-report-only'])if(!allHeaders.includes(key))errors.push(`Missing Vercel security header: ${key}`);
if(config.rewrites?.some(x=>x.destination==='/index.html'))errors.push('Do not add a catch-all index.html rewrite; missing JS/CSS must remain 404.');
const total=files.reduce((n,x)=>n+x.size,0),largest=[...files].sort((a,b)=>b.size-a.size).slice(0,10);
console.log(`Vercel preflight: ${files.length} files, ${(total/1024/1024).toFixed(1)} MiB total.`);for(const file of largest)console.log(`  ${(file.size/1024/1024).toFixed(1).padStart(6)} MiB  ${file.rel}`);for(const warning of warnings)console.warn(`WARNING: ${warning}`);if(errors.length){for(const error of errors)console.error(`ERROR: ${error}`);process.exit(1)}console.log('PASS: static profile, security headers, asset ceilings, required files, and no serverless functions.');
