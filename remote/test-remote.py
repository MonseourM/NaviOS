import asyncio,sys,json
from pathlib import Path
from aiohttp import web,ClientSession
from playwright.async_api import async_playwright
sys.path.insert(0,str(Path(__file__).resolve().parent))
from server import BrowserService,create_app
ROOT=Path(__file__).resolve().parents[1]/'public'
EXE=str(next(Path('/opt/pw-browsers/chromium_headless_shell-1228').rglob('chrome-headless-shell')))
TOKEN='synthetic-test-token-not-for-deployment-123'
HTML='''<!doctype html><html><head><title>Interactive test</title></head><body style="margin:0"><h1>Hosted browser fixture</h1><button id="counter" style="position:absolute;left:20px;top:80px;width:120px;height:40px">Count 0</button><input id="field" style="position:absolute;left:20px;top:140px;width:200px;height:30px"><button id="submit" style="position:absolute;left:240px;top:140px;width:100px;height:30px">Submit</button><p id="result" style="position:absolute;left:20px;top:200px"></p><a href="/next" style="position:absolute;left:20px;top:260px">Next page</a><script>let n=0;counter.onclick=()=>counter.textContent='Count '+(++n);submit.onclick=async()=>{localStorage.setItem('saved',field.value);document.cookie='test=present; SameSite=Lax; Secure';const r=await fetch('/api',{method:'POST',body:field.value});result.textContent=await r.text()};try{parent.document.body.dataset.compromised='yes'}catch{}</script></body></html>'''
class FixtureBrowser:
 def __init__(self,real):self.real=real
 async def new_context(self,**kwargs):
  ctx=await self.real.new_context(**kwargs);original=ctx.route
  async def install(pattern,handler):
   await original(pattern,handler)
   async def fixture(route):
    if route.request.url=='https://fixture.test/api':await route.fulfill(status=200,body='POST received: '+(route.request.post_data or ''))
    elif route.request.url=='https://fixture.test/next':await route.fulfill(status=200,content_type='text/html',body='<h1>Next page</h1>')
    elif route.request.url.startswith('https://fixture.test/'):await route.fulfill(status=200,content_type='text/html',headers={'X-Frame-Options':'DENY','Content-Security-Policy':"frame-ancestors 'none'"},body=HTML)
    else:await route.fallback()
   await original('**/*',fixture)
  ctx.route=install
  return ctx
 async def close(self):await self.real.close()
