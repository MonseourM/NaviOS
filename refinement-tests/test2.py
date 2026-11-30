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
   await page.goto(url+'/index.html',wait_until='domcontentloaded',timeout=15000);await page.wait_for_timeout(800)
   await page.evaluate("window.nw=openApp('browser');window.pp=openApp('player');window.nn=openApp('notes');window.dd=openApp('date')");await page.wait_for_timeout(1800)
   for edge in ['left','right','bottom','top']:
    await page.evaluate("edge=>WorkspaceStyle.setShelf('edge',edge)",edge);await page.wait_for_timeout(400);log('dock '+edge,await page.evaluate("({edge:document.body.dataset.shelfEdge,box:document.querySelector('.dock').getBoundingClientRect().toJSON(),apps:document.querySelector('#dock-apps').getBoundingClientRect().toJSON()})"))
   await page.evaluate("NaviNext.pin({app:'notes',title:'NaviNotes'});NaviNext.pin({app:'date',title:'NaviDate'},'dock')");await page.wait_for_timeout(250);log('desktop pin',await page.locator('.next-desktop-pin').count())
   await page.evaluate("focusWindow(nw);NaviNext.snap(nw,'full');for(let i=0;i<3;i++)NavigatorTabs.newTab(nw,'navi://home');NaviNext.groups.set(nw,{ids:nw.tabs.map(t=>t.id),mode:'grid',x:50,y:50});NavigatorTabs.sync(nw)")
   for mode in ['grid','rows','columns']:
    await page.evaluate("mode=>{NaviNext.groups.get(nw).mode=mode;NaviNext.layout(nw)}",mode);log('layout '+mode,await page.evaluate("nw.tabs.map(t=>({hidden:t.el.hidden,box:t.el.getBoundingClientRect().toJSON()}))"))
   await page.evaluate("NavigatorTabs.closeTab(nw,nw.tabs[2].id)");log('closed pane',await page.evaluate("nw.tabs.filter(t=>!t.el.hidden).length"))
   await page.evaluate("window.chooser=NaviNext.splitChooser(nw);void 0");await page.locator('select[name=tab]').select_option('new');await page.locator('select[name=layout]').select_option('grid');await page.locator('.nx-dialog form button[type=submit]').click();await page.evaluate('chooser');log('chooser new tab',await page.evaluate('nw.tabs.length'))
   await page.evaluate("window.cc=openApp('camera')");await page.wait_for_timeout(400);log('camera layout',await page.evaluate("({root:document.querySelector('.control-camera').getBoundingClientRect().toJSON(),button:document.querySelector('[data-camera-start]').getBoundingClientRect().toJSON(),parent:document.querySelector('[data-camera-start]').parentElement.outerHTML.slice(0,500)})"));log('camera styles',await page.evaluate("(()=>{let el=document.querySelector('[data-camera-start]'),a=[];while(el){let s=getComputedStyle(el);a.push([el.tagName,el.className,el.hidden,s.display,s.visibility,s.opacity]);el=el.parentElement}return a})()"));await page.locator('[data-camera-start]').click();await page.wait_for_timeout(800);log('camera ready',await page.locator('[data-camera-status]').inner_text());await page.locator('[data-camera-photo]').click();await page.wait_for_timeout(400);log('camera capture',await page.evaluate("NaviFS.all().filter(n=>/photo|camera/i.test(n.name)).map(n=>n.name)"));await page.locator('[data-camera-stop]').click()
   await page.evaluate("NaviApps.volume()");log('volume UI',await page.locator('[data-volume]').count());await page.locator('[data-volume]').evaluate("el=>{el.value=40;el.dispatchEvent(new Event('input',{bubbles:true}))}");log('volume saved',await page.evaluate('Control.get().volume'))
   await page.evaluate("async()=>{window.guest=await NaviAccounts.create('Test guest','guest','');await NaviAccounts.switchTo(guest)}");log('account switch',await page.evaluate('NaviAccounts.current()'));log('admin restriction',await page.evaluate("NaviAccounts.create('Blocked','guest','').then(()=>false,e=>e.message)"));await page.evaluate("async()=>{await NaviAccounts.switchTo('default')}");log('password hashing',await page.evaluate("NaviAccounts.verifier('test-password',Array(16).fill(1))"))
   await page.evaluate("async()=>{window.ff=openApp('files');window.file=await NaviFS.create(NaviFS.all().find(n=>n.kind==='folder'&&n.name==='My Files')?.id||NaviFS.all().find(n=>n.kind==='folder').id,'test-note.txt',new Blob(['Hello'],{type:'text/plain'}))}");await page.wait_for_timeout(400);log('file',await page.evaluate('file'))
   await page.evaluate("focusWindow(pp);NaviNext.snap(pp,'full')");await page.wait_for_timeout(300)
   frame=next(f for f in page.frames if '/apps/naviplayer/' in f.url)
   await frame.evaluate("async()=>{const {state}=await import('./js/state.js');window.ps=state;state.library=[{key:'test-z',title:'Zebra',artist:'Test',album:'Test',type:'audio',source:'file',name:'z.wav',file:new File([new Uint8Array(44)],'z.wav',{type:'audio/wav'})},{key:'test-a',title:'Alpha',artist:'Test',album:'Test',type:'audio',source:'file',name:'a.wav',file:new File([new Uint8Array(44)],'a.wav',{type:'audio/wav'})}];state.byKey=new Map(state.library.map(t=>[t.key,t]));(await import('./js/library.js')).rebuildCollections();(await import('./js/ui.js')).refreshNaviOSLibrary()}")
   log('player rows before',await frame.locator('.row').all_text_contents());await frame.locator('#sortBtn').click();log('sort options',await frame.locator('[data-cmd=sort]').all_text_contents());await frame.locator('[data-cmd=sort]').nth(1).click();log('player rows sorted',await frame.locator('.row').all_text_contents());await frame.locator('.row [data-act=menu]').last.click();log('track menu',await frame.locator('[data-cmd=track-playlist]').count());await frame.locator('[data-cmd=track-playlist]').click();await page.wait_for_timeout(100);log('playlist chooser',await frame.locator('.ctxHead').last.inner_text())
   log('errors final',errors)
   await page.evaluate("NaviNext.set('dockWidth',61)");await page.reload();await page.wait_for_timeout(600);log('reload settings',await page.evaluate('NaviNext.config()'));log('reload pins',await page.locator('.next-desktop-pin').count());log('errors after reload',errors)
  except Exception:traceback.print_exc();log('errors on failure',errors)
  await b.close()
 await runner.cleanup();Path('/mnt/data/refinement2/results2.json').write_text(json.dumps(results,indent=2))
asyncio.run(main())
