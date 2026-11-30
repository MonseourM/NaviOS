import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
const root=new URL('../../',import.meta.url).pathname;
const code=fs.readFileSync(root+'public/apps/navicode/language-packs.js','utf8');
const prefsStore=new Map();
const context={console,TextEncoder,TextDecoder,structuredClone,Blob,URL,Error,setTimeout,clearTimeout,crypto:crypto.webcrypto,CustomEvent:class{},window:{parent:{NaviUtil:{prefs:{get:async k=>prefsStore.get(k),set:async(k,v)=>prefsStore.set(k,v)}}}}};context.window.window=context.window;context.window.crypto=context.crypto;context.window.TextEncoder=TextEncoder;context.window.TextDecoder=TextDecoder;context.window.structuredClone=structuredClone;context.window.dispatchEvent=()=>{};vm.createContext(context);vm.runInContext(code,context);
const api=context.window.NaviCodeLanguagePacks._test;
const good={format:'navicode-language-pack@1',id:'org.test.lang',name:'Test',version:'1.0.0',navicodeApi:'1',codeMirror:'6',extensions:['TST'],entry:'language.js',capabilities:['syntax'],files:{'language.js':'abc'}};
api.validateManifest(good);if(good.extensions[0]!=='tst')throw Error('Extension normalization failed');
for(const bad of [{...good,id:'x'},{...good,version:'latest'},{...good,codeMirror:'5'},{...good,capabilities:['network']}]){let rejected=false;try{api.validateManifest(structuredClone(bad))}catch{rejected=true}if(!rejected)throw Error('Invalid manifest accepted')}
api.scanSource("NaviCodeLanguagePacks.register('org.test.lang',({CM})=>CM.javascript())");
for(const bad of ['fetch("x")','localStorage.x=1','eval("x")','document.body','NaviCodeMirror = {}','@codemirror/state']){let rejected=false;try{api.scanSource(`NaviCodeLanguagePacks.register('org.test.lang',()=>[]);${bad}`)}catch{rejected=true}if(!rejected)throw Error('Forbidden source accepted: '+bad)}
const digest=await api.sha256('abc');if(digest!=='ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')throw Error('SHA-256 failed');
console.log('PASS manifest validation, normalization, policy rejection, registration requirement, and SHA-256');
