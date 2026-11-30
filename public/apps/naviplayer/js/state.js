import { loadSetting, saveSetting, hasSetting, removeSetting, readPersistenceSnapshot, writePersistenceSnapshot, readUserData, writeUserData, migrateLocalToIndexedDB } from './storage.js';

export function emptyIndexes() {
  return {
    path: new Map(),
    pathNoExtension: new Map(),
    file: new Map(),
    base: new Map(),
    metadata: new Map(),
  };
}

const PLAYLISTS_LOCAL_PRESENT=hasSetting('playlists');
let playlistPersistence=loadSetting('playlistPersistence',{revision:0,updatedAt:0,deleted:{}});
if(!playlistPersistence||typeof playlistPersistence!=='object')playlistPersistence={revision:0,updatedAt:0,deleted:{}};
playlistPersistence.deleted=playlistPersistence.deleted&&typeof playlistPersistence.deleted==='object'?playlistPersistence.deleted:{};
const playlistIdentity=(playlist,index=-1)=>String(playlist?.id||`legacy:${playlist?.name||'playlist'}:${playlist?.createdAt||''}:${index}`);
const withoutDeleted=(items=[])=>Array.isArray(items)?items.filter((item,index)=>!playlistPersistence.deleted[playlistIdentity(item,index)]):[];
const hashText=value=>{let hash=2166136261;for(const char of String(value)){hash^=char.charCodeAt(0);hash=Math.imul(hash,16777619)}return (hash>>>0).toString(36)};
const normalizePlaylists=(items=[])=>withoutDeleted(items).map((playlist,index)=>{if(!playlist||typeof playlist!=='object')return null;if(!playlist.id)playlist.id=`legacy-${hashText(`${playlist.name||'playlist'}|${playlist.createdAt||''}|${index}|${(playlist.keys||[]).join(',')}|${(playlist.paths||[]).join(',')}`)}`;return playlist}).filter(Boolean);

