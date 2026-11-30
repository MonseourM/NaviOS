import asyncio,sys,json,traceback,base64,io,wave,math,struct,ssl,mimetypes
from pathlib import Path
from aiohttp import web,ClientSession,FormData
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'remote'))
from server import BrowserService,create_app
TOKEN='fixture-test-token-not-a-deployment-secret-123456'
HTML='''<html><body><input type=file id=upload><button id=popup onclick="window.open('/popup')">Popup</button><button id=dialog onclick="window.confirm('Confirm fixture')">Dialog</button><a id=download href=/file>Download</a><audio id=media controls src=/tone.wav></audio><input id=text><button id=count onclick="this.textContent='clicked'">Click</button></body></html>'''
buf=io.BytesIO()
with wave.open(buf,'wb') as w:
 w.setnchannels(1);w.setsampwidth(2);w.setframerate(16000);w.writeframes(b''.join(struct.pack('<h',int(12000*math.sin(i*2*math.pi*440/16000))) for i in range(16000*4)))
WAV=buf.getvalue()
class FixtureBrowser:
 def __init__(self,b):self.b=b
 async def new_context(self,**kwargs):
  ctx=await self.b.new_context(**kwargs);orig=ctx.route
  async def route(pattern,handler):
   await orig(pattern,handler)
   async def fixture(r):
    u=r.request.url
    if u=='https://fixture.test/file':await r.fulfill(status=200,headers={'Content-Disposition':'attachment; filename="fixture.txt"'},content_type='application/octet-stream',body=b'fixture download bytes')
    elif u=='https://fixture.test/tone.wav':await r.fulfill(status=200,content_type='audio/wav',body=WAV)
    elif u=='https://fixture.test/popup':await r.fulfill(status=200,content_type='text/html',body='<h1>Popup fixture</h1>')
    elif u.startswith('https://fixture.test/'):await r.fulfill(status=200,content_type='text/html',body=HTML)
    else:await r.fallback()
   await orig('**/*',fixture)
  ctx.route=route;return ctx
 async def close(self):await self.b.close()
