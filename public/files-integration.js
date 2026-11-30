/* Load after app.js. Routes Files without replacing browser/proxy code. */
(()=>{'use strict';const previous=window.renderPage;if(typeof previous!=='function')return;
window.renderPage=function(w){const route=w.history[w.index];if(route==='navi://files'){window.cancelBrowser?.(w);if(w.app.id==='files')w.el.classList.add('files-window');window.FilesExplorer.mount(w.el.querySelector('.viewport'),w);return}w.el.classList.remove('files-window');return previous(w)};
})();
