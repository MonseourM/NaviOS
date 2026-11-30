import asyncio,json
from pathlib import Path
from aiohttp import web
from playwright.async_api import async_playwright
ROOT=Path(__file__).parent;P=ROOT/'public';result={}
async def main():
 async def serve(req):
  f=P/(req.match_info['path'] or 'index.html')
  return web.FileResponse(f) if f.is_file() else web.Response(status=404)
 app=web.Application();app.router.add_get('/{path:.*}',serve);r=web.AppRunner(app);await r.setup();site=web.TCPSite(r,'127.0.0.1',0);await site.start();url='http://127.0.0.1:'+str(site._server.sockets[0].getsockname()[1])
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=str(next(Path('/opt/pw-browsers').rglob('chrome'))),args=['--no-sandbox']);c=await b.new_context();page=await c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:print('console',m.type,m.text[:1000],flush=True));c.on('serviceworker',lambda sw:sw.on('console',lambda m:print('sw',m.text,flush=True)))
  try:
   await page.goto(url);await page.wait_for_function('NaviOffline.ready===true',timeout=90000);await page.reload();await page.wait_for_function('!!navigator.serviceWorker.controller',timeout=15000)
   result['cached']=await page.evaluate("async()=>{const keys=await caches.keys(),key=keys.find(k=>k.includes('filehandoff-v2'));const cache=await caches.open(key);return {key,entries:(await cache.keys()).length,tables:!!await cache.match('note-tables.js'),player:!!await cache.match('apps/naviplayer/index.html'),writer:!!await cache.match('apps/naviwriter/index.html')}}")
   await c.set_offline(True);await page.reload();await page.wait_for_timeout(1000);result['offlineShell']=await page.evaluate('typeof openApp')
   await page.evaluate("async()=>{await NaviAccounts.ready;await NaviAccounts.setupPassword('default','offline fixture password');await NaviAccounts.login('default','offline fixture password');await AccountDesktop.unlock();window.player=openApp('player');window.writer=openApp('writer')}")
   await page.wait_for_function("()=>[...document.querySelectorAll('.navispace-window iframe')].every(f=>f.src.includes('/naviplayer/')?f.contentWindow.NaviSpacePlayerAdapter:f.contentWindow.NaviSpaceWriterReady)",timeout=60000)
   result['embeddedApps']=await page.evaluate("[...document.querySelectorAll('.navispace-window iframe')].map(f=>({title:f.contentDocument.title,ready:f.src.includes('/naviplayer/')?!!f.contentWindow.NaviSpacePlayerAdapter:!!f.contentWindow.NaviSpaceWriterReady}))")
   result['errors']=errors
  except Exception as e:result['exception']=str(e);print(await page.evaluate("async()=>({regs:(await navigator.serviceWorker.getRegistrations()).map(r=>({active:r.active?.state,installing:r.installing?.state,waiting:r.waiting?.state})),cache:await caches.keys()})"),flush=True)
  finally:(ROOT/'REPAIR-OFFLINE-TESTS.json').write_text(json.dumps(result,indent=2));print(json.dumps(result,indent=2));await b.close();await r.cleanup()
asyncio.run(main())
