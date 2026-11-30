import asyncio,json,mimetypes,traceback
from pathlib import Path
from aiohttp import web
from playwright.async_api import async_playwright
R=Path('/mnt/data/refinement2/navios/public');results=[]
def log(name,value):print(name,json.dumps(value,default=str),flush=True);results.append({'test':name,'result':value})
async def main():
 async def serve(req):
  f=R/req.match_info['path'];return web.Response(body=f.read_bytes(),content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream') if f.is_file() else web.Response(status=404)
 app=web.Application();app.router.add_get('/{path:.*}',serve);runner=web.AppRunner(app);await runner.setup();site=web.TCPSite(runner,'127.0.0.1',0);await site.start();url='http://127.0.0.1:'+str(site._server.sockets[0].getsockname()[1])
 async with async_playwright() as p:
  b=await p.chromium.launch(executable_path=str(next(Path('/opt/pw-browsers').rglob('chrome-headless-shell'))),headless=True,args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']);ctx=await b.new_context(viewport={'width':1440,'height':1000},service_workers='block',permissions=['camera','microphone']);page=await ctx.new_page();page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)+' '+str(e.stack)[:450]))
  try:
   await page.goto(url+'/index.html');await page.wait_for_timeout(800);log('startup',await page.evaluate('({next:typeof NaviNext,apps:typeof NaviApps,accounts:typeof NaviAccounts})'));log('errors',errors)
   await page.evaluate("window.nw=openApp('browser');window.ww=openApp('writer');window.pp=openApp('player');window.nn=openApp('notes');window.dd=openApp('date');window.gg=openApp('gallery')");await page.wait_for_timeout(3000);log('windows',await page.evaluate("[...windows.values()].map(w=>({app:w.app.id,rect:w.rect}))"));log('errors',errors)
   log('apps',await page.evaluate("({notes:!!document.querySelector('.note-editor'),date:!!document.querySelector('.date-grid'),gallery:!!document.querySelector('.gallery-grid'),writer:document.querySelector('.ns-toolbar strong')?.textContent})"))
   await page.evaluate("focusWindow(nw);NaviNext.snap(nw,'full');for(let i=0;i<3;i++)NavigatorTabs.newTab(nw,'navi://home');NaviNext.groups.set(nw,{ids:nw.tabs.map(t=>t.id),mode:'grid',x:50,y:50});NaviNext.layout(nw)");await page.wait_for_timeout(500)
   log('four panes',await page.evaluate("nw.tabs.map(t=>({hidden:t.el.hidden,box:t.el.getBoundingClientRect().toJSON()}))"));log('container',await page.evaluate("({class:nw.tabs[0].el.parentElement.className,style:getComputedStyle(nw.tabs[0].el.parentElement).display,splitters:nw.el.querySelectorAll('.next-splitter').length})"))
   for axis in ['x','y']:
    el=page.locator('.next-splitter.'+axis);box=await el.bounding_box();await page.mouse.move(box['x']+3,box['y']+3);await page.mouse.down();await page.mouse.move(box['x']+(110 if axis=='x' else 3),box['y']+(100 if axis=='y' else 3),steps=8);await page.mouse.up()
   log('resized split',await page.evaluate('NaviNext.groups.get(nw)'))
   for size in [(1280,720),(800,600),(375,740),(1440,1000)]:
    await page.set_viewport_size({'width':size[0],'height':size[1]});await page.wait_for_timeout(200)
    log('viewport '+str(size),await page.evaluate("[...windows.values()].filter(w=>!w.el.hidden).map(w=>{const r=w.el.getBoundingClientRect();return {app:w.app.id,x:r.x,y:r.y,w:r.width,h:r.height,inside:r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1}})"))
   await page.evaluate("focusWindow(nw);NaviNext.snap(nw,'left')");await page.locator('.window.focused [data-action=maximize]').hover();await page.wait_for_timeout(550);log('hover menu',await page.locator('.next-snap-menu').count());await page.locator('[data-snap=bottom-right]').click();log('snap bottom right',await page.evaluate("({rect:nw.rect,radius:getComputedStyle(nw.el).borderRadius})"));await page.evaluate("NaviNext.snap(nw,'restore')")
   for edge in ['left','right','bottom','top']:
    await page.evaluate("edge=>WorkspaceStyle.setShelf('edge',edge)",edge);await page.wait_for_timeout(200);log('dock '+edge,await page.evaluate("({edge:document.body.dataset.shelfEdge,box:document.querySelector('.dock').getBoundingClientRect().toJSON(),apps:document.querySelector('#dock-apps').getBoundingClientRect().toJSON()})"))
   await page.evaluate("NaviNext.set('scale',125);NaviNext.set('dockWidth',60);NaviNext.set('bookmarks',true)");await page.wait_for_timeout(300);log('settings saved',await page.evaluate("NaviUtil.prefs.get('next-settings')"))
   await page.evaluate('focusWindow(nn)');await page.locator('.note-editor').fill('Persistent test note\nSecond line');await page.wait_for_timeout(200);log('notes saved',await page.evaluate("NaviUtil.prefs.get('navinotes:default')"));await page.evaluate('focusWindow(dd)');await page.locator('[data-date-note]').fill('Daily review test');await page.locator('[data-date-reviewed]').check();await page.wait_for_timeout(200);log('date saved',await page.evaluate("NaviUtil.prefs.get('navidate:default')"))
   await page.evaluate("window.ss=openApp('settings');navigate(ss,'navi://settings/next')");await page.wait_for_timeout(300);log('settings UI',await page.locator('.next-settings-grid').count());log('errors final',errors)
   await page.screenshot(path='/mnt/data/refinement2/preview.png');
  except Exception:traceback.print_exc();log('errors on failure',errors)
  await b.close()
 await runner.cleanup();Path('/mnt/data/refinement2/results.json').write_text(json.dumps(results,indent=2))
asyncio.run(main())
