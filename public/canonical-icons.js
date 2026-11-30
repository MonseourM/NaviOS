/* Canonical first-party shell icons. Does not alter website favicons. */
(()=>{'use strict';const marks={time:'navitime',notes:'navinotes',gallery:'naviphotos',photos:'naviphotos',tote:'navitote',camera:'navicamera',navipack:'navipack',pack:'navipack'};
function repair(root,id){const name=marks[id];if(!name)return;for(const box of root.querySelectorAll('.app-icon')){const url='icons/'+name+'.svg';if(box.children.length===1&&box.firstElementChild?.getAttribute('src')===url)continue;const img=document.createElement('img');img.src=url;img.alt='';box.replaceChildren(img)}}
function render(){for(const w of windows.values()){const header=w.el.querySelector(':scope > .titlebar, :scope > .window-header');if(header)repair(header,w.app.id)}for(const b of document.querySelectorAll('[data-dock],[data-open]'))repair(b,b.dataset.dock||b.dataset.open)}
let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;render()})}).observe(document.body,{childList:true,subtree:true});render();
})();
