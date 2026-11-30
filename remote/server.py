"""Authenticated browser-in-a-tab prototype. Remote content never executes in the shell origin."""
import asyncio, os, json, secrets, socket, ipaddress, time, re, base64, math, tempfile, shutil
from pathlib import Path
from urllib.parse import urlsplit
from aiohttp import web
from playwright.async_api import async_playwright

class EgressProxy:
    def __init__(self, hosts):
        self.hosts=hosts; self.server=None; self.connections=set()
    async def start(self):
        self.server=await asyncio.start_server(self.handle,'127.0.0.1',0)
        return self.server.sockets[0].getsockname()[1]
    async def handle(self,reader,writer):
        upstream=None; self.connections.add(writer)
        try:
            raw=await asyncio.wait_for(reader.readuntil(b'\r\n\r\n'),10)
            if len(raw)>16384: raise ValueError('Headers too large')
            method,target,_=raw.split(b'\r\n',1)[0].decode('ascii').split(' ')
            if method!='CONNECT': raise ValueError('HTTPS tunnels only')
            host,port=target.rsplit(':',1); host=host.lower().rstrip('.')
            if port!='443' or host not in self.hosts: raise ValueError('Destination not authorized')
            records=await asyncio.get_running_loop().getaddrinfo(host,443,type=socket.SOCK_STREAM)
            addresses={record[4][0] for record in records}
            if not addresses or any(not ipaddress.ip_address(a).is_global or ipaddress.ip_address(a).is_multicast or ipaddress.ip_address(a).is_reserved for a in addresses): raise ValueError('Non-public address blocked')
            # Connect to the exact validated IP, never resolve again at connect time.
            address=next(iter(addresses)); ur,upstream=await asyncio.wait_for(asyncio.open_connection(address,443),15)
            writer.write(b'HTTP/1.1 200 Connection Established\r\n\r\n');await writer.drain()
            async def pump(src,dst):
                total=0
                while chunk:=await src.read(65536):
                    total+=len(chunk)
                    if total>128*1024*1024:raise ValueError('Tunnel byte limit reached')
                    dst.write(chunk);await dst.drain()
            tasks=[asyncio.create_task(pump(reader,upstream)),asyncio.create_task(pump(ur,writer))]
            done,pending=await asyncio.wait(tasks,return_when=asyncio.FIRST_COMPLETED)
            for task in pending: task.cancel()
            await asyncio.gather(*tasks,return_exceptions=True)
        except Exception:
            try: writer.write(b'HTTP/1.1 403 Forbidden\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');await writer.drain()
            except Exception: pass
        finally:
            self.connections.discard(writer);writer.close()
            if upstream: upstream.close()
    async def close(self):
        if self.server: self.server.close();await self.server.wait_closed()
        for w in list(self.connections):w.close()