export const state = {
  library: [],
  byKey: new Map(),
  indexes: emptyIndexes(),
  collections: { albums: [], artists: [], genres: [], shows: [] },
  playlists: normalizePlaylists(loadSetting('playlists', [])),
  likedMedia: new Set(loadSetting('likedMedia', [])),
  likedEntities: new Set(loadSetting('likedEntities', [])),
  watchState: loadSetting('watchState', {}),
  metadataOverrides: loadSetting('metadataOverrides', {}),
  baseMetadata: loadSetting('baseMetadata', {}),
  captionLyrics: loadSetting('captionLyrics', { captions: {}, lyrics: {} }),
  playbackIssues: loadSetting('playbackIssues', []),
  side: 'all',
  browseHistory: [],
  browseHistoryIndex: -1,
  selectedSeason: null,
  collectionBrowse: false,
  libraryLayout: (()=>{const saved=loadSetting('libraryLayout',{});const legacy=loadSetting('collectionViewMode','standard');return{mode:saved.mode||(['icons','cards'].includes(legacy)?'icons':'rows'),icons:{columns:Math.min(8,Math.max(1,Number(saved.icons?.columns)||4)),titleLines:Number(saved.icons?.titleLines)||2,metadata:saved.icons?.metadata||'detailed',actions:saved.icons?.actions||'always'},rows:{columns:Math.min(8,Math.max(1,Number(saved.rows?.columns)||1)),height:saved.rows?.height||'standard',artwork:saved.rows?.artwork||'medium',metadataLines:Number(saved.rows?.metadataLines)||2,actions:saved.rows?.actions||'always'}};})(),
  collectionViewMode: 'rows',
  entityViewMode: 'standard',
  mediaViewMode: 'standard',
  metadataSubtab: 'details',
  listeningHistory: loadSetting('listeningHistory',[]),
  view: 'tracks',
  selected: null,
  lastImport: [],
  queue: [],
  queueIndex: -1,
  search:'',
  searchDocuments:[],
  searchVersion:0,
  mediaFilter: 'all',
  libraryFilter: 'all',
  sortMode: 'default',
  pinnedCollections: new Set(loadSetting('pinnedCollections', [])),
  contextTab: 'queue',
  opened: null,
  inspected: null,
  selection: { active: false, keys: new Set() },
  sleepTimer: { mode: 'off', deadline: 0, fade: false },
  fileAccess: { supported: false, status: 'unavailable', folderName: '', message: '' },
  objectUrl: null,
  hls: null,
  renderedRows: [],
  contextItem: null,
  settings: {
    shuffle: false,
    shuffleMode: 'smart',
    transitionFadeMs: 1200,
    autoplayQueued: false,
    metadataScanQuality: 'standard',
    repeat: 'all',
    volume: 1,
    volumeBoost: 1,
    volumeLeveling: 'off',
    dark: false,
    compact: false,
    colorMode: 'system',
    density: 'comfortable',
    compactRows: false,
    tvMode: false,
    themePreset: 'purple',
    customAccent: '#8b5cf6',
    aesthetic: 'default',
    wallpaper: '',
    wallpaperBlur: 8,
    wallpaperBrightness: 75,
    wallpaperTint: 30,
    showBranding: true,
    panelOpacity: 96,
    libraryOpacity: 96,
    contextOpacity: 96,
    navigationOpacity: 96,
    menuOpacity: 98,
    windowOpacity: 98,
    cardOpacity: 96,
    rowOpacity: 96,
    queueOpacity: 96,
    statusOpacity: 98,
    footerOpacity: 98,
    controlOpacity: 100,
    dockOpacity: 96,
    rightWidth: 400,
    workspaceLayout: 'automatic',
    resolvedWorkspaceLayout: 'desktop',
    compactContextWidth: 340,
    compactFooter: true,
    browseContextCollapsed: false,
    browseContextWidth: 300,
    playbackLibraryOpen: false,
    playbackContextCollapsed: false,
    queueFollowCurrent: true,
    workspaceRailAutohide: false,
    footerVolumeHover: true,
    audioBalance: 0,
    eqPreset: 'flat',
    eqBands: [0,0,0,0,0,0,0,0,0,0],
    smartQueueProfile: {artistGap:3,albumGap:2,recentGap:20,preferLiked:false,preferUnplayed:false,sequentialEpisodes:true},
    resumeLastSession: true,
    playbackContextWidth: 380,
    playbackAutoActivateVideo: false,
    mobilePage: 'library',
    mobileDefaultPage: 'library',
    mobileMiniPlayer: true,
    mobileAutoOpenVideo: true,
    toolWindowX: 80,
    toolWindowY: 80,
    toolWindows: {},
    alwaysCenterToolWindows: true,
    rememberToolWindowPositions: false,
    remember: true,
    exportExtension: 'm3u8',
    ...loadSetting('settings', {}),
  },
};

