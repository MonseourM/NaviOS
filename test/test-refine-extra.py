from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
import threading
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1] / 'public'
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)));threading.Thread(target=server.serve_forever,daemon=True).start();exe=str(next(Path('/opt/pw-browsers/chromium_headless_shell-1228').rglob('chrome-headless-shell')))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=exe,headless=True,args=['--no-sandbox']);ctx=b.new_context(viewport={'width':1280,'height':850});page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto('http://127.0.0.1:'+str(server.server_port));page.evaluate('WorkspaceRefinements.ready');page.evaluate("window.w=openApp('browser')");page.wait_for_selector('.nav-state-badges')
 # Pointer dragging the shelf, no accidental settings window after release.
 handle=page.locator('.shelf-handle').bounding_box();page.mouse.move(handle['x']+handle['width']/2,handle['y']+handle['height']/2);page.mouse.down();page.mouse.move(8,420,steps=15);page.mouse.up();page.wait_for_function("document.querySelector('.dock').dataset.edge==='left'");page.wait_for_timeout(250);assert page.locator('.control-utility-window').count()==0;page.click('#launcher-toggle');box=page.locator('#launcher').bounding_box();assert box['x']>=0 and box['x']+box['width']<=1280;page.keyboard.press('Escape')
 # Rail pointer resizing, menu active state and preference badge changes.
 page.click('.nav-menu-toggle');page.click('[data-nav-command=vertical]');page.wait_for_selector('.nav-rail-resize');box=page.locator('.nav-rail-resize').bounding_box();left=page.locator('.nav-browser-window').bounding_box()['x'];page.mouse.move(box['x']+4,box['y']+30);page.mouse.down();page.mouse.move(left+50,box['y']+30,steps=8);page.mouse.up();page.wait_for_function('WorkspaceRefinements.railWidth()<=72');page.click('.nav-menu-toggle');page.wait_for_function("document.querySelector('[data-nav-command=vertical]').getAttribute('aria-checked')==='true'");page.click('[data-nav-command=preferences]');page.check('input[name=energySaver]');page.uncheck('input[name=protection]');page.click('.control-utility-window.focused button[type=submit]');expect(page.locator('.nav-state-badges')).to_contain_text('Energy saver ON');expect(page.locator('.nav-state-badges')).to_contain_text('Snapshot shields OFF')
 # Lock remains above focus page, keyboard unlock and exit.
 page.evaluate("ControlSecurity.setWorkspacePassword('test-lock-password')");page.evaluate('WorkspaceRefinements.focusPage(w)');page.evaluate('ControlSecurity.lockWorkspace()');page.wait_for_selector('.control-lock');page.fill('.control-lock input','test-lock-password');page.click('.control-lock button');page.wait_for_function("!document.querySelector('.control-lock')");page.keyboard.press('Escape');assert page.locator('.nav-page-focus').count()==0
 # Offline reload uses new assets and retains dock position/rail.
 page.wait_for_function('NaviOffline.ready===true');page.wait_for_function('navigator.serviceWorker.controller!==null');ctx.set_offline(True);page.reload();page.wait_for_selector('.control-lock');page.fill('.control-lock input','test-lock-password');page.click('.control-lock button');page.wait_for_function("!document.querySelector('.control-lock')");page.evaluate('WorkspaceRefinements.ready');assert page.evaluate("WorkspaceStyle.shelf().edge")=='left';assert page.evaluate('WorkspaceRefinements.railWidth()')<=72;page.evaluate("openApp('browser')");page.wait_for_selector('.nav-state-badges');expect(page.locator('.nav-state-badges')).to_contain_text('Energy saver ON');assert not errors,errors
 print('PASS actual dock drag without accidental modal, side launcher bounds, pointer rail resize, checked menu state, energy/protection badges, lock above focus, offline new-asset reload and preference persistence. No page errors.');b.close()
server.shutdown()
