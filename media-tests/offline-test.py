import asyncio,json,mimetypes
from pathlib import Path
from aiohttp import web
from playwright.async_api import async_playwright
R=Path('/mnt/data/photos-stage/navios/public')
async def main():
 async def serve(req):
  path=req.match_info['path'] or 'index.html';f=R/path
  return web.Response(body=f.read_bytes(),content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream') if f.is_file() else web.Response(status=404)
 app=web.Application();app.router.add_get('/{path:.*}',serve);runner=web.AppRunner(app);await runner.setup();site=web.TCPSite(runner,'127.0.0.1',0);await site.start();url='http://127.0.0.1:'+str(site._server.sockets[0].getsockname()[1])
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path=str(next(Path('/opt/pw-browsers').rglob('chrome-headless-shell'))),args=['--no-sandbox']);ctx=await browser.new_context();page=await ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));await page.goto(url+'/index.html',wait_until='domcontentloaded');await page.evaluate('navigator.serviceWorker.ready');await page.wait_for_function("navigator.serviceWorker.controller",timeout=15000);print('cache',await page.evaluate("caches.keys()"));print('media cache',await page.evaluate("async()=>{const c=await caches.open('navios-tote-photos-01');return !!await c.match('naviphotos.js')}"));await ctx.set_offline(True);await page.reload(wait_until='domcontentloaded');await page.evaluate("openApp('gallery');openApp('tote')");await page.wait_for_timeout(400);print('offline apps',await page.evaluate('({photos:NaviPhotos.mounted.size,tote:TotePro.mounted.size})'));print('offline errors',errors);await browser.close()
 await runner.cleanup()
asyncio.run(main())
