import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const root=path.resolve(import.meta.dirname,'../..');
const source=await fs.readFile(path.join(root,'public/apps/naviplayer/js/data-export/playlist-export.js'),'utf8');
const temp=await fs.mkdtemp(path.join(os.tmpdir(),'naviplayer-export-'));
await fs.writeFile(path.join(temp,'state.mjs'),"export const state={playlists:[],library:[],byKey:new Map()}; export const stableMediaKey=x=>typeof x==='string'?x:x?.key||'';");
await fs.writeFile(path.join(temp,'playlists.mjs'),"export function serializePlaylist(p){let s='#EXTM3U\\n';for(const x of p._resolved||[])s+=`#EXTINF:-1,${x.title}\\n${x.path}\\n`;for(const x of p.streams||[])s+=`#EXTINF:-1,${x.title}\\n${x.url}\\n`;return s;}");
await fs.writeFile(path.join(temp,'module.mjs'),source.replaceAll("../state.js","./state.mjs").replace("../playlists.js","./playlists.mjs"));
const mod=await import(pathToFileURL(path.join(temp,'module.mjs')));
const now=new Date('2026-11-21T18:00:00Z');
let result=mod.buildPlaylistExport([],{now,appVersion:'test'});
assert.equal(result.manifest.playlistCount,0);assert.equal(result.files.length,2);assert.equal(result.filename,'NaviPlayer Playlists 2026-11-21.zip');
const playlists=[
 {id:'1',name:'Favorites',trackKeys:[],paths:[],streams:[],tags:[],playback:{}},
 {id:'2',name:'Favorites',trackKeys:[],paths:[],streams:[],tags:[],playback:{}},
 {id:'3',name:'Bad:/Name?*',trackKeys:[],paths:['Missing/曲 🎵.mp3'],streams:[{title:'Radio',url:'https://example.test/live.m3u8'}],tags:['mix'],playback:{shuffle:true}},
 {id:'4',name:'Cafe\u0301',trackKeys:[],paths:[],streams:[],tags:[],playback:{}},
];
result=mod.buildPlaylistExport(playlists,{now,appVersion:'test'});
assert.deepEqual(result.manifest.playlists.map(x=>x.filename),['Favorites.m3u8','Favorites (2).m3u8','Bad__Name__.m3u8','Café.m3u8']);
const third=result.manifest.playlists[2];assert.deepEqual(third.unresolvedPaths,['Missing/曲 🎵.mp3']);assert.equal(third.remoteStreams[0].url,'https://example.test/live.m3u8');
const thirdFile=result.files.find(x=>x.name==='playlists/Bad__Name__.m3u8').data;assert.match(thirdFile,/^#EXTM3U/);assert.match(thirdFile,/Missing\/曲 🎵\.mp3/);assert.match(thirdFile,/https:\/\/example\.test\/live\.m3u8/);
const many=Array.from({length:3000},(_,i)=>({id:String(i),name:`List ${i}`,trackKeys:[],paths:[],streams:[],tags:[],playback:{}}));
assert.equal(mod.buildPlaylistExport(many,{now}).manifest.playlistCount,3000);
const blob=mod.createZip(result.files,{date:now});const bytes=new Uint8Array(await blob.arrayBuffer());assert.equal(new DataView(bytes.buffer).getUint32(0,true),0x04034b50);assert.equal(new DataView(bytes.buffer).getUint32(bytes.length-22,true),0x06054b50);
console.log('PASS: NaviPlayer Stage 1 playlist export tests');
