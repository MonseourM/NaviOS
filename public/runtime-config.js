/* Public NaviOS runtime configuration. Never put secrets in this file. */
window.NAVIOS_CONFIG = Object.freeze({
  profile: 'static',
  healthTimeoutMs: 8000,
  capabilities: Object.freeze({ snapshotProxy:false, hostedBrowser:false, naviBypass:false, hostedStorage:false }),
  services: Object.freeze({
    relay: Object.freeze({ label:'NaviBypass relay', enabled:false, endpoint:null }),
    snapshot: Object.freeze({ label:'Snapshot proxy', enabled:false, endpoint:null }),
    hosted: Object.freeze({ label:'Hosted browser', enabled:false, endpoint:null })
  })
});