class BrowserService:
    def __init__(self, token, origin, hosts, executable=None, sandbox=True):
        if len(token)<32: raise ValueError('REMOTE_TOKEN must have at least 32 characters')
        self.token=token;self.origin=origin;self.hosts=hosts;self.executable=executable;self.sandbox=sandbox;self.buckets={}
        self.sessions={};self.creating=0;self.proxy=EgressProxy(hosts);self.browser=None;self.pw=None;self.reaper=None
    async def start(self):
        port=await self.proxy.start();self.pw=await async_playwright().start()
        self.browser=await self.pw.chromium.launch(headless=True,chromium_sandbox=self.sandbox,executable_path=self.executable,proxy={'server':f'http://127.0.0.1:{port}'},args=['--proxy-bypass-list=<-loopback>','--disable-quic','--force-webrtc-ip-handling-policy=disable_non_proxied_udp'])
        self.reaper=asyncio.create_task(self.expire())
    async def expire(self):
        while True:
            await asyncio.sleep(30)
            for sid,s in list(self.sessions.items()):
                if time.monotonic()-s['last']>300 or time.monotonic()-s['created']>1800:await self.remove(sid)
    async def remove(self,sid):
        s=self.sessions.pop(sid,None)
        if s:
            for task in list(s.get('tasks',())):task.cancel()
            await asyncio.gather(*s.get('tasks',()),return_exceptions=True)
            await s['context'].close()
            shutil.rmtree(s.get('directory',''),ignore_errors=True)
    async def close(self):
        if self.reaper:self.reaper.cancel()
        for sid in list(self.sessions):await self.remove(sid)
        if self.browser:await self.browser.close()
        if self.pw:await self.pw.stop()
        await self.proxy.close()
    def validate_url(self,url):
        u=urlsplit(url)
        if u.hostname in {'accounts.google.com','login.microsoftonline.com','login.live.com','account.live.com','appleid.apple.com','idmsa.apple.com'} or u.hostname=='github.com' and u.path.startswith(('/login','/session')) or u.hostname=='www.facebook.com' and u.path.startswith(('/login','/dialog/oauth')):raise ValueError('Authentication requires continuing outside NaviGate.')
        if u.scheme!='https' or u.username or u.password or u.port not in (None,443) or u.hostname not in self.hosts:raise ValueError('Only authorized HTTPS hosts are allowed. The operator must allow required site/CDN/login hosts.')
        return url
    def auth(self,request):
        if request.headers.get('Origin')!=self.origin:raise web.HTTPForbidden(text='Origin not authorized')
        if not secrets.compare_digest(request.headers.get('Authorization',''),'Bearer '+self.token):raise web.HTTPUnauthorized(text='Remote access token required')
    audio_script=(Path(__file__).parent/'audio-capture.js').read_text()
    def task(self,s,coro):
        task=asyncio.create_task(coro);s['tasks'].add(task)
        def done(t):
            s['tasks'].discard(t)
            if not t.cancelled():t.exception()
        task.add_done_callback(done)
        return task
    @staticmethod
    def filename(value):
        value=re.sub(r'[^A-Za-z0-9._ -]','_',str(value))[:120].strip(' .')
        return value or 'download.bin'
    def attach_page(self,s,page):
        if page in s['pages'].values():return
        if len(s['pages'])>=4:self.task(s,page.close());return
        pid=secrets.token_urlsafe(16);s['pages'][pid]=page;page.set_default_timeout(10000)
        page.on('download',lambda d:self.task(s,self.collect_download(s,d)))
        page.on('filechooser',lambda f:self.chooser(s,pid,f))
        page.on('dialog',lambda d:self.dialog(s,pid,d))
        def closed():
            s['pages'].pop(pid,None)
            s['choosers']={k:v for k,v in s['choosers'].items() if v['page']!=pid}
            s['dialogs']={k:v for k,v in s['dialogs'].items() if v['page']!=pid}
            if s['page']==page and s['pages']:s['page']=next(iter(s['pages'].values()))
        page.on('close',closed)
    def chooser(self,s,pid,handle):
        if len(s['choosers'])>=4:return
        cid=secrets.token_urlsafe(16)
        s['choosers'][cid]={'handle':handle,'page':pid,'multiple':handle.is_multiple(),'created':time.monotonic()}
    def dialog(self,s,pid,handle):
        if len(s['dialogs'])>=4:self.task(s,handle.dismiss());return
        did=secrets.token_urlsafe(16)
        s['dialogs'][did]={'handle':handle,'page':pid,'type':handle.type,'message':handle.message[:500]}
        async def expire():
            await asyncio.sleep(30)
            item=s['dialogs'].pop(did,None)
            if item:await item['handle'].dismiss()
        self.task(s,expire())
    def status(self,s):
        return {'url':s['page'].url,'pages':[{'id':pid,'url':p.url[:2000],'active':p==s['page']} for pid,p in s['pages'].items()],
            'downloads':[{'id':did,'name':d['name'],'state':d['state'],'size':d.get('size',0)} for did,d in s['downloads'].items()],
            'choosers':[{'id':cid,'page':d['page'],'multiple':d['multiple']} for cid,d in s['choosers'].items()],
            'dialogs':[{'id':did,'page':d['page'],'type':d['type'],'message':d['message']} for did,d in s['dialogs'].items()]}
    async def collect_download(self,s,download):
        if len(s['downloads'])>=8:await download.cancel();return
        did=secrets.token_urlsafe(16);path=Path(s['directory'])/did
        item={'name':self.filename(download.suggested_filename),'path':str(path),'state':'receiving'};s['downloads'][did]=item
        save=asyncio.create_task(download.save_as(path))
        try:
            deadline=time.monotonic()+60
            while not save.done():
                await asyncio.sleep(.1)
                size=path.stat().st_size if path.exists() else 0
                total=sum(Path(d['path']).stat().st_size for d in s['downloads'].values() if Path(d['path']).exists())
                if size>8*1024*1024 or total>32*1024*1024 or time.monotonic()>deadline:
                    await download.cancel();raise ValueError('Download limit exceeded')
            await save
            size=path.stat().st_size
            total=sum(Path(d['path']).stat().st_size for d in s['downloads'].values() if Path(d['path']).exists())
            if size>8*1024*1024 or total>32*1024*1024:raise ValueError('Download limit exceeded')
            item.update(state='ready',size=size)
        except asyncio.CancelledError:
            await download.cancel();raise
        except Exception:
            item['state']='rejected';path.unlink(missing_ok=True)
        finally:
            if not save.done():save.cancel()
            await asyncio.gather(save,return_exceptions=True)
    async def audio_stop(self,page):
        try:await page.evaluate("() => {if(window.__naviAudio){window.__naviAudio.stop();delete window.__naviAudio}}")
        except Exception:pass
    async def upload(self,request):
        self.auth(request)
        sid=request.headers.get('X-Remote-Session');s=self.sessions.get(sid)
        if not s:raise web.HTTPBadRequest(text='Session expired')
        cid=request.headers.get('X-Remote-Chooser');item=s['choosers'].get(cid)
        if not item:raise web.HTTPBadRequest(text='File chooser expired')
        if time.monotonic()-item['created']>120:
            s['choosers'].pop(cid,None);raise web.HTTPBadRequest(text='File chooser expired')
        try:
            async with asyncio.timeout(30),s['lock']:
                reader=await request.multipart();files=[];total=0
                while part:=await reader.next():
                    if part.name!='files' or not part.filename:raise ValueError('Only file fields accepted')
                    if len(files)>=4:raise ValueError('At most four files')
                    body=bytearray()
                    while chunk:=await part.read_chunk(65536):
                        total+=len(chunk)
                        if total>8*1024*1024:raise ValueError('Upload limit is 8 MiB combined')
                        body.extend(chunk)
                    files.append({'name':self.filename(part.filename),'mimeType':'application/octet-stream','buffer':bytes(body)})
                if not files or not item['multiple'] and len(files)>1:raise ValueError('Invalid file selection')
                await item['handle'].set_files(files)
                s['choosers'].pop(cid,None);s['last']=time.monotonic()
                return web.json_response({'uploaded':len(files)})
        except web.HTTPException:raise
        except Exception as e:return web.json_response({'error':str(e)[:200]},status=400)
    async def api(self,request):
        self.auth(request)
        now=time.monotonic();key=request.remote or 'unknown'
        self.buckets={k:v for k,v in self.buckets.items() if now-v[0]<60}
        stamp,count=self.buckets.get(key,(now,0));self.buckets[key]=(stamp,count+1)
        if count>=600 or len(self.buckets)>2000:return web.json_response({'error':'Request rate limit reached'},status=429)
        try:
            if request.content_length and request.content_length>16384:raise ValueError('JSON request too large')
            raw=bytearray()
            async for chunk in request.content.iter_chunked(4096):
                raw.extend(chunk)
                if len(raw)>16384:raise ValueError('JSON request too large')
            data=json.loads(raw)
            if not isinstance(data,dict):raise ValueError('JSON object required')
            action=data.get('action')
            if action=='diagnostic':return web.json_response({'service':'NaviOS hosted browser','protocol':1,'ready':bool(self.browser),'viewport':'1024x768','sessions':len(self.sessions),'boundary':'Operator-visible; authentication continues outside NaviGate'})
            if action=='create':
                if len(self.sessions)+self.creating>=4:raise ValueError('Server session limit reached')
                self.creating+=1;context=None
                try:
                    url=self.validate_url(data.get('url',''))
                    context=await self.browser.new_context(viewport={'width':1024,'height':768},accept_downloads=True,service_workers='block')
                    async def restrict(route):
                        try:self.validate_url(route.request.url);await route.continue_()
                        except Exception:await route.abort()
                    await context.route('**/*',restrict)
                    page=await context.new_page();page.set_default_timeout(10000)
                    sid=secrets.token_urlsafe(32);s={'context':context,'page':page,'last':time.monotonic(),'created':time.monotonic(),'lock':asyncio.Lock(),
                        'pages':{},'downloads':{},'choosers':{},'dialogs':{},'tasks':set(),'audio':False,'directory':tempfile.mkdtemp(prefix='navios-remote-')}
                    self.sessions[sid]=s
                    self.attach_page(s,page)
                    context.on('page',lambda p:self.attach_page(s,p))
                    try:await page.goto(url,wait_until='domcontentloaded',timeout=25000)
                    except Exception:await self.remove(sid);raise ValueError('Page navigation failed. Check host allowlist, egress and site restrictions.')
                    return web.json_response({'id':sid,'url':page.url,'width':1024,'height':768})
                except Exception:
                    if context:await context.close()
                    raise
                finally:self.creating-=1
            sid=data.get('id');s=self.sessions.get(sid)
            if not s:raise ValueError('Session expired or closed')
            if action not in ('frame','status','audio'):s['last']=time.monotonic()
            if action=='close':await self.remove(sid);return web.json_response({'closed':True})
            if action=='status':return web.json_response(self.status(s))
            if action=='dialog':
                item=s['dialogs'].pop(data.get('dialog'),None)
                if not item:raise ValueError('Dialog expired')
                text=data.get('text','')
                if not isinstance(text,str) or len(text)>2000:raise ValueError('Prompt text too long')
                if data.get('accept') is True:await item['handle'].accept(text)
                else:await item['handle'].dismiss()
                return web.json_response(self.status(s))
            async with s['lock']:
                page=s['page']
                if action=='download':
                    item=s['downloads'].get(data.get('download'))
                    if not item or item['state']!='ready':raise ValueError('Download is not ready')
                    body=Path(item['path']).read_bytes()
                    return web.Response(body=body,content_type='application/octet-stream',headers={'Content-Disposition':'attachment; filename="'+item['name']+'"'})
                if action=='download-delete':
                    item=s['downloads'].get(data.get('download'))
                    if item and item['state']=='receiving':raise ValueError('Download is still receiving')
                    item=s['downloads'].pop(data.get('download'),None)
                    if item:Path(item['path']).unlink(missing_ok=True)
                    return web.json_response(self.status(s))
                if action=='chooser-cancel':
                    item=s['choosers'].pop(data.get('chooser'),None)
                    if item:await item['handle'].set_files([])
                    return web.json_response(self.status(s))
                if action in ('page-select','page-close'):
                    target=s['pages'].get(data.get('page'))
                    if not target:raise ValueError('Page closed')
                    if action=='page-close':
                        if len(s['pages'])<=1:raise ValueError('Disconnect to close the last page')
                        await target.close()
                    else:
                        if s['audio']:await self.audio_stop(page)
                        s['page']=target
                    return web.json_response(self.status(s))
                if action=='audio-enable':
                    s['audio']=data.get('enabled') is True
                    if not s['audio']:await self.audio_stop(page)
                    return web.json_response({'enabled':s['audio']})
                if action=='audio':
                    if not s['audio']:return web.json_response({'chunks':[],'rate':16000})
                    result=await page.evaluate(self.audio_script)
                    # Remote-page output is untrusted: validate and cap before returning it.
                    chunks=result.get('chunks',[]) if isinstance(result,dict) else []
                    if not isinstance(chunks,list):chunks=[]
                    chunks=[c for c in chunks[:16] if isinstance(c,str) and len(c)<=6000 and re.fullmatch(r'[A-Za-z0-9+/]*={0,2}',c)]
                    return web.json_response({'chunks':chunks,'rate':16000})
                if action=='frame':
                    image=await page.screenshot(type='jpeg',quality=70,timeout=10000)
                    return web.Response(body=image,content_type='image/jpeg',headers={'X-Remote-URL':page.url[:2000]})
                if action=='navigate':await page.goto(self.validate_url(data.get('url','')),wait_until='domcontentloaded',timeout=25000)
                elif action=='click':
                    x=float(data.get('x',0));y=float(data.get('y',0))
                    if not 0<=x<1024 or not 0<=y<768:raise ValueError('Coordinates outside viewport')
                    await page.mouse.click(x,y)
                elif action=='wheel':await page.mouse.wheel(max(-2000,min(2000,float(data.get('x',0)))),max(-2000,min(2000,float(data.get('y',0)))))
                elif action=='text':
                    text=data.get('text','')
                    if not isinstance(text,str) or len(text)>2000:raise ValueError('Text limit is 2000 characters')
                    await page.keyboard.insert_text(text)
                elif action=='key':
                    key=data.get('key')
                    if key not in ['Enter','Tab','Shift+Tab','Backspace','Delete','Escape','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown','Control+A']:raise ValueError('Unsupported key')
                    await page.keyboard.press(key)
                elif action=='back':await page.go_back(wait_until='domcontentloaded')
                elif action=='forward':await page.go_forward(wait_until='domcontentloaded')
                elif action=='reload':await page.reload(wait_until='domcontentloaded')
                else:raise ValueError('Unknown action')
                return web.json_response({'url':page.url,'title':await page.title()})
        except web.HTTPException:raise
        except Exception as e:return web.json_response({'error':str(e)[:400]},status=400)

