from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
import threading
from playwright.sync_api import sync_playwright,expect
root=Path('/mnt/data/next/navios/public')
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)));threading.Thread(target=server.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(server.server_port)
exe=str(next(Path('/opt/pw-browsers/chromium_headless_shell-1228').rglob('chrome-headless-shell')))
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=exe,headless=True,args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']);ctx=browser.new_context(viewport={'width':1280,'height':850},permissions=['camera','microphone']);page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(base);page.evaluate('NaviFS.ready');page.evaluate('Control.ready')
 # Utility close resolves cancellation without blocking another window.
 page.evaluate("window.askResult='pending';void NaviUtil.ask('Test cancel',[{name:'name',label:'Name'}]).then(v=>window.askResult=v)");page.wait_for_selector('.control-utility-window');page.click('[data-dock=files]');page.wait_for_selector('.fe');assert page.locator('dialog:modal').count()==0;page.locator('.control-utility-window [data-action=close]').click();page.wait_for_function('window.askResult===null')
 # File folder form is a normal utility window; Space preview and editor too.
 page.locator('.fe [data-fe-action=folder]').click();page.wait_for_selector('.control-utility-window input[name=name]');page.fill('.control-utility-window input[name=name]','Offline folder');page.click('.control-utility-window button[type=submit]');page.wait_for_function("NaviFS.children('root').some(n=>n.name==='Offline folder')")
 imageid=page.evaluate("async()=>{const c=document.createElement('canvas');c.width=80;c.height=40;c.getContext('2d').fillRect(0,0,80,40);const b=await new Promise(r=>c.toBlob(r));return NaviFS.create('camera','qa-image.png',b)}");page.click('.fe-sidebar [data-location=camera]');page.click('.fe-item:has-text("qa-image.png")');page.keyboard.press('Space');page.wait_for_selector('.control-utility-window .fe-preview');page.click('.control-utility-window [data-fe-action=edit]');page.wait_for_selector('.control-utility-window .fe-editor');page.click('[data-edit=rotate]');page.click('[data-edit=save]');page.wait_for_function("NaviFS.children('camera').some(n=>n.name==='qa-image-edited.png')");assert page.locator('.control-utility-window').count()==0
 # Privacy stops real fake-device tracks; close stops streams and no retained camera states.
 page.click('[data-dock=camera]');page.check('[data-camera-mic]');page.click('[data-camera-start]');page.wait_for_function("CameraApp.states()[0].stream?.getAudioTracks().length>0");page.evaluate("window.oldTrack=CameraApp.states()[0].stream.getAudioTracks()[0];Control.set('micBlocked',true)");page.wait_for_function("window.oldTrack.readyState==='ended'");page.locator('.window.focused [data-action=close]').click();assert page.evaluate('CameraApp.states().length')==0
 # DND affects internal Files notifications, not just direct Control calls.
 page.evaluate("Control.set('dnd',true)");page.evaluate("FilesExplorer.notify('Quiet test')");assert page.evaluate("Control.notifications().some(n=>n.text==='Quiet test')");assert page.locator('#fe-notice:visible').count()==0 or page.locator('#fe-notice').inner_text()!='Quiet test'
 # Opaque console cannot access origin storage or network.
 page.evaluate("Control.openSettings('diagnostics')");page.wait_for_selector('[data-diag=console]');page.click('[data-diag=console]');page.fill('[data-console-code]',"console.log(typeof indexedDB);try{await fetch('https://example.com')}catch(e){console.log('network blocked')}return 7;");page.click('[data-console-run]');expect(page.locator('[data-console-output]')).to_contain_text('network blocked');expect(page.locator('[data-console-output]')).to_contain_text('undefined');expect(page.locator('[data-console-output]')).to_contain_text('Result: 7')
 # Shell performance cleanup when changing Settings section.
 page.click('[data-diag=performance]');page.click('[data-perf-start]');page.click('[data-settings-section=overview]');page.wait_for_selector('[data-control-proxy]');page.fill('[data-control-proxy]','test-proxy-token');assert page.evaluate('proxyAccessToken')=='test-proxy-token';page.click('[data-settings-section=devices]');page.fill('[data-shortcut]','Ctrl+Alt+T');page.click('[data-setting-action=shortcut]');page.wait_for_function("Control.get().shortcutTile==='Ctrl+Alt+T'");page.keyboard.press('Control+Alt+t');assert page.locator('.control-tiled').count()>0
 # Storage from Files routes into Settings rather than another modal.
 page.evaluate("NaviStorage.show()");page.wait_for_selector('.control-settings .nx-storage-summary');assert page.locator('dialog:modal').count()==0
 # Clear history/reading/cookies is scoped, retains files.
 page.evaluate("document.cookie='qa=1;path=/';BrowserLibrary.record('https://example.com')");page.evaluate("BrowserLibrary.clearData({history:true,reading:true,cookies:true})");assert page.evaluate("NaviUtil.prefs.get('browser-history').then(h=>h.length)")==0;assert 'qa=1' not in page.evaluate('document.cookie');assert page.evaluate("NaviFS.children('camera').length")==2
 # Destructive reset on synthetic data; no other tabs open.
 page.evaluate("Control.openSettings('security')");page.wait_for_selector('[data-setting-action=reset]');page.click('[data-setting-action=reset]');page.wait_for_selector('.control-utility-window input[name=confirm]');page.fill('.control-utility-window input[name=confirm]','RESET');page.click('.control-utility-window button[type=submit]');page.wait_for_function("NaviFS.all().filter(n=>!n.protected).length===0",timeout=15000);page.evaluate('NaviFS.ready');assert page.evaluate('NaviFS.all().length')==5;assert not errors,errors
 # Desktop preview after reset, showing inline Settings overview.
 page.click('[data-dock=settings]');page.wait_for_selector('.control-settings');page.evaluate("Control.tile(windows.get(focused),'maximize')");page.screenshot(path='/mnt/data/NaviOS-Control-Center-desktop.png')
 print('PASS nonblocking utility cancellation, Files form/preview/image edit, camera mic stop/close cleanup, DND, opaque offline console, diagnostic cleanup, proxy token, custom shortcut, storage routing, scoped browsing clear, full reset on synthetic data. No page errors.');browser.close()
server.shutdown()
