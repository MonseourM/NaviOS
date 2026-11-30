/* Unified runtime capability display. Optional services never gate local apps. */
window.NaviCapabilities = (() => {
  'use strict';
  const ids = ['relay', 'snapshot', 'hosted'];
  const labels = { relay: 'NaviBypass relay', snapshot: 'Snapshot proxy', hosted: 'Hosted browser' };
  const state = new Map(ids.map(id => [id, { id, label: labels[id], status: 'Unconfigured', detail: 'Optional service is not configured.' }]));
  const local = {
    storage: { label: 'Local storage', status: 'Checking', detail: 'Checking browser storage.' },
    browser: { label: 'Browser connection', status: navigator.onLine ? 'Online' : 'Offline', detail: navigator.onLine ? 'Network access is available.' : 'Local apps remain available.' }
  };
  let button, panel;
  const configured = id => window.NaviBackends && NaviBackends.profile(id);
  function tone(status) {
    if (/Connected|Ready|Online/.test(status)) return 'ok';
    if (/Checking|Connecting|Configured|Waking/.test(status)) return 'pending';
    if (/Unconfigured|Offline|Not configured/.test(status)) return 'neutral';
    return 'error';
  }
  function updateLocalStorage() {
    try {
      const key = '__navios_capability_test__'; localStorage.setItem(key, '1'); localStorage.removeItem(key);
      local.storage.status = 'Ready'; local.storage.detail = 'Local apps can use browser storage.';
    } catch (error) {
      local.storage.status = 'Unavailable'; local.storage.detail = 'Browser storage is blocked. Local app data may not persist.';
    }
  }
  function setService(id, status, detail) {
    const item = state.get(id); if (!item) return;
    item.status = status; item.detail = detail || item.detail; render();
    window.dispatchEvent(new CustomEvent('navios-capability-change', { detail: snapshot() }));
  }
  function snapshot() {
    return { profile: window.NAVIOS_CONFIG?.profile || 'auto', local: JSON.parse(JSON.stringify(local)), services: ids.map(id => ({ ...state.get(id), endpoint: configured(id) || null })) };
  }
  function summary() {
    const connected = ids.filter(id => /Connected|Ready/.test(state.get(id).status)).length;
    const configuredCount = ids.filter(id => !!configured(id)).length;
    if (!navigator.onLine) return { text: 'Local · Offline', tone: 'neutral' };
    if (!configuredCount) return { text: 'Local · No backends', tone: 'neutral' };
    if (connected) return { text: `Connected · ${connected}/${configuredCount}`, tone: 'ok' };
    return { text: 'Local · Services unavailable', tone: 'error' };
  }
  function row(name, status, detail) {
    return `<div class="cap-row"><span><strong>${name}</strong><small>${detail}</small></span><em class="cap-state ${tone(status)}">${status}</em></div>`;
  }
  function render() {
    if (!button || !panel) return;
    const s = summary(); button.dataset.capabilitySummary=s.text; button.dataset.tone=s.tone;
    panel.querySelector('[data-cap-list]').innerHTML =
      row(local.storage.label, local.storage.status, local.storage.detail) +
      row(local.browser.label, local.browser.status, local.browser.detail) +
      ids.map(id => { const x = state.get(id), endpoint = configured(id); return row(x.label, endpoint ? x.status : 'Unconfigured', endpoint ? x.detail : 'Configure this optional service in Settings → Backend Connections.'); }).join('');
    panel.querySelector('[data-cap-profile]').textContent = `Deployment profile: ${window.NAVIOS_CONFIG?.profile || 'auto'}`;
  }
  function mount() {
    const systemButton=document.querySelector('#system-toggle');
    button=systemButton || document.createElement('button');
    button.classList.add('capability-host');
    button.title='System and workspace status';
    button.setAttribute('aria-label','System and workspace status');
    panel=document.createElement('section'); panel.className='cap-panel'; panel.hidden=true; panel.setAttribute('role','dialog'); panel.setAttribute('aria-label','Workspace capability status');
    panel.innerHTML=`<header><div><strong>Workspace status</strong><small data-cap-profile></small></div><button type="button" data-cap-close aria-label="Close">×</button></header><div data-cap-list></div><footer><div><button type="button" data-cap-test>Test configured services</button><button type="button" data-cap-export>Export diagnostics</button></div><span>Local apps remain available when optional services are missing. Configure backends in Settings → Backend Connections.</span></footer>`;
    document.body.append(panel);
    function placePanel(){
      const dock=document.querySelector('.dock'),d=dock?.getBoundingClientRect(),r=button.getBoundingClientRect(),gap=10,margin=10;
      panel.style.left=panel.style.right=panel.style.top=panel.style.bottom='';
      requestAnimationFrame(()=>{const pw=Math.min(panel.offsetWidth,innerWidth-margin*2),ph=Math.min(panel.offsetHeight,innerHeight-margin*2),vertical=!!d&&d.height>d.width;
        if(vertical){const left=d.left<innerWidth/2;panel.style.top=Math.max(margin,Math.min(r.top+r.height/2-ph/2,innerHeight-ph-margin))+'px';if(left)panel.style.left=Math.min(innerWidth-pw-margin,d.right+gap)+'px';else panel.style.right=Math.min(innerWidth-pw-margin,innerWidth-d.left+gap)+'px'}
        else{const top=d.top<innerHeight/2;panel.style.left=Math.max(margin,Math.min(r.left+r.width/2-pw/2,innerWidth-pw-margin))+'px';if(top)panel.style.top=Math.min(innerHeight-ph-margin,d.bottom+gap)+'px';else panel.style.bottom=Math.min(innerHeight-ph-margin,innerHeight-d.top+gap)+'px'}});
    }
    button.addEventListener('contextmenu',event=>{event.preventDefault();panel.hidden=!panel.hidden;if(!panel.hidden)placePanel();render()});
    window.addEventListener('navios-open-workspace-status',()=>{panel.hidden=false;placePanel();render()});
    panel.querySelector('[data-cap-close]').addEventListener('click',()=>{panel.hidden=true});
    panel.querySelector('[data-cap-export]').addEventListener('click',()=>window.NaviPhaseA?.download());
    panel.querySelector('[data-cap-test]').addEventListener('click',async event=>{const control=event.currentTarget;control.disabled=true;try{for(const id of ids){if(!configured(id))continue;setService(id,'Checking','Running the existing bounded service diagnostic.');try{await NaviBackends.test(id);setService(id,NaviBackends.status(id),'Capability check completed.')}catch(error){setService(id,NaviBackends.status(id),error&&error.message?error.message:'Capability check failed.')}}}finally{control.disabled=false}});
    const iconTarget=button.querySelector('#system-icons');
    const clockTarget=button.querySelector('.clock');
    iconTarget?.setAttribute('title','Workspace status');
    clockTarget?.setAttribute('title','Open NaviTime');
    iconTarget?.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();panel.hidden=!panel.hidden;if(!panel.hidden)placePanel();render()});
    clockTarget?.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();panel.hidden=true;window.openApp?.('time')});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')panel.hidden=true});
    window.addEventListener('resize',()=>{if(!panel.hidden)placePanel()});
    new MutationObserver(()=>{if(!panel.hidden)placePanel()}).observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:['class','data-shelf-edge']});
    render();
  }
  function addSettingsAccess(){document.querySelectorAll('.app-window').forEach(host=>{if(host.querySelector('[data-open-workspace-status]')||!/^Settings/.test(host.textContent?.trim()||''))return;const b=document.createElement('button');b.type='button';b.dataset.openWorkspaceStatus='';b.className='workspace-status-settings-button';b.textContent='Open workspace status';b.onclick=()=>window.dispatchEvent(new Event('navios-open-workspace-status'));host.querySelector('.viewport')?.prepend(b)})}
  async function initialize() {
    updateLocalStorage(); await (window.NaviBackends?.ready || Promise.resolve());
    ids.forEach(id => setService(id, configured(id) ? 'Configured' : 'Unconfigured', configured(id) ? 'Configured; use Backend Connections to test access.' : 'Optional service is not configured.'));

  }
  window.addEventListener('navios-backend-state', event => setService(event.detail.id, event.detail.state, event.detail.state));
  window.addEventListener('online', () => { local.browser.status = 'Online'; local.browser.detail = 'Network access is available.'; render(); });
  window.addEventListener('offline', () => { local.browser.status = 'Offline'; local.browser.detail = 'Local apps remain available.'; render(); });
  document.addEventListener('DOMContentLoaded', initialize, { once: true });
  return { snapshot, setService, render };
})();
