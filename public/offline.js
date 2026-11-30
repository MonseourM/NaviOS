window.NaviOffline={ready:false,cache:'navios-phase-b9-20261030'};
if('serviceWorker' in navigator){
  let reloading=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(reloading)return;reloading=true;
    if(sessionStorage.getItem('navios-b9-reloaded')!=='1'){
      sessionStorage.setItem('navios-b9-reloaded','1');location.reload();
    }
  });
  navigator.serviceWorker.addEventListener('message',event=>{
    if(event.data?.type==='NAVIOS_SW_ACTIVE'){
      window.NaviOffline.ready=true;
      document.documentElement.dataset.swCache=event.data.cache;
    }
  });
  navigator.serviceWorker.register('sw.js?b=9',{updateViaCache:'none'}).then(async registration=>{
    await registration.update();
    if(registration.waiting)registration.waiting.postMessage({type:'SKIP_WAITING'});
    await navigator.serviceWorker.ready;
    window.NaviOffline.ready=true;
    document.querySelectorAll('.fe-offline-indicator').forEach(element=>element.textContent='Offline shell ready · B.9');
  }).catch(error=>console.warn('Offline shell unavailable:',error.message));
}
