
'use strict';
let proxyAccessToken='';
const PROXY_ENDPOINT='/api/proxy';
const paths={time:'<circle cx="12" cy="12" r="8.5"/><path d="M12 6v6l4 2M8 2h8M12 2v2"/>',workspaces:'<rect x="3" y="4" width="18" height="14" rx="3"/><path d="M3 9h18M9 9v9M7 21h10"/>',grid:'<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="15" y="3" width="6" height="6" rx="1.5"/><rect x="3" y="15" width="6" height="6" rx="1.5"/><rect x="15" y="15" width="6" height="6" rx="1.5"/>',browser:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z"/>',files:'<path d="M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',code:'<path d="M9 6 3 12l6 6M15 6l6 6-6 6M14 3l-4 18"/>',notes:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',settings:'<path d="m9 3-1 3-3 1-2 3 2 2-1 3 2 3 3-1 3 2 3-2 3 1 2-3-1-3 2-2-2-3-3-1-1-3Z"/><circle cx="12" cy="11" r="3"/>',writer:'<path d="m4 20 4-1L20 7l-3-3L5 16l-1 4ZM14 7l3 3M4 22h16"/>',player:'<path d="M9 18V5l11-2v13M9 9l11-2"/><ellipse cx="6" cy="18" rx="3" ry="3"/><ellipse cx="17" cy="16" rx="3" ry="3"/>',back:'<path d="m14 6-6 6 6 6"/>',forward:'<path d="m10 6 6 6-6 6"/>',refresh:'<path d="M20 7v5h-5M4 17a8 8 0 0 0 15-5M20 7A8 8 0 0 0 5 6"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/>',minus:'<path d="M5 12h14"/>',maximize:'<rect x="5" y="5" width="14" height="14" rx="1"/>',restore:'<path d="M9 5V3h12v12h-2"/><rect x="3" y="9" width="12" height="12" rx="1"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',wifi:'<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M8 16a6 6 0 0 1 8 0"/><circle cx="12" cy="20" r=".5"/>',battery:'<rect x="2" y="6" width="18" height="12" rx="2"/><path d="M23 10v4M5 9h11v6H5Z"/>',volume:'<path d="m11 4-6 5H2v6h3l6 5V4ZM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>'};
paths.camera='<rect x="3" y="6" width="18" height="15" rx="2"/><circle cx="12" cy="13" r="4"/><path d="M8 6V3h8v3"/>';
const icon=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[n]||paths.browser}</svg>`;
const apps=[{id:'camera',name:'NaviCamera',icon:'camera',color:'#708fa1',tag:'Local photo and video capture',url:'navi://camera'},{id:'utility',name:'Utilities',icon:'settings',color:'#708398',tag:'Non-blocking utility windows',url:'navi://utility'},{id:'browser',name:'NaviGate',icon:'browser',color:'#6b83db',tag:'Your launchpad for the web',url:'navi://home'},{id:'files',name:'Files',icon:'files',color:'#c39459',tag:'A place for your things',url:'navi://files'},{id:'notes',name:'Notes',icon:'notes',color:'#b89d60',tag:'Catch a passing thought',url:'navi://notes'},{id:'code',name:'NaviCode',icon:'code',color:'#7f78d2',tag:'Local code editing without the cloud',url:'navi://code'},{id:'pack',name:'NaviPack',icon:'files',color:'#8b78d8',tag:'Gather, inspect, and build browser projects',url:'navi://pack'},{id:'writer',name:'NaviWriter',icon:'writer',color:'#9074cf',tag:'Room for your next story',url:'navi://writer'},{id:'player',name:'NaviPlayer',icon:'player',color:'#bc739d',tag:'A soundtrack for your space',url:'navi://player'},{id:'settings',name:'Settings',icon:'settings',color:'#71889d',tag:'Make this space yours',url:'navi://settings'},{id:'status',name:'NaviStatus',icon:'settings',color:'#78c9bf',tag:'Storage, connectivity and backend health',url:'navi://status'}];
const $=s=>document.querySelector(s), windows=new Map();let z=10,serial=0,focused=null,toastTimer;const minW=280,minH=230;
const appIcon=a=>{const marks={time:'navitime',notes:'navinotes',gallery:'naviphotos',photos:'naviphotos',tote:'navitote',camera:'navicamera'};return `<span class="app-icon" style="--app-color:${a.color||'#f1c89e'}">${marks[a.id]||marks[a.icon]?`<img src="icons/${marks[a.id]||marks[a.icon]}.svg" alt="">`:icon(a.icon)}</span>`};
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function load(key,fallback){try{return localStorage.getItem(key)||fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem(key,value);return true}catch{return false}}
function toast(text){$('#toast').textContent=text;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,3500)}
$('#launcher-toggle').innerHTML=icon('grid');$('#search-icon').innerHTML=icon('search');$('#system-icons').innerHTML=icon('volume');
$('#shortcuts').innerHTML='';
$('#dock-apps').innerHTML=apps.filter(a=>a.id!=='utility').map(a=>`<button class="dock-button" data-dock="${a.id}" title="${a.name}" aria-label="Open ${a.name}">${appIcon(a)}</button>`).join('');
function renderLauncher(){const q=$('#app-search').value.toLowerCase().trim(),filtered=apps.filter(a=>a.id!=='utility').filter(a=>(a.name+' '+a.tag).toLowerCase().includes(q));$('#app-grid').innerHTML=filtered.map(a=>`<button class="app-tile" data-open="${a.id}">${appIcon(a)}<span>${a.name}</span></button>`).join('');$('#no-results').hidden=!!filtered.length}
function toggleLauncher(force){const open=force??$('#launcher').hidden;$('#launcher').hidden=!open;$('#launcher-toggle').setAttribute('aria-expanded',String(open));if(open){$('#quick-panel').hidden=true;$('#system-toggle').setAttribute('aria-expanded','false');$('#app-search').value='';renderLauncher();$('#app-search').focus()}}
$('#launcher-toggle').onclick=()=>toggleLauncher();$('#app-search').oninput=renderLauncher;
$('#system-toggle').onclick=()=>{const open=$('#quick-panel').hidden;toggleLauncher(false);$('#quick-panel').hidden=!open;$('#system-toggle').setAttribute('aria-expanded',String(open))};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.launcher,.launcher-toggle'))toggleLauncher(false);if(!e.target.closest('.quick-panel,.system')){$('#quick-panel').hidden=true;$('#system-toggle').setAttribute('aria-expanded','false')}});
document.addEventListener('click',e=>{const open=e.target.closest('[data-open]');if(open){openApp(open.dataset.open);return}const dock=e.target.closest('[data-dock]');if(dock){const list=[...windows.values()].filter(w=>w.app.id===dock.dataset.dock);const w=list.at(-1);if(!w)openApp(dock.dataset.dock);else if(focused===w.id&&!w.el.hidden)minimize(w);else focusWindow(w)}});
function bounds(){return {w:innerWidth,h:innerHeight}}
function setRect(w,r){w.rect={...r};Object.assign(w.el.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'})}
function clampRect(r){const b=bounds(),width=Math.min(Math.max(minW,r.w),b.w),height=Math.min(Math.max(minH,r.h),b.h);return {x:Math.max(0,Math.min(r.x,b.w-width)),y:Math.max(0,Math.min(r.y,b.h-height)),w:width,h:height}}
function updateDock(){document.querySelectorAll('[data-dock]').forEach(el=>{const list=[...windows.values()].filter(w=>w.app.id===el.dataset.dock);el.classList.toggle('running',list.length>0);el.classList.toggle('active',list.some(w=>w.id===focused&&!w.el.hidden))})}
function focusWindow(w){w.el.hidden=false;focused=w.id;w.el.style.zIndex=++z;windows.forEach(v=>v.el.classList.toggle('focused',v===w));updateDock()}
function nextFocus(){const next=[...windows.values()].filter(w=>!w.el.hidden).sort((a,b)=>Number(b.el.style.zIndex)-Number(a.el.style.zIndex))[0];focused=null;if(next)focusWindow(next);else{windows.forEach(w=>w.el.classList.remove('focused'));updateDock()}}
function minimize(w){w.el.hidden=true;nextFocus();$('#launcher-toggle').focus()}
function closeWindow(w){cancelBrowser(w);w.el.remove();windows.delete(w.id);nextFocus();$('#launcher-toggle').focus()}
function maximize(w){w.tile=null;w.el.classList.remove("control-tiled");if(!w.max){w.restore={...w.rect};w.max=true;const b=bounds();setRect(w,{x:0,y:0,w:b.w,h:b.h})}else{w.max=false;setRect(w,clampRect(w.restore))}w.el.classList.toggle('maximized',w.max);const btn=w.el.querySelector('[data-action="maximize"]');btn.innerHTML=icon(w.max?'restore':'maximize');btn.setAttribute('aria-label',w.max?'Restore window':'Maximize window');btn.title=w.max?'Restore':'Maximize'}
function openApp(id){const app=apps.find(a=>a.id===id);if(!app)return;toggleLauncher(false);$('#quick-panel').hidden=true;$('#system-toggle').setAttribute('aria-expanded','false');const el=document.createElement('section');el.className='window';if(['code','pack','writer','player'].includes(app.id))el.classList.add('native-app-window');el.setAttribute('role','region');el.setAttribute('aria-label',app.name+' window');el.tabIndex=-1;const w={id:++serial,app,el,max:false,history:[app.url],index:0,mode:'text',request:0,controller:null};windows.set(w.id,w);
el.innerHTML=`<header class="titlebar"><span class="window-title">${appIcon(app)}<span>${app.name}</span><span class="badge"> / NaviOS</span></span><div class="window-controls"><button class="control" data-action="minimize" title="Minimize" aria-label="Minimize window">${icon('minus')}</button><button class="control" data-action="maximize" title="Maximize" aria-label="Maximize window">${icon('maximize')}</button><button class="control close" data-action="close" title="Close" aria-label="Close window">${icon('close')}</button></div></header><div class="toolbar"><button class="nav-button" data-action="back" aria-label="Back" title="Back">${icon('back')}</button><button class="nav-button" data-action="forward" aria-label="Forward" title="Forward">${icon('forward')}</button><button class="nav-button" data-action="refresh" aria-label="Reload page" title="Reload page">${icon('refresh')}</button><form class="address-form">${icon('lock')}<input class="address" aria-label="Address" spellcheck="false" autocomplete="off"></form><button class="nav-button" data-action="home" aria-label="Home" title="Home">${icon('grid')}</button></div><div class="browser-options"><span class="mode-caption">Navigator</span><button class="mode-toggle" role="switch" aria-checked="false" aria-label="Visual mode"><span class="text-label">Text</span><span class="visual-label">Visual</span></button><span class="mode-detail">Clean HTML, no media</span><button class="stop-load" title="Stop loading" aria-label="Stop loading" disabled>Stop</button></div><div class="viewport"></div><footer class="window-status"><span>Local workspace</span><span></span></footer>${['n','s','e','w','ne','nw','se','sw'].map(d=>`<div class="resize ${d}" data-resize="${d}" aria-hidden="true"></div>`).join('')}`;
$('#windows').append(el);const b=bounds(),offset=((serial-1)%5)*27;setRect(w,clampRect({x:Math.max(12,(b.w-850)/2)+offset,y:70+offset,w:850,h:560}));focusWindow(w);renderPage(w);el.focus({preventScroll:true});
el.addEventListener('pointerdown',()=>focusWindow(w));el.querySelector('.titlebar').addEventListener('dblclick',e=>{if(!e.target.closest('button,select'))maximize(w)});
el.querySelector('.titlebar').addEventListener('pointerdown',e=>{if(e.target.closest('button,select')||w.max)return;startGesture(e,w,'move')});el.querySelectorAll('[data-resize]').forEach(h=>h.addEventListener('pointerdown',e=>{if(!w.max)startGesture(e,w,h.dataset.resize)}));
el.addEventListener('click',e=>{const a=e.target.closest('[data-action]')?.dataset.action;if(a==='close')closeWindow(w);if(a==='minimize')minimize(w);if(a==='maximize')maximize(w);if(a==='back'&&w.index>0){w.index--;renderPage(w)}if(a==='forward'&&w.index<w.history.length-1){w.index++;renderPage(w)}if(a==='refresh'){renderPage(w)}if(a==='home')navigate(w,app.url);const link=e.target.closest('[data-route]');if(link)navigate(w,link.dataset.route)});
el.querySelector('.mode-toggle').onclick=()=>{w.mode=w.mode==='text'?'visual':'text';renderPage(w)};el.querySelector('.stop-load').onclick=()=>{cancelBrowser(w);w.el.querySelector('.viewport').innerHTML='<article class="page"><h2>Loading stopped.</h2><p>Press refresh to try again.</p></article>';browserStatus(w,'Stopped')};el.querySelector('form').onsubmit=e=>{e.preventDefault();const value=el.querySelector('.address').value.trim();if(value)navigate(w,value)};return w}
function startGesture(e,w,type){if(e.button!==0)return;w.tile=null;w.el.classList.remove('control-tiled');e.preventDefault();const target=e.currentTarget;target.setPointerCapture(e.pointerId);const start={px:e.clientX,py:e.clientY,...w.rect};const move=ev=>{const dx=ev.clientX-start.px,dy=ev.clientY-start.py,b=bounds();if(type==='move'){setRect(w,clampRect({x:start.x+dx,y:start.y+dy,w:start.w,h:start.h}));return}let left=start.x,top=start.y,right=start.x+start.w,bottom=start.y+start.h;if(type.includes('e'))right=Math.max(left+minW,Math.min(b.w,right+dx));if(type.includes('s'))bottom=Math.max(top+minH,Math.min(b.h,bottom+dy));if(type.includes('w'))left=Math.max(0,Math.min(right-minW,left+dx));if(type.includes('n'))top=Math.max(0,Math.min(bottom-minH,top+dy));setRect(w,{x:left,y:top,w:right-left,h:bottom-top})};const end=()=>{target.removeEventListener('pointermove',move);target.removeEventListener('pointerup',end);target.removeEventListener('pointercancel',end);target.removeEventListener('lostpointercapture',end)};target.addEventListener('pointermove',move);target.addEventListener('pointerup',end);target.addEventListener('pointercancel',end);target.addEventListener('lostpointercapture',end)}
function navigate(w,url){try{url=normalizeAddress(url)}catch(error){toast(error.message);return}if(w.history[w.index]===url){renderPage(w);return}w.history=w.history.slice(0,w.index+1);w.history.push(url);w.index++;renderPage(w)}
function renderPage(w){cancelBrowser(w);syncBrowserMode(w);const url=w.history[w.index],view=w.el.querySelector('.viewport');if(url==='navi://status'){w.el.classList.add('status-diagnostics-window');w.el.querySelector('.address').value=url;if(window.NaviDiagnostics?.render){window.NaviDiagnostics.render(view);return}view.innerHTML='<article class="page"><h2>NaviStatus is loading...</h2><p>Reload NaviOS once if this message remains visible.</p></article>';return}else{w.el.classList.remove('status-diagnostics-window')}w.el.querySelector('.address').value=url;w.el.querySelector('[data-action="back"]').disabled=w.index===0;w.el.querySelector('[data-action="forward"]').disabled=w.index===w.history.length-1;const route=url.toLowerCase().replace(/\/$/,'');let content='';
if(!route.startsWith('navi://')){loadExternal(w,url);return}
browserStatus(w,'Local workspace');
if(route==='navi://pack'){
  view.innerHTML='<iframe class="integrated-app-frame" src="apps/navipack/index.html?build=chunk1" title="NaviPack" loading="eager"></iframe>';
  view.scrollTop=0; browserStatus(w,'NaviPack / Foundation');
  const frame=view.querySelector('.integrated-app-frame');
  frame.addEventListener('load',()=>browserStatus(w,'NaviPack / Ready'),{once:true});
  frame.addEventListener('error',()=>{browserStatus(w,'NaviPack / Failed to load');toast('NaviPack could not be opened.')},{once:true});
  return;
}
if(route==='navi://code'){
  view.innerHTML='<iframe class="integrated-app-frame" src="apps/navicode/index.html?build=j1cm2" title="NaviCode" allow="clipboard-read; clipboard-write" loading="eager"></iframe>';
  view.scrollTop=0; browserStatus(w,'NaviCode / Local editor');
  const frame=view.querySelector('.integrated-app-frame');
  frame.addEventListener('load',()=>browserStatus(w,'NaviCode / Ready'),{once:true});
  frame.addEventListener('error',()=>{browserStatus(w,'NaviCode / Failed to load');toast('NaviCode could not be opened.')},{once:true});
  return;
}
if(route==='navi://writer'||route==='navi://player'){
  const isWriter=route==='navi://writer';
  const appName=isWriter?'NaviWriter':'NaviPlayer';
  const appPath=isWriter?'/apps/naviwriter/index.html?build=c14':'/apps/naviplayer/index.html?build=playlistfix8';
  view.innerHTML=`<iframe class="integrated-app-frame" src="${appPath}" title="${appName}" allow="clipboard-read; clipboard-write; fullscreen; autoplay" loading="eager"></iframe>`;
  view.scrollTop=0;
  browserStatus(w,`${appName} / Integrated app`);
  const frame=view.querySelector('.integrated-app-frame');
  frame.addEventListener('load',()=>browserStatus(w,`${appName} / Ready`),{once:true});
  frame.addEventListener('error',()=>{browserStatus(w,`${appName} / Failed to load`);toast(`${appName} could not be opened.`)},{once:true});
  return;
}
if(route==='navi://home'){content=`<div class="eyebrow">Navigator / Start page</div><h2>Where shall we go?</h2><p>Type a website address above, then choose Text or Visual. Each window keeps its own mode and navigation history.</p><div class="hero"><span class="pill">Built for your next idea</span><h3 style="margin-top:16px">Two ways to explore the web.</h3><p>Text Mode keeps headings, paragraphs, lists, tables, and links. Visual Mode shows a read-only styled snapshot. Both modes use the server proxy; only configured HTTPS destinations are permitted.</p></div><button class="primary" data-route="https://example.com/">Try example.com through the proxy</button><div class="cards" style="margin-top:16px">${apps.filter(a=>a.id!=='browser').map(a=>`<button class="card" data-route="${a.url}">${appIcon(a)}<strong>${a.name}</strong><p>${a.tag}</p></button>`).join('')}</div>`}
else if(route==='navi://files'){content=`<div class="eyebrow">Files / Preview</div><h2>A home for your things.</h2><p>These are illustrative entries, not files from your device. File import and storage are reserved for a later phase.</p>${[['notes','Welcome to NaviOS','A quick tour of your desktop'],['writer','Story ideas','Your next big idea lives here'],['player','Workspace playlist','A little background inspiration']].map(([i,n,d])=>`<div class="file-row">${icon(i)}<div><strong>${n}</strong><small>${d}</small></div><span class="pill">Demo</span></div>`).join('')}`}
else if(route==='navi://notes'){content=`<div class="eyebrow">Notes / Scratchpad</div><h2>Before the thought escapes.</h2><p>A simple local scratchpad. Saved in this browser when local storage is available.</p><textarea class="note" aria-label="Your notes" placeholder="An idea, a sentence, a slightly delusional operating system…"></textarea><p class="save-status" role="status">Ready to write.</p>`}
else if(route==='navi://settings'){content=`<div class="eyebrow">Settings / Personalization</div><h2>Make yourself at home.</h2><p>A few small touches for your workspace.</p><div class="settings-row"><div>Proxy access token<small>Required when the server has PROXY_TOKEN set. Kept in memory only.</small></div><input class="proxy-token" type="password" autocomplete="off" aria-label="Proxy access token" placeholder="Server access token"></div><div class="settings-row"><div>Accent color<small>Highlights, focus rings, and primary buttons</small></div><div class="swatches">${['#a99bff','#78c9bf','#e5ad86','#8ab6ef'].map(c=>`<button class="swatch" style="--swatch:${c}" data-color="${c}" aria-label="${({'#a99bff':'Lavender','#78c9bf':'Mint','#e5ad86':'Peach','#8ab6ef':'Blue'})[c]} accent" aria-pressed="${load('navios-accent','#a99bff')===c}"></button>`).join('')}</div></div><div class="settings-row"><div>24-hour clock<small>Use 24-hour time in the dock</small></div><input type="checkbox" class="clock-format" aria-label="24-hour clock" ${load('navios-24h','false')==='true'?'checked':''}></div><div class="settings-row"><div>Reduce motion<small>Disable shell animations</small></div><input type="checkbox" class="motion-setting" aria-label="Reduce motion" ${load('navios-motion','false')==='true'?'checked':''}></div><div class="hero"><h3>NaviOS · Phase three</h3><p>HTML, CSS, and vanilla JavaScript. Text and Visual browser modes, plus your local workspace. A bounded, allowlisted read-only proxy is connected. Accounts and existing Navi app integrations are not included.</p></div>`}
else if(route==='navi://writer'||route==='navi://player'){const a=apps.find(a=>a.url===route);content=`<div class="eyebrow">${a.name} / App placeholder</div><h2>${a.tag}.</h2><div class="hero">${appIcon(a)}<h3 style="margin-top:18px">Your ${a.name} window is ready.</h3><p>This is a shell placeholder, not the existing ${a.name} app. The real app can be connected in a later phase without changing the desktop window framework.</p><span class="pill">Integration comes later</span></div><button class="primary" data-route="navi://home">Back to start page</button>`}
else{content=`<div class="eyebrow">Navigator / Address preview</div><h2>This local page does not exist.</h2><p>You entered <strong>${escapeHTML(url)}</strong>.</p><div class="hero"><h3>Unknown workspace address.</h3><p>Use the home button to return to your workspace, or enter an HTTP or HTTPS website address.</p><span class="pill">Local route not found</span></div><button class="primary" data-route="navi://home">Go to start page</button>`}
view.innerHTML=`<article class="page">${content}</article>`;view.scrollTop=0;
const note=view.querySelector('.note');if(note){note.value=load('navios-notes','');note.oninput=()=>{const ok=save('navios-notes',note.value);view.querySelector('.save-status').textContent=ok?'Saved locally in this browser.':'Storage unavailable. Keep a copy before closing.';document.querySelectorAll('.note').forEach(n=>{if(n!==note)n.value=note.value})}}
view.querySelectorAll('[data-color]').forEach(btn=>btn.onclick=()=>{save('navios-accent',btn.dataset.color);document.documentElement.style.setProperty('--accent',btn.dataset.color);document.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.color===btn.dataset.color)))});
const tokenInput=view.querySelector('.proxy-token');if(tokenInput){tokenInput.value=proxyAccessToken;tokenInput.oninput=()=>{proxyAccessToken=tokenInput.value;document.querySelectorAll('.proxy-token').forEach(t=>{if(t!==tokenInput)t.value=proxyAccessToken})}}
const format=view.querySelector('.clock-format');if(format)format.onchange=()=>{save('navios-24h',String(format.checked));document.querySelectorAll('.clock-format').forEach(c=>c.checked=format.checked);tick()};const motion=view.querySelector('.motion-setting');if(motion)motion.onchange=()=>{save('navios-motion',String(motion.checked));document.body.classList.toggle('reduced',motion.checked);document.querySelectorAll('.motion-setting').forEach(c=>c.checked=motion.checked)};
}
function tick(){const now=new Date(),h24=load('navios-24h','false')==='true';$('#clock').textContent=now.toLocaleTimeString([],{hour:'numeric',minute:'2-digit',hour12:!h24});$('#clock').dateTime=now.toISOString();$('#date').textContent=now.toLocaleDateString([],{month:'short',day:'numeric'});$('#full-date').textContent=now.toLocaleDateString([],{weekday:'long',month:'short',day:'numeric'})}tick();setInterval(tick,1000);
document.documentElement.style.setProperty('--accent',load('navios-accent','#a99bff'));document.body.classList.toggle('reduced',load('navios-motion','false')==='true');
window.addEventListener('resize',()=>windows.forEach(w=>{if(w.max){const b=bounds();setRect(w,{x:0,y:0,w:b.w,h:b.h})}else setRect(w,clampRect(w.rect))}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const wasOpen=!$('#launcher').hidden;toggleLauncher(false);$('#quick-panel').hidden=true;$('#system-toggle').setAttribute('aria-expanded','false');if(wasOpen)$('#launcher-toggle').focus()}if(e.altKey&&e.key.toLowerCase()==='l'){e.preventDefault();toggleLauncher()}if(e.altKey&&e.key.toLowerCase()==='n'){e.preventDefault();openApp('browser')}if(e.altKey&&e.key==='F4'&&focused){e.preventDefault();closeWindow(windows.get(focused))}});

// Phase two: direct fetching and sandboxed visual browsing. No third-party proxy.
function normalizeAddress(value){
 const input=String(value).trim();
 if(/^navi:\/\//i.test(input))return input;
 let u;try{u=new URL(/^[a-z][a-z\d+.-]*:/i.test(input)?input:'https://'+input)}catch{throw new Error('Enter a valid website address.')}
 if(!['https:','http:'].includes(u.protocol))throw new Error('Only HTTP and HTTPS website addresses are supported.');
 if(u.username||u.password)throw new Error('Addresses containing login credentials are not supported.');
 return u.href;
}
function browserStatus(w,text){const el=w.el.querySelector('.window-status span');if(el)el.textContent=text}
function cancelBrowser(w){w.request++;if(w.controller){w.controller.abort();w.controller=null}clearTimeout(w.loadTimer);w.el.querySelector('.stop-load')?.setAttribute('disabled','')}
function syncBrowserMode(w){const visual=w.mode==='visual';const button=w.el.querySelector('.mode-toggle');button.setAttribute('aria-checked',String(visual));w.el.querySelector('.mode-detail').textContent=visual?'Read-only visual snapshot':'Clean HTML, no media'}
function externalLink(url){const a=document.createElement('a');a.className='external-link';a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Open in real browser';return a}
function browserError(w,title,message,url){const view=w.el.querySelector('.viewport');view.replaceChildren();const page=document.createElement('article');page.className='page';const h=document.createElement('h2');h.textContent=title;const text=document.createElement('p');text.textContent=message;page.append(h,text,externalLink(url));view.append(page);browserStatus(w,title);w.el.querySelector('.stop-load').disabled=true}
async function readLimited(response,signal){
 const limit=2*1024*1024;
 if(Number(response.headers.get('content-length'))>limit)throw new Error('This document exceeds the 2 MiB Text Mode limit.');
 const reader=response.body?.getReader();if(!reader)throw new Error('Streaming responses are required for bounded Text Mode downloads.');
 const decoder=new TextDecoder();let text='',size=0;
 try{while(true){if(signal.aborted)throw new DOMException('Aborted','AbortError');const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();throw new Error('This document exceeds the 2 MiB Text Mode limit.')}text+=decoder.decode(value,{stream:true})}text+=decoder.decode();return text}finally{reader.releaseLock()}
}
// Parse in an inert template, then construct NEW nodes from an allowlist.
// Never insert fetched markup, attributes, CSS, or scripts into the live document.
function parseTextHTML(html,baseURL){
 const template=document.createElement('template');template.innerHTML=html;
 const source=template.content;
 const title=source.querySelector('title')?.textContent.trim()||new URL(baseURL).hostname;
 const forbidden=new Set(['SCRIPT','STYLE','IMG','PICTURE','SOURCE','VIDEO','AUDIO','IFRAME','FRAME','FRAMESET','OBJECT','EMBED','SVG','MATH','CANVAS','LINK','META','BASE','HEAD','TITLE','NOSCRIPT','TEMPLATE','INPUT','BUTTON','SELECT','TEXTAREA','OPTION']);
 const allowed=new Set(['H1','H2','H3','H4','H5','H6','P','DIV','SECTION','ARTICLE','MAIN','HEADER','FOOTER','NAV','ASIDE','SPAN','BR','HR','STRONG','B','EM','I','U','S','SMALL','SUB','SUP','UL','OL','LI','DL','DT','DD','BLOCKQUOTE','PRE','CODE','TABLE','THEAD','TBODY','TFOOT','TR','TH','TD','CAPTION','FIGCAPTION','A','ABBR','TIME','DETAILS','SUMMARY']);
 let count=0;
 function copy(node,depth=0){
  if(++count>40000||depth>100)throw new Error('This document is too complex for Text Mode.');
  if(node.nodeType===Node.TEXT_NODE)return document.createTextNode(node.textContent);
  if(node.nodeType!==Node.ELEMENT_NODE)return null;
  if(forbidden.has(node.tagName)||node.hasAttribute('hidden')||node.getAttribute('aria-hidden')==='true'||/display\s*:\s*none|visibility\s*:\s*hidden/i.test(node.getAttribute('style')||''))return null;
  const out=allowed.has(node.tagName)?document.createElement(node.tagName.toLowerCase()):document.createDocumentFragment();
  if(node.tagName==='A'){
   try{const url=new URL(node.getAttribute('href')||'',baseURL);if(['http:','https:'].includes(url.protocol)&&!url.username&&!url.password&&node.hasAttribute('href')){out.href=url.href;out.dataset.readerLink='true'}}catch{}
  }
  for(const child of node.childNodes){const clean=copy(child,depth+1);if(clean)out.append(clean)}
  return out;
 }
 const result=document.createDocumentFragment();
 for(const node of source.childNodes){const clean=copy(node);if(clean)result.append(clean)}
 return {title,content:result};
}
async function loadExternal(w,url){
 const view=w.el.querySelector('.viewport'),token=w.request;
 if(location.protocol==='file:'){browserError(w,'Proxy API unavailable from a local file.','Use the hosted NaviOS app with its authorized server API. Static hosting alone does not provide /api/proxy.',url);return}
 const controller=new AbortController();w.controller=controller;w.el.querySelector('.stop-load').disabled=false;
 view.innerHTML='<article class="page"><div class="eyebrow">Server proxy</div><h2>Fetching the page...</h2><p>Only allowlisted HTTPS destinations are fetched. Visual Mode is a read-only snapshot.</p></article>';
 browserStatus(w,'Fetching through proxy');let timedOut=false;w.loadTimer=setTimeout(()=>{timedOut=true;controller.abort()},15000);
 try{
  const q=new URLSearchParams({url,mode:w.mode});const headers={Accept:'application/json'};if(proxyAccessToken)headers['X-NaviOS-Token']=proxyAccessToken;
  await window.NaviBackends?.ready;if(window.NaviBackends?.profile('snapshot'))delete headers['X-NaviOS-Token'];if(window.NaviBackends?.secret('snapshot'))headers['X-NaviOS-Token']=NaviBackends.secret('snapshot');const response=await fetch(NaviNetwork.requestURL(url,w.mode,!!w.private),{signal:controller.signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',headers});
  const data=await NaviNetwork.json(response,controller.signal);if(w.request!==token)return;
  if(!response.ok)throw new Error(data.error||'Proxy returned HTTP '+response.status+'.');
  if(typeof data.html!=='string'||typeof data.url!=='string')throw new Error('Invalid proxy response.');
  const finalURL=normalizeAddress(data.url);if(window.BrowserHandoff?.gate(w,finalURL))return;
  if(w.mode==='visual'){
   const container=document.createElement('div');container.className='external-view';const notice=document.createElement('div');notice.className='frame-notice';const text=document.createElement('span');text.textContent='Read-only snapshot: website scripts, forms, and login disabled. Snapshot links stay inside the read-only frame; shell history is not synchronized. Refresh renews expiring asset links.';notice.append(text,externalLink(finalURL));
   const frame=document.createElement('iframe');frame.className='visual-frame';frame.title='Read-only snapshot: '+finalURL;frame.referrerPolicy='no-referrer';frame.setAttribute('sandbox','');frame.setAttribute('allow',"camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'");frame.srcdoc=window.NavigatorTabs?NavigatorTabs.protectHTML(data.html,finalURL,w):data.html;container.append(notice,frame);view.replaceChildren(container);browserStatus(w,'Visual snapshot received | '+new URL(finalURL).hostname);return;
  }
  const parsed=data.contentType==='text/plain'?{title:new URL(finalURL).hostname,content:document.createTextNode(data.html)}:parseTextHTML(data.html,finalURL);
  const meta=document.createElement('div');meta.className='reader-meta';const heading=document.createElement('strong');heading.textContent=parsed.title;const detail=document.createElement('div');detail.textContent='Text Mode | '+finalURL+' | server-fetched; scripts, styles, media, and forms removed';meta.append(heading,detail,externalLink(finalURL));
  const article=document.createElement(data.contentType==='text/plain'?'pre':'article');article.className='reader';article.append(parsed.content);
  article.addEventListener('click',e=>{const a=e.target.closest('a[data-reader-link]');if(!a)return;e.preventDefault();if(e.ctrlKey||e.metaKey){const next=openApp('browser');next.mode='text';navigate(next,a.href)}else navigate(w,a.href)});
  view.replaceChildren(meta,article);view.scrollTop=0;browserStatus(w,'Text loaded via proxy | '+new URL(finalURL).hostname);
 }catch(e){if(w.request!==token)return;browserError(w,timedOut?'The request timed out.':'Proxy could not load this page.',e.name==='AbortError'?'Request cancelled.':e instanceof TypeError?'The local proxy is unavailable. Start the server and check its configuration.':e.message,url)}
 finally{if(w.request===token){clearTimeout(w.loadTimer);controller.abort();w.controller=null;w.el.querySelector('.stop-load').disabled=true}}
}
renderLauncher();

window.openApp=openApp;