async def main():
 service=BrowserService(TOKEN,'http://placeholder',{'fixture.test','localhost'},EXE,sandbox=False);await service.start();service.browser=FixtureBrowser(service.browser)
 app=await create_app(service,ROOT);runner=web.AppRunner(app);await runner.setup();site=web.TCPSite(runner,'127.0.0.1',0);await site.start();port=site._server.sockets[0].getsockname()[1];origin=f'http://127.0.0.1:{port}';service.origin=origin
 async with ClientSession() as client:
  headers={'Origin':origin,'Authorization':'Bearer '+TOKEN}
  async def api(action,**kwargs):
   async with client.post(origin+'/api/remote',headers=headers,json={'action':action,**kwargs}) as r:
    if action=='frame' and r.status==200:return await r.read()
    data=await r.json();assert r.status==200,(r.status,data);return data
  async with client.post(origin+'/api/remote',json={'action':'create','url':'https://fixture.test/'}) as r:assert r.status==403
  async with client.post(origin+'/api/remote',headers={'Origin':origin},json={'action':'create'}) as r:assert r.status==401
  first=await api('create',url='https://fixture.test/');sid=first['id'];page=service.sessions[sid]['page'];assert await page.title()=='Interactive test'
  await api('click',id=sid,x=60,y=100);assert await page.locator('#counter').inner_text()=='Count 1'
  await api('click',id=sid,x=60,y=150);await api('text',id=sid,text='Browser forms work');await api('click',id=sid,x=280,y=150);await page.wait_for_function("result.textContent==='POST received: Browser forms work'");assert await page.evaluate("localStorage.getItem('saved')")=='Browser forms work';assert any(c['name']=='test' for c in await service.sessions[sid]['context'].cookies())
  jpeg=await api('frame',id=sid);assert jpeg[:2]==b'\xff\xd8';assert len(jpeg)>1000
  second=await api('create',url='https://fixture.test/');assert await service.sessions[second['id']]['page'].evaluate("localStorage.getItem('saved')") is None
  await api('navigate',id=sid,url='https://fixture.test/next');await api('back',id=sid);assert await page.title()=='Interactive test'
  async with client.post(origin+'/api/remote',headers=headers,json={'action':'navigate','id':sid,'url':'https://evil.test/'}) as r:assert r.status==400
  await api('close',id=sid);assert sid not in service.sessions;await api('close',id=second['id'])
  # Production CONNECT proxy rejects private DNS and unauthorized hosts; no fixture override here.
  proxyport=service.proxy.server.sockets[0].getsockname()[1]
  for target in ['localhost:443','evil.test:443','fixture.test:80']:
   rd,wr=await asyncio.open_connection('127.0.0.1',proxyport);wr.write(f'CONNECT {target} HTTP/1.1\r\nHost: {target}\r\n\r\n'.encode());await wr.drain();response=await rd.read(1000);assert b'403' in response;wr.close()
 async with async_playwright() as pw:
  browser=await pw.chromium.launch(executable_path=EXE,headless=True,args=['--no-sandbox']);ctx=await browser.new_context(viewport={'width':1280,'height':900});ui=await ctx.new_page();errors=[];ui.on('pageerror',lambda e:errors.append(str(e)));await ui.goto(origin);await ui.evaluate('WorkspaceRefinements.ready');await ui.evaluate("window.w=openApp('browser');navigate(w,'https://fixture.test/')");await ui.click('.nav-menu-toggle');await ui.click('[data-nav-command=remote]');await ui.wait_for_selector('[data-remote-start]');await ui.click('[data-remote-start]');await ui.fill('input[name=token]',TOKEN);await ui.click('.control-utility-window.focused button[type=submit]');await ui.wait_for_function("document.querySelector('[data-remote-frame]').naturalWidth===1024")
  remoteid=await ui.evaluate('NavigatorTabs.active(w).remoteState.id');remote=service.sessions[remoteid]['page'];box=await ui.locator('[data-remote-frame]').bounding_box();await ui.mouse.click(box['x']+60/1024*box['width'],box['y']+100/768*box['height']);await remote.wait_for_function("counter.textContent==='Count 1'")
  await ui.mouse.click(box['x']+60/1024*box['width'],box['y']+150/768*box['height']);await ui.fill('[data-remote-text] input','UI sent text');await ui.click('[data-remote-text] button');await remote.wait_for_function("field.value==='UI sent text'")
  await ui.evaluate("navigate(w,'https://fixture.test/next')");await remote.wait_for_url('https://fixture.test/next');assert await ui.evaluate('NavigatorTabs.active(w).remoteState.id')==remoteid;await ui.click('[data-remote-stop]');await ui.wait_for_timeout(300);assert remoteid not in service.sessions;await ui.click('[data-remote-start]');await ui.wait_for_function("NavigatorTabs.active(w).remoteState?.id");remoteid=await ui.evaluate('NavigatorTabs.active(w).remoteState.id');await ui.evaluate('NavigatorTabs.closeTab(w,w.activeTab)');await ui.wait_for_timeout(500);assert remoteid not in service.sessions;assert not errors,errors
  await browser.close()
 await runner.cleanup()
 print('PASS actual Chromium backend/API and integrated frontend: script click, text input, POST fetch, cookies/localStorage, separate contexts, JPEG frames, navigation/back, token/origin checks, unauthorized/private CONNECT rejection, frontend coordinate input/text, tab-close session disposal. Fixture pages replace network responses; live public-site compatibility and public deployment NOT tested.')
asyncio.run(main())