const PERSISTENCE_SCHEMA=3;const HEAVY_KEYS=['metadataOverrides','baseMetadata','captionLyrics','listeningHistory'];let snapshotTimer=0;
const objectSize=value=>Array.isArray(value)?value.length:value&&typeof value==='object'?Object.keys(value).length:0;
function compactSettings(){const settings={...state.settings};delete settings.wallpaper;return settings;}function persistencePayload(){return{schema:PERSISTENCE_SCHEMA,updatedAt:Date.now(),settings:compactSettings(),libraryLayout:state.libraryLayout,playlists:state.playlists,playlistPersistence,likedMedia:[...state.likedMedia],likedEntities:[...state.likedEntities],watchState:state.watchState,metadataOverrides:state.metadataOverrides,baseMetadata:state.baseMetadata,captionLyrics:state.captionLyrics,playbackIssues:state.playbackIssues,pinnedCollections:[...state.pinnedCollections],listeningHistory:state.listeningHistory};}
export function schedulePersistenceSnapshot(){clearTimeout(snapshotTimer);snapshotTimer=setTimeout(()=>writePersistenceSnapshot('user-state',persistencePayload()).catch(error=>console.warn('Unable to mirror NaviPlayer state.',error)),120);}
export async function flushPersistenceSnapshot(){clearTimeout(snapshotTimer);snapshotTimer=0;await writePersistenceSnapshot('user-state',persistencePayload());}
export async function restorePersistenceSnapshot(){const snapshot=await readPersistenceSnapshot('user-state');if(!snapshot||snapshot.schema<1)return{restored:false};const restoreArray=(current,saved)=>Array.isArray(saved)&&saved.length>current.length?saved:current,restoreObject=(current,saved)=>saved&&typeof saved==='object'&&objectSize(saved)>objectSize(current)?saved:current;
 const savedPlaylistMeta=snapshot.playlistPersistence&&typeof snapshot.playlistPersistence==='object'?snapshot.playlistPersistence:{revision:0,updatedAt:0,deleted:{}};
 const localRevision=Number(playlistPersistence.revision)||0,savedRevision=Number(savedPlaylistMeta.revision)||0;
 if(!PLAYLISTS_LOCAL_PRESENT||savedRevision>localRevision){playlistPersistence={revision:savedRevision,updatedAt:Number(savedPlaylistMeta.updatedAt)||0,deleted:{...playlistPersistence.deleted,...(savedPlaylistMeta.deleted||{})}};state.playlists=normalizePlaylists(snapshot.playlists);}else state.playlists=normalizePlaylists(state.playlists);state.likedMedia=new Set(restoreArray([...state.likedMedia],snapshot.likedMedia));state.likedEntities=new Set(restoreArray([...state.likedEntities],snapshot.likedEntities));state.watchState=restoreObject(state.watchState,snapshot.watchState);state.metadataOverrides=restoreObject(state.metadataOverrides,snapshot.metadataOverrides);state.baseMetadata=restoreObject(state.baseMetadata,snapshot.baseMetadata);state.captionLyrics={captions:restoreObject(state.captionLyrics?.captions,snapshot.captionLyrics?.captions),lyrics:restoreObject(state.captionLyrics?.lyrics,snapshot.captionLyrics?.lyrics)};state.playbackIssues=restoreArray(state.playbackIssues,snapshot.playbackIssues);state.pinnedCollections=new Set(restoreArray([...state.pinnedCollections],snapshot.pinnedCollections));state.listeningHistory=restoreArray(state.listeningHistory,snapshot.listeningHistory);if(snapshot.settings&&typeof snapshot.settings==='object')state.settings={...state.settings,...snapshot.settings};if(snapshot.libraryLayout&&typeof snapshot.libraryLayout==='object')state.libraryLayout={...state.libraryLayout,...snapshot.libraryLayout,icons:{...state.libraryLayout.icons,...snapshot.libraryLayout.icons},rows:{...state.libraryLayout.rows,...snapshot.libraryLayout.rows}};return{restored:true,updatedAt:snapshot.updatedAt||0};}
