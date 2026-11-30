import EpoxyTransport from './vendor/epoxy/index.mjs';
const channel=new BroadcastChannel('navibypass-transport');
const NativeSocket=globalThis.__naviNativeSocket??globalThis.WebSocket;globalThis.__naviNativeSocket=NativeSocket;
export default class BudgetTransport extends EpoxyTransport{
 constructor(options){
  globalThis.__naviStopTransport?.();super(options);this.expiresAt=options.expiresAt;const sockets=new Set();let stopped=false;
  const stop=()=>{if(stopped)return;stopped=true;clearTimeout(timer);for(const s of sockets)s.close();sockets.clear();channel.postMessage({type:'closed'})};
  const timer=setTimeout(stop,Math.max(1,this.expiresAt-Date.now()));globalThis.__naviStopTransport=stop;
  globalThis.WebSocket=new Proxy(NativeSocket,{construct(Target,args){if(stopped||Date.now()>=options.expiresAt||String(args[0])!==options.wisp)throw Error('NaviBypass connection unavailable');const s=new Target(...args);sockets.add(s);s.addEventListener('close',()=>{sockets.delete(s);channel.postMessage({type:'closed'})});return s}});
 }
 async request(...args){if(Date.now()>=this.expiresAt)throw Error('NaviBypass session expired');return super.request(...args)}
}
