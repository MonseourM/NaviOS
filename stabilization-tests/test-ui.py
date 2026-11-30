import asyncio,json,mimetypes,sys,traceback
from pathlib import Path
from aiohttp import web
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[1];P=ROOT/'public';results={}
async def main():
 async def serve(req):
  f=P/(req.match_info['path'] or 'index.html')
  return web.Response(body=f.read_bytes(),content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream') if f.is_file() else web.Response(status=404)
 app=web.Application();app.router.add_get('/{path:.*}',serve);runner=web.AppRunner(app);await runner.setup();site=web.TCPSite(runner,'127.0.0.1',0);await site.start();url='http://127.0.0.1:'+str(site._server.sockets[0].getsockname()[1])
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=str(next(Path('/opt/pw-browsers').rglob('chrome'))),headless=True,args=['--no-sandbox']);ctx=await b.new_context(viewport={'width':1440,'height':1000},service_workers='block');page=await ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  try:
   await page.goto(url);await page.wait_for_timeout(1500)
   print('startup',await page.evaluate('({apps:typeof openApp,help:typeof NaviHowTo})'),errors,flush=True)
   await page.evaluate("async()=>{await NaviAccounts.ready;await NaviAccounts.setupPassword('default','fixture admin password');await NaviAccounts.login('default','fixture admin password');document.querySelector('.account-desktop')?.remove();document.querySelector('#desktop').inert=false;document.querySelector('.dock').inert=false}")
   await page.evaluate("window.bw=openApp('browser');window.nn=openApp('notes');window.tt=openApp('time');window.ff=openApp('files')")
   await page.wait_for_timeout(2000)
   results['icons']=await page.evaluate("[...document.querySelectorAll('.window > .titlebar .app-icon')].map(x=>({w:x.getBoundingClientRect().width,h:x.getBoundingClientRect().height}))")
   results['external']=await page.evaluate("({svg:!!document.querySelector('[data-real-browser] svg'),width:document.querySelector('[data-real-browser]')?.getBoundingClientRect().width})")
   await page.evaluate("Control.openSettings('howto')");await page.wait_for_timeout(500)
   results['help']=await page.evaluate("({sections:document.querySelectorAll('.howto-section details').length,sidebar:!!document.querySelector('[data-settings-section=howto]')})")
   await page.screenshot(path=str(ROOT/'stabilization-tests/desktop.png'))
   results['widths']=[]
   for width in [375,390,768,1440]:
    await page.set_viewport_size({'width':width,'height':844});await page.wait_for_timeout(400)
    await page.evaluate("focusWindow(bw);NaviNext.snap(bw,'full')")
    await page.wait_for_timeout(200)
    results['widths'].append(await page.evaluate("({width:innerWidth,scroll:document.documentElement.scrollWidth,window:bw.el.getBoundingClientRect().toJSON()})"))
   # Test live notice layout with its actual markup without external website loading.
   await page.evaluate("let v=bw.el.querySelector('.viewport');v.innerHTML='<section class=nav-live-view><div class=nav-live-notice><strong>Live website</strong><span>Sandboxed - limited compatibility</span><button>Open in browser</button><button>Use snapshot</button></div></section>'")
   await page.set_viewport_size({'width':375,'height':844});await page.wait_for_timeout(300)
   results['notice']=await page.evaluate("(()=>{const x=document.querySelector('.nav-live-notice');return {wrap:getComputedStyle(x).flexWrap,overflow:getComputedStyle(x).overflowX,scroll:x.scrollWidth,width:x.clientWidth,heights:[...x.children].map(c=>c.getBoundingClientRect().top)}})()")
   await page.screenshot(path=str(ROOT/'stabilization-tests/mobile.png'))
   # Create legacy encrypted vault directly with WebCrypto; test actual public unlock and migration.
   results['vault']=await page.evaluate("""async()=>{const enc=new TextEncoder(),salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),password='fixture master password';const material=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('NaviOS-vault-v1')},key,enc.encode('[]'));await NaviUtil.prefs.set('password-vault',{version:1,salt,iv,cipher,iterations:310000});await ControlSecurity.unlock(password);let migrated=await NaviUtil.prefs.get('password-vault');ControlSecurity.lock();let rejected=false;try{await ControlSecurity.unlock('wrong password')}catch{rejected=true}await ControlSecurity.unlock(password);ControlSecurity.lock();return {iterations:migrated.iterations,wrongRejected:rejected,reunlock:true}}""")
  except Exception as e:results['failure']=str(e);traceback.print_exc()
  results['errors']=errors;await b.close()
 await runner.cleanup();(ROOT/'stabilization-tests/ui.json').write_text(json.dumps(results,indent=2));print(json.dumps(results),flush=True)
asyncio.run(main())