async def create_app(service,public=None):
    @web.middleware
    async def headers(request,handler):
        api_path=request.path in ('/api/remote','/api/remote/upload')
        origin=request.headers.get('Origin')
        if api_path and request.method=='OPTIONS':
            allowed_headers={'authorization','content-type','x-remote-session','x-remote-chooser'}
            requested={h.strip().lower() for h in request.headers.get('Access-Control-Request-Headers','').split(',') if h.strip()}
            if origin!=service.origin or request.headers.get('Access-Control-Request-Method')!='POST' or not requested.issubset(allowed_headers):
                return web.json_response({'error':'Preflight not authorized'},status=403,headers={'Cache-Control':'no-store','Vary':'Origin'})
            return web.Response(status=204,headers={
                'Access-Control-Allow-Origin':service.origin,'Access-Control-Allow-Methods':'POST',
                'Access-Control-Allow-Headers':'Authorization, Content-Type, X-Remote-Session, X-Remote-Chooser',
                'Access-Control-Max-Age':'300','Vary':'Origin, Access-Control-Request-Method, Access-Control-Request-Headers',
                'Cache-Control':'no-store'})
        try:response=await handler(request)
        except web.HTTPException as e:response=web.json_response({'error':e.text},status=e.status)
        if api_path:
            response.headers['Vary']='Origin'
            if origin==service.origin:
                response.headers['Access-Control-Allow-Origin']=service.origin
                response.headers['Access-Control-Expose-Headers']='X-Remote-URL, Content-Disposition'
        response.headers['Cache-Control']='no-store' if request.path.startswith('/api/') else 'no-cache'
        response.headers['X-Content-Type-Options']='nosniff'
        response.headers['Referrer-Policy']='no-referrer'
        response.headers['X-Frame-Options']='DENY'
        response.headers['Content-Security-Policy']="object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
        response.headers['Permissions-Policy']='clipboard-read=(self), clipboard-write=(self), keyboard-map=(self)'
        if request.secure:response.headers['Strict-Transport-Security']='max-age=31536000'
        return response
    app=web.Application(middlewares=[headers],client_max_size=9*1024*1024)
    app.router.add_options('/api/remote',lambda request:web.Response(status=204))
    app.router.add_options('/api/remote/upload',lambda request:web.Response(status=204))
    app.router.add_post('/api/remote',service.api)
    app.router.add_post('/api/remote/upload',service.upload)
    if public:
        async def index(request):return web.FileResponse(Path(public)/'index.html')
        app.router.add_get('/',index);app.router.add_static('/',public,show_index=False)
    async def cleanup(app):await service.close()
    app.on_cleanup.append(cleanup);return app

async def main():
    origin=os.environ.get('APP_ORIGIN','')
    if not origin.startswith('https://') or urlsplit(origin).path or urlsplit(origin).username or urlsplit(origin).password or urlsplit(origin).query or urlsplit(origin).fragment:raise ValueError('APP_ORIGIN must be the public HTTPS origin without a trailing slash')
    hosts={h.strip().lower() for h in os.environ.get('ALLOWED_HOSTS','').split(',') if h.strip()}
    if not hosts:raise ValueError('Explicit ALLOWED_HOSTS required')
    service=BrowserService(os.environ.get('REMOTE_TOKEN',''),origin,hosts)
    await service.start();public=Path(__file__).resolve().parents[1]/'public';app=await create_app(service,public if public.is_dir() else None)
    runner=web.AppRunner(app);await runner.setup();await web.TCPSite(runner,os.environ.get('HOST','127.0.0.1'),int(os.environ.get('PORT','3001'))).start()
    try:await asyncio.Event().wait()
    finally:await runner.cleanup()
if __name__=='__main__':asyncio.run(main())