export async function restoreHeavyUserData(){const [metadataOverrides,baseMetadata,captionLyrics,listeningHistory]=await Promise.all(HEAVY_KEYS.map(readUserData));if(metadataOverrides)state.metadataOverrides=metadataOverrides;if(baseMetadata)state.baseMetadata=baseMetadata;if(captionLyrics)state.captionLyrics=captionLyrics;if(listeningHistory)state.listeningHistory=listeningHistory;const wallpaper=await readUserData('wallpaper');if(wallpaper)state.settings.wallpaper=wallpaper;return{metadataOverrides:Boolean(metadataOverrides),baseMetadata:Boolean(baseMetadata),captionLyrics:Boolean(captionLyrics),listeningHistory:Boolean(listeningHistory),wallpaper:Boolean(wallpaper)};}
export async function migrateHeavyLocalData(){const results=[];for(const key of HEAVY_KEYS)results.push(await migrateLocalToIndexedDB(key,{prune:true}));if(state.settings.wallpaper){await writeUserData('wallpaper',state.settings.wallpaper);const settings={...state.settings};delete settings.wallpaper;state.settings=settings;saveSetting('settings',settings);}return results;}
export async function saveWallpaperData(value){if(value)await writeUserData('wallpaper',value);else await writeUserData('wallpaper','');state.settings.wallpaper=value||'';saveSettings();schedulePersistenceSnapshot();}
export function saveSettings(){if(state.settings.remember){saveSetting('settings',compactSettings());schedulePersistenceSnapshot();}}
export function savePlaylists(){playlistPersistence={...playlistPersistence,revision:(Number(playlistPersistence.revision)||0)+1,updatedAt:Date.now(),deleted:{...(playlistPersistence.deleted||{})}};saveSetting('playlists',state.playlists);saveSetting('playlistPersistence',playlistPersistence);schedulePersistenceSnapshot();}
async function commitPlaylistDeletion(){
  playlistPersistence={...playlistPersistence,revision:(Number(playlistPersistence.revision)||0)+1,updatedAt:Date.now(),deleted:{...(playlistPersistence.deleted||{})}};
  // IndexedDB is authoritative. localStorage is only a fast mirror and can be full.
  await writePersistenceSnapshot('user-state',persistencePayload());
  saveSetting('playlists',state.playlists);
  saveSetting('playlistPersistence',playlistPersistence);
}
export async function deletePlaylistsPersistently(playlists=[]){
  const requested=(Array.isArray(playlists)?playlists:[playlists]).filter(Boolean);
  if(!requested.length)return 0;
  const ids=new Set(requested.map(item=>item?.id).filter(Boolean));
  const refs=new Set(requested);
  const removed=[];
  state.playlists=state.playlists.filter((item,index)=>{
    const match=refs.has(item)||(item?.id&&ids.has(item.id));
    if(match){removed.push([item,index]);return false;}return true;
  });
  if(!removed.length)return 0;
  const now=Date.now();
  for(const [item,index] of removed)playlistPersistence.deleted[playlistIdentity(item,index)]=now;
  await commitPlaylistDeletion();
  return removed.length;
}
export async function deletePlaylistPersistently(playlist){return (await deletePlaylistsPersistently([playlist]))>0;}
export async function clearPlaylistsPersistently(){
  const removed=state.playlists.length;
  const now=Date.now();
  state.playlists.forEach((playlist,index)=>{playlistPersistence.deleted[playlistIdentity(playlist,index)]=now;});
  state.playlists=[];
  await commitPlaylistDeletion();
  return removed;
}
export function saveLikedMedia(){saveSetting('likedMedia',[...state.likedMedia]);schedulePersistenceSnapshot();}
export function saveLikedEntities(){saveSetting('likedEntities',[...state.likedEntities]);schedulePersistenceSnapshot();}
export function saveWatchState(){saveSetting('watchState',state.watchState);schedulePersistenceSnapshot();}
const normalizedPath=value=>String(value||'').replace(/\\/g,'/').replace(/^\.\//,'').replace(/\/+/g,'/').trim().toLowerCase();
export const stableMediaKey=value=>{if(value&&typeof value==='object'&&value.relativePath)return`file:${normalizedPath(value.relativePath)}`;const raw=String(typeof value==='string'?value:value?.key||'');return raw.replace(/(file:[^|]+)\|\d+\|\d+$/,'$1').toLowerCase();};
export function migrateStableMediaKeys(){const original={liked:state.likedMedia.size,watch:objectSize(state.watchState),metadata:objectSize(state.metadataOverrides),base:objectSize(state.baseMetadata),captions:objectSize(state.captionLyrics?.captions),lyrics:objectSize(state.captionLyrics?.lyrics)};state.likedMedia=new Set([...state.likedMedia].map(stableMediaKey).filter(Boolean));const migrateObject=source=>Object.fromEntries(Object.entries(source||{}).map(([key,value])=>[stableMediaKey(key),value]).filter(([key])=>key));state.watchState=migrateObject(state.watchState);state.metadataOverrides=migrateObject(state.metadataOverrides);state.baseMetadata=migrateObject(state.baseMetadata);state.captionLyrics={captions:migrateObject(state.captionLyrics?.captions),lyrics:migrateObject(state.captionLyrics?.lyrics)};for(const playlist of state.playlists||[])playlist.trackKeys=[...new Set((playlist.trackKeys||[]).map(stableMediaKey).filter(Boolean))];if(state.settings.density==='compact')state.settings.density='comfortable';state.settings.compactRows=false;const legacy=state.collectionViewMode;state.libraryLayout.mode=['icons','cards'].includes(legacy)?'icons':(state.libraryLayout.mode||'rows');state.collectionViewMode=state.entityViewMode=state.mediaViewMode=state.libraryLayout.mode;if(original.liked)saveLikedMedia();if(original.watch)saveWatchState();if(original.metadata||original.base)saveMetadataOverrides();if(original.captions||original.lyrics)saveCaptionLyrics();if(state.playlists.length)savePlaylists();saveSettings();}
export function saveMetadataOverrides(){writeUserData('metadataOverrides',state.metadataOverrides);writeUserData('baseMetadata',state.baseMetadata);removeSetting('metadataOverrides');removeSetting('baseMetadata');schedulePersistenceSnapshot();}
export function saveCaptionLyrics(){writeUserData('captionLyrics',state.captionLyrics);removeSetting('captionLyrics');schedulePersistenceSnapshot();}
export function savePlaybackIssues(){saveSetting('playbackIssues',state.playbackIssues);schedulePersistenceSnapshot();}
export function savePinnedCollections(){saveSetting('pinnedCollections',[...state.pinnedCollections]);schedulePersistenceSnapshot();}
export function saveCollectionViewMode(){saveSetting('collectionViewMode',state.libraryLayout.mode);saveSetting('libraryLayout',state.libraryLayout);schedulePersistenceSnapshot();}
export function saveListeningHistory(){state.listeningHistory=state.listeningHistory.slice(-5000);writeUserData('listeningHistory',state.listeningHistory);removeSetting('listeningHistory');schedulePersistenceSnapshot();}


// Stage 4 restore boundary: all backup writes pass through this service-facing API.
function restoreObjectMerge(current,incoming,mode){return mode==='replace'?{...(incoming||{})}:{...(current||{}),...(incoming||{})};}
export function captureRestoreRollback(){return{schema:1,createdAt:Date.now(),playlists:structuredClone(state.playlists),likedMedia:[...state.likedMedia],likedEntities:[...state.likedEntities],watchState:structuredClone(state.watchState),metadataOverrides:structuredClone(state.metadataOverrides),baseMetadata:structuredClone(state.baseMetadata),captionLyrics:structuredClone(state.captionLyrics),listeningHistory:structuredClone(state.listeningHistory),settings:structuredClone(state.settings),queue:state.queue.map(item=>item?.key||item),queueIndex:state.queueIndex};}
export async function persistRestoreRollback(snapshot){const key=`pre-restore-${new Date(snapshot.createdAt).toISOString()}`;await writePersistenceSnapshot(key,snapshot);await writePersistenceSnapshot('pre-restore-latest',snapshot);return key;}
export async function applyRestoreCategories(payloads,{mode='merge',excludeDeviceSettings=true}={}){const replace=mode==='replace';const applied=[];
 if(payloads.playlists){const incoming=normalizePlaylists(payloads.playlists);if(replace)state.playlists=incoming;else{const playlistIdentity=p=>p.id||`legacy:${String(p.name||'').normalize('NFC').trim().toLowerCase()}:${JSON.stringify([p.trackKeys||[],p.paths||[],(p.streams||[]).map(x=>x.url)])}`;const byId=new Map(state.playlists.map(p=>[playlistIdentity(p),p]));for(const p of incoming){const id=playlistIdentity(p);if(byId.has(id)){const old=byId.get(id),keys=[...new Set([...(old.trackKeys||[]),...(p.trackKeys||[])])],paths=[...new Set([...(old.paths||[]),...(p.paths||[])])],streams=[...(old.streams||[])];for(const stream of p.streams||[])if(!streams.some(x=>x.url===stream.url))streams.push(stream);Object.assign(old,p,{trackKeys:keys,paths,streams});}else state.playlists.push(p);}}savePlaylists();applied.push('playlists');}
 if(payloads.likes){const media=payloads.likes.likedMedia||[],entities=payloads.likes.likedEntities||[];state.likedMedia=new Set(replace?media:[...state.likedMedia,...media]);state.likedEntities=new Set(replace?entities:[...state.likedEntities,...entities]);saveLikedMedia();saveLikedEntities();applied.push('likes');}
 if(payloads.progress){if(replace)state.watchState={...(payloads.progress||{})};else for(const [key,incoming] of Object.entries(payloads.progress||{})){const current=state.watchState[key],incomingTime=Number(incoming?.updatedAt||incoming?.timestamp||incoming?.time||0),currentTime=Number(current?.updatedAt||current?.timestamp||current?.time||0);if(!current||incomingTime>=currentTime)state.watchState[key]=incoming;}saveWatchState();applied.push('progress');}
 if(payloads.history){const incoming=Array.isArray(payloads.history)?payloads.history:[];if(replace)state.listeningHistory=incoming;else{const seen=new Set(state.listeningHistory.map(x=>JSON.stringify([x.key||x.mediaKey||x.path,x.time||x.playedAt||x.timestamp])));for(const item of incoming){const id=JSON.stringify([item.key||item.mediaKey||item.path,item.time||item.playedAt||item.timestamp]);if(!seen.has(id)){state.listeningHistory.push(item);seen.add(id);}}}saveListeningHistory();applied.push('history');}
 if(payloads.metadata){state.metadataOverrides=restoreObjectMerge(state.metadataOverrides,payloads.metadata.overrides,replace?'replace':'merge');state.baseMetadata=restoreObjectMerge(state.baseMetadata,payloads.metadata.base,replace?'replace':'merge');saveMetadataOverrides();applied.push('metadata');}
 if(payloads.lyrics||payloads.captions){state.captionLyrics={lyrics:restoreObjectMerge(state.captionLyrics?.lyrics,payloads.lyrics,replace?'replace':'merge'),captions:restoreObjectMerge(state.captionLyrics?.captions,payloads.captions,replace?'replace':'merge')};saveCaptionLyrics();if(payloads.lyrics)applied.push('lyrics');if(payloads.captions)applied.push('captions');}
 if(payloads.preferences){const incoming={...payloads.preferences};if(excludeDeviceSettings)for(const key of ['rightWidth','compactContextWidth','browseContextWidth','playbackContextWidth','rememberToolWindowPositions','toolWindowRects','wallpaper'])delete incoming[key];state.settings=replace?{...state.settings,...incoming}:{...state.settings,...incoming};saveSettings();applied.push('preferences');}
 if(payloads.session){const keys=(payloads.session.queue||[]).map(x=>typeof x==='string'?x:x.key).filter(Boolean),resolved=keys.map(key=>state.byKey.get(key)||state.library.find(x=>stableMediaKey(x)===stableMediaKey(key))).filter(Boolean);if(replace)state.queue=resolved;else{const existing=new Set(state.queue.map(stableMediaKey));for(const item of resolved)if(!existing.has(stableMediaKey(item)))state.queue.push(item);}state.queueIndex=Math.min(Number(payloads.session.queueIndex)||-1,state.queue.length-1);applied.push('session');}
 await flushPersistenceSnapshot();return{applied};}
export async function restoreRollbackSnapshot(snapshot){state.playlists=normalizePlaylists(snapshot.playlists||[]);state.likedMedia=new Set(snapshot.likedMedia||[]);state.likedEntities=new Set(snapshot.likedEntities||[]);state.watchState=snapshot.watchState||{};state.metadataOverrides=snapshot.metadataOverrides||{};state.baseMetadata=snapshot.baseMetadata||{};state.captionLyrics=snapshot.captionLyrics||{lyrics:{},captions:{}};state.listeningHistory=snapshot.listeningHistory||[];state.settings={...state.settings,...(snapshot.settings||{})};savePlaylists();saveLikedMedia();saveLikedEntities();saveWatchState();saveMetadataOverrides();saveCaptionLyrics();saveListeningHistory();saveSettings();await flushPersistenceSnapshot();return true;}
