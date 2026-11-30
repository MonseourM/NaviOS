(()=>{'use strict';

let syncQueue=Promise.resolve();async function updateShared(source,items){const appsOnly=items.filter(p=>p.app);const old=await NaviUtil.prefs.get('shared-app-pins-v1')||[];const merged=[...old.filter(p=>!p.app),...appsOnly];await NaviUtil.prefs.set('shared-app-pins-v1',merged);if(source==='tote')await WorkspaceRefinements.setSharedApps(appsOnly);for(const state of TotePro.mounted.values())await TotePins.paint(state.root)}
window.SharedPins={fromTote(items){syncQueue=syncQueue.catch(()=>{}).then(()=>updateShared('tote',items));return syncQueue},fromDock(items){syncQueue=syncQueue.catch(()=>{}).then(()=>updateShared('dock',items));return syncQueue}};
Promise.all([WorkspaceRefinements.ready,TotePins.ready]).then(async()=>{const saved=await NaviUtil.prefs.get('shared-app-pins-v1');if(saved){await WorkspaceRefinements.setSharedApps(saved)}else{const union=[...TotePins.items()];for(const p of WorkspaceRefinements.pins())if(p.app&&!union.some(x=>x.app===p.app))union.push(p);await NaviUtil.prefs.set('shared-app-pins-v1',union);await WorkspaceRefinements.setSharedApps(union)}});
function enhanceSettings(){}
function bookmarks(w){if(!w.tabs)return;const compact=w.el.clientWidth<680||w.el.hidden;w.el.classList.toggle('compact-bookmarks',compact);let b=w.el.querySelector('[data-compact-bookmarks]');if(!b){b=document.createElement('button');b.dataset.compactBookmarks='';b.textContent='Bookmarks';b.title='Open bookmark library';b.onclick=()=>navigate(w,'navi://bookmarks');w.el.querySelector(':scope>.toolbar')?.append(b)}b.hidden=!compact}
new MutationObserver(rs=>{if(rs.some(r=>r.addedNodes.length))enhanceSettings()}).observe(document.querySelector('#windows'),{childList:true,subtree:true});setInterval(()=>{for(const w of windows.values())bookmarks(w)},400);
// Always remove floating menus when their source window is minimized or hidden.
const baseNavigate=window.navigate;window.navigate=function(w,url){const route=String(url).match(/^navi:\/\/([^/]+)/)?.[1];const map={camera:'camera',writer:'writer',player:'player',files:'files',notes:'notes',photos:'gallery',gallery:'gallery',tote:'tote'};if(map[route])AccountPolicies.allowApp(map[route]);return baseNavigate(w,url)};
const min=window.minimize;window.minimize=function(w){document.querySelectorAll('.final-bookmark-menu,.next-snap-menu').forEach(e=>e.remove());const r=min(w);bookmarks(w);return r};
window.addEventListener('resize',()=>{for(const w of windows.values())bookmarks(w)});
// Respect no-lock policy for automatic lock entry points, but retain sign-out and account switching.
const oldLock=ControlSecurity.lock;ControlSecurity.lock=function(...args){if(NaviAccounts.isAuthenticated()&&NaviAccounts.current().policy?.allowLock===false)return;return oldLock.apply(this,args)};
})();