async def main():
 results={};service=BrowserService(TOKEN,'https://shell.test',{'fixture.test'},str(next(Path('/opt/pw-browsers').rglob('chrome'))),sandbox=False)
 await service.start();service.browser=FixtureBrowser(service.browser)
 async def static(request):
  f=ROOT/'public'/(request.match_info['path'] or 'index.html')
  return web.Response(body=f.read_bytes(),content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream') if f.is_file() else web.Response(status=404)
 front=web.Application();front.router.add_get('/{path:.*}',static);fr=web.AppRunner(front);await fr.setup();fs=web.TCPSite(fr,'127.0.0.1',0);await fs.start();frontend='http://127.0.0.1:'+str(fs._server.sockets[0].getsockname()[1]);service.origin=frontend
 tls=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);tls.load_cert_chain('/mnt/data/tls/cert.pem','/mnt/data/tls/key.pem')
 runner=web.AppRunner(await create_app(service));await runner.setup();site=web.TCPSite(runner,'127.0.0.1',0,ssl_context=tls);await site.start();origin='https://127.0.0.1:'+str(site._server.sockets[0].getsockname()[1])

 try:
  async with ClientSession(connector=__import__("aiohttp").TCPConnector(ssl=False)) as client:
   headers={'Origin':frontend,'Authorization':'Bearer '+TOKEN}
   async def api(action,**data):
    async with client.post(origin+'/api/remote',headers=headers,json={'action':action,**data}) as r:
     if action in ('frame','download') and r.status==200:return await r.read()
     d=await r.json();assert r.status==200,(action,r.status,d);return d
   async with client.post(origin+'/api/remote',json={'action':'diagnostic'}) as r:assert r.status==403
   async with client.post(origin+'/api/remote',headers={'Origin':frontend},json={'action':'diagnostic'}) as r:assert r.status==401
   results['auth']='pass'
   for path in ['/api/remote','/api/remote/upload']:
    async with client.options(origin+path,headers={'Origin':frontend,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'authorization,content-type,x-remote-session,x-remote-chooser'}) as r:
     assert r.status==204;assert r.headers['Access-Control-Allow-Origin']==frontend;assert 'Access-Control-Allow-Credentials' not in r.headers
    async with client.options(origin+path,headers={'Origin':'https://wrong.test','Access-Control-Request-Method':'POST'}) as r:assert r.status==403 and 'Access-Control-Allow-Origin' not in r.headers
   async with client.post(origin+'/api/remote',headers={'Origin':frontend},json={'action':'diagnostic'}) as r:assert r.status==401 and r.headers['Access-Control-Allow-Origin']==frontend
   results['cors']='pass: exact origin preflight, unauthorized errors readable only by allowed origin'

   async with client.post(origin+'/api/remote',headers=headers,json={'action':'create','url':'http://fixture.test/'}) as r:assert r.status==400
   async with client.post(origin+'/api/remote',headers=headers,json={'action':'create','url':'https://not-authorized.test/'}) as r:assert r.status==400
   async with client.post(origin+'/api/remote',headers=headers,data=b'x'*16385) as r:assert r.status==400
   results['inputPolicy']='pass'

   created=await api('create',url='https://fixture.test/');sid=created['id'];s=service.sessions[sid];page=s['page']
   await page.locator('#upload').click();await asyncio.sleep(.1);info=await api('status',id=sid);cid=info['choosers'][0]['id'];form=FormData();form.add_field('files',b'upload fixture',filename='test.txt',content_type='text/plain')
   async with client.post(origin+'/api/remote/upload',headers={**headers,'X-Remote-Session':sid,'X-Remote-Chooser':cid},data=form) as r:assert r.status==200,await r.text()
   assert await page.locator('#upload').evaluate('(x)=>x.files[0].name')=='test.txt';results['upload']='pass'
   await page.locator('#upload').click();await asyncio.sleep(.1);info=await api('status',id=sid);cid=info['choosers'][0]['id'];form=FormData();form.add_field('files',b'x'*(8*1024*1024+1),filename='oversized.bin')
   async with client.post(origin+'/api/remote/upload',headers={**headers,'X-Remote-Session':sid,'X-Remote-Chooser':cid},data=form) as r:assert r.status==400,await r.text()
   await api('chooser-cancel',id=sid,chooser=cid);results['uploadLimit']='pass'

   await page.locator('#download').click();
   for _ in range(40):
    await asyncio.sleep(.1);info=await api('status',id=sid)
    if info['downloads'] and info['downloads'][0]['state']=='ready':break
   d=info['downloads'][0];assert d['state']=='ready',d;assert await api('download',id=sid,download=d['id'])==b'fixture download bytes';results['download']='pass'
   await page.locator('#popup').click();await asyncio.sleep(.2);info=await api('status',id=sid);assert len(info['pages'])==2;pid=next(p['id'] for p in info['pages'] if not p['active']);await api('page-select',id=sid,page=pid);assert '/popup' in s['page'].url;await api('page-close',id=sid,page=pid);assert s['page']==page;results['popup']='pass'
   click=asyncio.create_task(page.locator('#dialog').click());await asyncio.sleep(.2);info=await api('status',id=sid);did=info['dialogs'][0]['id'];await api('dialog',id=sid,dialog=did,accept=False);await click;results['dialog']='pass'
   await api('audio-enable',id=sid,enabled=True);await api('audio',id=sid);await page.locator('#media').evaluate('(x)=>x.play()');await asyncio.sleep(1.2);audio=await api('audio',id=sid);assert audio['chunks'],audio
   decoded=[base64.b64decode(c) for c in audio['chunks']];assert any(any(x for x in c) for c in decoded);results['audio']='pass: nonzero PCM from fixture media'
   await api('audio-enable',id=sid,enabled=False);assert not (await api('audio',id=sid))['chunks'];results['audioMute']='pass'
   await api('text',id=sid,text='fixture');frame=await api('frame',id=sid);assert frame[:2]==b'\xff\xd8';results['frame']='pass'
   last=s['last'];await api('status',id=sid);await api('frame',id=sid);assert s['last']==last;results['idlePolling']='pass'
   directory=Path(s['directory']);await api('close',id=sid);assert not directory.exists();results['cleanup']='pass'
   async with async_playwright() as pw:
    shell=await pw.chromium.launch(executable_path=str(next(Path('/opt/pw-browsers').rglob('chrome'))),headless=True,args=['--no-sandbox']);ctx=await shell.new_context(service_workers='block',accept_downloads=True,ignore_https_errors=True);ui=await ctx.new_page();errors=[];ui.on('pageerror',lambda e:errors.append(str(e)));ui.set_default_timeout(10000)
    await ui.goto(frontend,wait_until='domcontentloaded',timeout=30000);await ui.wait_for_timeout(1000)
    await ui.evaluate("async()=>{await NaviAccounts.ready;await NaviAccounts.setupPassword('default','fixture admin password');await NaviAccounts.login('default','fixture admin password');document.documentElement.classList.remove('account-boot-locked');document.querySelector('#account-login-screen')?.remove();document.querySelector('.account-desktop')?.remove();document.querySelector('#desktop').inert=false;document.querySelector('#desktop').removeAttribute('aria-hidden');document.querySelector('.dock').inert=false}")
    await ui.evaluate("window.bw=openApp('browser')");await ui.wait_for_timeout(400)
    await ui.evaluate("async()=>{window.originalAsk=NaviUtil.ask;NaviUtil.ask=async()=>({origin:'"+origin+"',token:'"+TOKEN+"'});await RemoteBrowser.settings();await RemoteBrowser.testConnection();window.tab=NavigatorTabs.active(bw);tab.remote=true;tab.history=['https://fixture.test/'];tab.index=0;await RemoteBrowser.render(tab,'https://fixture.test/');focusWindow(bw);NaviNext.snap(bw,'full')}")
    print('visibility',await ui.locator('[data-remote-connect]').evaluate("x=>{let a=[];while(x){a.push([x.tagName,x.className,x.hidden,getComputedStyle(x).display,x.getBoundingClientRect().width,x.getBoundingClientRect().height]);x=x.parentElement}return a}"),flush=True)
    await ui.locator('[data-remote-connect]').click();await ui.wait_for_function('tab.remoteState?.id');usid=await ui.evaluate('tab.remoteState.id');remote=service.sessions[usid]['page']
    await remote.locator('#upload').click();await ui.wait_for_timeout(1500);print('shell-state',await ui.evaluate("({hidden:document.hidden,tabHidden:tab.el.hidden,closed:tab.remoteState?.closed,status:document.querySelector('[data-remote-status]')?.textContent,events:document.querySelector('.remote-events')?.innerHTML})"),errors,flush=True);await ui.get_by_role('button',name='Choose files',exact=True).wait_for()
    async with ui.expect_file_chooser() as fc:await ui.get_by_role('button',name='Choose files',exact=True).click()
    await (await fc.value).set_files({'name':'shell-upload.txt','mimeType':'text/plain','buffer':b'shell upload'})
    await remote.wait_for_function("upload.files.length===1");results['shellUpload']='pass'
    await remote.locator('#download').click();await ui.get_by_role('button',name='Save to device',exact=True).wait_for()
    async with ui.expect_download() as dl:await ui.get_by_role('button',name='Save to device',exact=True).click()
    download=await dl.value;assert download.suggested_filename=='fixture.txt';assert Path(await download.path()).read_bytes()==b'fixture download bytes';results['shellDownload']='pass'
    await remote.locator('#popup').click();await ui.locator('.remote-pages button').filter(has_text='https://fixture.test/popup').click();await ui.wait_for_function("tab.remoteURL.includes('/popup')");results['shellPopup']='pass'
    await ui.get_by_role('button',name='https://fixture.test/',exact=True).click();await ui.wait_for_timeout(800)
    # Trigger dialog through actual image/input API queue, not direct page click.
    box=await remote.locator('#dialog').bounding_box();await ui.evaluate("void tab.remoteState.queueAction('click',"+json.dumps({'x':box['x']+5,'y':box['y']+5})+")")
    await ui.wait_for_timeout(1000);print('dialog-debug',service.status(service.sessions[usid]),await ui.locator('[data-remote-status]').inner_text(),flush=True)
    await ui.get_by_role('button',name='Dismiss',exact=True).click();await ui.wait_for_timeout(700);assert not service.sessions[usid]['dialogs'];results['shellDialog']='pass'
    await ui.locator('[data-remote-audio]').click();await remote.locator('#media').evaluate('(x)=>x.play()');await ui.wait_for_timeout(1300);assert await ui.evaluate('tab.remoteState.audioContext.state')=='running';results['shellAudio']='pass'
    await ui.screenshot(path=str(ROOT/'stabilization-tests/hosted-desktop.png'))
    await ui.locator('[data-remote-stop]').click();await ui.wait_for_function('tab.remoteState && !tab.remoteState.id');assert usid not in service.sessions;await ui.locator('[data-remote-connect]').click();await ui.wait_for_function('tab.remoteState.id');results['shellReconnect']='pass'
    oldsid=await ui.evaluate('tab.remoteState.id');await ui.evaluate('void (NaviUtil.ask=originalAsk)')
    await ui.locator('[data-remote-setup]').click();await ui.locator('input[name=origin]').fill(origin);await ui.locator('input[name=token]').fill(TOKEN);await ui.get_by_role('button',name='Save backend',exact=True).click();await ui.wait_for_function('tab.remoteState && !tab.remoteState.id');assert oldsid not in service.sessions;results['setupDialogAndSwitch']='pass'
    await ui.locator('[data-remote-test]').click();await ui.wait_for_function("document.querySelector('[data-remote-status]').textContent==='Backend ready'")
    results['savedOrigin']=await ui.evaluate("NaviUtil.prefs.get('hosted-backend-origin-v1')");assert results['savedOrigin']==origin
    results['config']=await ui.evaluate('RemoteBrowser.config()');assert results['config']['hasToken']
    for value in ['http://example.com','https://user:pass@example.com','https://example.com/api/remote','https://example.com/?key=x','https://example.com/#x']:
     rejected=await ui.evaluate("value=>{try{RemoteBrowser.validateBackend(value);return false}catch{return true}}",value);assert rejected,value
    results['endpointValidation']='pass'
    await ui.evaluate('RemoteBrowser.reset()');assert not service.sessions;assert await ui.evaluate("NaviUtil.prefs.get('hosted-backend-origin-v1')")=='';results['forget']='pass'
    await ui.evaluate("RemoteBrowser.configure('"+origin+"','incorrect-fixture-token')")
    assert await ui.evaluate("async()=>{try{await RemoteBrowser.testConnection();return false}catch{return true}}")
    results['wrongTokenRejected']='pass'
    await ui.evaluate("RemoteBrowser.configure('"+origin+"','"+TOKEN+"')")
    await ui.reload(wait_until='domcontentloaded');await ui.wait_for_timeout(1200);await ui.evaluate('RemoteBrowser.ready');assert await ui.evaluate('RemoteBrowser.config().origin')==origin;assert not await ui.evaluate('RemoteBrowser.config().hasToken');results['reloadTokenCleared']='pass'
    await ui.evaluate("async()=>{await NaviAccounts.login('default','fixture admin password');document.documentElement.classList.remove('account-boot-locked');document.querySelector('#account-login-screen')?.remove();document.querySelector('#desktop').inert=false;document.querySelector('#desktop').removeAttribute('aria-hidden');await RemoteBrowser.configure('"+origin+"','"+TOKEN+"')}")
    await ui.evaluate('ControlSecurity.lockWorkspace()');assert not await ui.evaluate('RemoteBrowser.config().hasToken');results['lockTokenCleared']='pass'
    await ui.evaluate('RemoteBrowser.reset()');assert await ui.evaluate("async()=>{try{await RemoteBrowser.request('diagnostic');return false}catch{return true}}")
    results['unconfigured']='pass: no fallback request'
    results['shellErrors']=errors;assert not errors,errors;await shell.close()

 except Exception as e:results['failure']=str(e);traceback.print_exc()
 finally:await runner.cleanup();await fr.cleanup()
 (ROOT/'stabilization-tests/byob.json').write_text(json.dumps(results,indent=2));print(json.dumps(results),flush=True)
asyncio.run(main())
