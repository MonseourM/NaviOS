import {state} from './state.js';
import {loadEntries,mediaTypeForFile} from './library.js';
import {createMedia} from './metadata.js';
import {refreshNaviOSLibrary} from './ui.js';
import {playDirect,stopPlayback} from './playback.js';
const bridge=window.NaviSpaceBridge;
const adapter={
 async importFiles(data){if(window.parent.AccountPolicies)await window.parent.AccountPolicies.upload("player",data.files.map(x=>x.file));const files=(data.files||[]).filter(x=>x.file instanceof Blob);const entries=files.map(x=>({...x,file:new File([x.file],x.name,{type:x.type||x.file.type,lastModified:x.modified||Date.now()})})).filter(x=>mediaTypeForFile(x.file));if(!entries.length)throw Error('No supported audio/video files were selected.');
 await loadEntries(entries,async entry=>{const relativePath='NaviOS/'+entry.id+'/'+entry.name;const item=await createMedia(entry.file,relativePath,mediaTypeForFile(entry.file));item.key='navios:'+entry.id;item.naviosId=entry.id;item.naviosName=entry.name;item.source='file';item.handle={getFile:async()=>{const x=await bridge.request('read-file',{id:entry.id});return new File([x.file],x.name,{type:x.type,lastModified:x.modified})}};return item});refreshNaviOSLibrary();
 if(data.play&&state.lastImport?.[0])playDirect(state.lastImport[0]);return {imported:entries.map(x=>x.id),count:entries.length};},
 async exportFile(){const items=state.queue.length?state.queue:state.library;const lines=['#EXTM3U','# NaviOS media references; reopen in NaviOS to resolve local IDs'];for(const item of items){lines.push('#EXTINF:-1,'+String(item.title||item.name||'Media').replace(/[\r\n]/g,' '));if(item.naviosId)lines.push('navi://file/'+encodeURIComponent(item.naviosId));else if(item.url)lines.push(item.url);else lines.push(String(item.path||item.relativePath||item.name||''))}return {blob:new Blob([lines.join('\n')+'\n'],{type:'audio/x-mpegurl'}),name:'NaviPlayer-queue.m3u',kind:'playlist'}},
 async flush(){stopPlayback();return {stopped:true}},
 async stats(){return {version:'12.16.0',database:'ndlite-v8-data',media:state.library.length,queue:state.queue.length}}
};
window.NaviSpacePlayerAdapter=adapter;if(bridge)bridge.register(adapter);
