import{get,set}from'./storage.js';const KEY='workspace-metadata',ACTIVITY='activity-log';
const blank=()=>({id:crypto.randomUUID(),name:'Untitled workspace',createdAt:Date.now(),updatedAt:Date.now(),projectLoaded:false,source:null,fileCount:0,totalBytes:0,stage:'foundation'});
export async function loadWorkspace(){return await get(KEY,null)}
export async function ensureWorkspace(){let w=await loadWorkspace();if(!w){w=blank();await set(KEY,w);await log('Foundation workspace created')}return w}
export async function saveWorkspace(w){w={...w,updatedAt:Date.now()};await set(KEY,w);return w}
export async function renameWorkspace(w,name){return saveWorkspace({...w,name:String(name).trim().slice(0,100)||w.name})}
export async function loadActivity(){return await get(ACTIVITY,[])}
export async function log(message){const list=await loadActivity();list.unshift({id:crypto.randomUUID(),time:Date.now(),message});await set(ACTIVITY,list.slice(0,50));return list}
