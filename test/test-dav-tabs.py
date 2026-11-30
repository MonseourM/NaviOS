from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
import threading,json,html
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1] / 'public'
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)));threading.Thread(target=server.serve_forever,daemon=True).start()
exe=str(next(Path('/opt/pw-browsers/chromium_headless_shell-1228').rglob('chrome-headless-shell')))
store={'/dav/':{'folder':True},'/dav/note.txt':{'folder':False,'blob':b'Remote offline note','etag':'"one"'},'/dav/sub/':{'folder':True},'/dav/sub/deep.txt':{'folder':False,'blob':b'Deep note','etag':'"deep"'}};requests=[]
def entry(path,node):
 props='<d:resourcetype>'+('<d:collection/>' if node['folder'] else '')+'</d:resourcetype><d:getcontentlength>'+str(len(node.get('blob',b'')))+'</d:getcontentlength><d:getetag>'+html.escape(node.get('etag',''))+'</d:getetag><d:quota-available-bytes>1000000</d:quota-available-bytes><d:quota-used-bytes>2000</d:quota-used-bytes>'
 return '<d:response><d:href>'+path+'</d:href><d:propstat><d:prop>'+props+'</d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response>'
def mock(route):
 req=route.request;path=req.url.replace('https://dav.test','');method=req.method;headers=req.headers;requests.append((method,path,headers))
 if method=='PROPFIND':
  if path not in store:return route.fulfill(status=404,body='')
  children=[(k,v) for k,v in store.items() if k==path or k.startswith(path) and '/' not in k[len(path):].rstrip('/')]
  return route.fulfill(status=207,content_type='application/xml',body='<d:multistatus xmlns:d="DAV:">'+''.join(entry(k,v) for k,v in children)+'</d:multistatus>')
 if method=='GET':return route.fulfill(status=200,content_type='text/plain',headers={'ETag':store[path]['etag']},body=store[path]['blob'])
 if method=='OPTIONS':return route.fulfill(status=200,headers={'Allow':'GET, PROPFIND, PUT, MKCOL, MOVE, COPY, DELETE','DAV':'1,2'},body='')
 if method=='MKCOL':store[path]={'folder':True};return route.fulfill(status=201,body='')
 if method=='PUT':
  if headers.get('if-none-match')=='*' and path in store:return route.fulfill(status=412,body='')
  if 'if-match' in headers and headers['if-match']!=store[path]['etag']:return route.fulfill(status=412,body='')
  store[path]={'folder':False,'blob':req.post_data_buffer or b'','etag':'"new"'};return route.fulfill(status=201,body='')
 if method in ['MOVE','COPY']:
  dest=headers['destination'].replace('https://dav.test','')
  if dest in store:return route.fulfill(status=412,body='')
  store[dest]=store[path].copy()
  if method=='MOVE':del store[path]
  return route.fulfill(status=201,body='')
 if method=='DELETE':
  folder=store[path]['folder']
  for k in list(store):
   if k==path or folder and k.startswith(path):del store[k]
  return route.fulfill(status=204,body='')
 route.fulfill(status=405,body='')
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=exe,headless=True,args=['--no-sandbox']);ctx=browser.new_context(viewport={'width':1300,'height':900},service_workers='block');ctx.route('https://dav.test/**',mock);page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto('http://127.0.0.1:'+str(server.server_port));page.evaluate('NaviFS.ready');page.evaluate('NavigatorTabs.ready');page.evaluate('NaviDAV.manage()');page.wait_for_selector('[data-dav-add]');page.click('[data-dav-add]');page.fill('input[name=name]','Test drive');page.fill('input[name=url]','https://dav.test/dav/');page.click('.control-utility-window.focused button[type=submit]');page.fill('input[name=user]','test');page.fill('input[name=password]','synthetic-password');page.click('.control-utility-window.focused button[type=submit]');page.wait_for_selector('.nx-dav-row');assert page.locator('.nx-dav-row').count()==2;page.wait_for_selector('.nx-dav-actions summary');assert page.locator('[data-dav=rename]').is_hidden()
 def more(action):
  page.locator('.nx-dav-actions summary').click();page.locator('[data-dav='+action+']').click()
 def confirm():page.locator('.control-utility-window.focused button[type=submit]').click()
 def idle():page.wait_for_function("document.querySelector('[data-dav=cancel]').disabled")
 page.locator('.nx-dav-row:has-text("note.txt")').click();page.click('[data-dav=cache]');confirm();page.wait_for_function("NaviFS.all().some(n=>n.davURL==='https://dav.test/dav/note.txt')")
 # A second offline destination really receives a copy, not a silent reuse elsewhere.
 page.locator('.nx-dav-row:has-text("note.txt")').click();page.click('[data-dav=cache]');page.select_option('select[name=parent]','documents');confirm();page.wait_for_function("NaviFS.children('documents').some(n=>n.davURL==='https://dav.test/dav/note.txt')")
 more('mkdir');page.fill('input[name=name]','Created');confirm();page.wait_for_selector('.nx-dav-row:has-text("Created")');page.locator('.nx-dav-row:has-text("Created")').click();more('rename');page.fill('input[name=name]','Renamed');confirm();page.wait_for_selector('.nx-dav-row:has-text("Renamed")')
 page.locator('[data-dav-upload]').set_input_files({'name':'upload.txt','mimeType':'text/plain','buffer':b'uploaded bytes'});confirm();page.wait_for_selector('.nx-dav-row:has-text("upload.txt")');assert store['/dav/upload.txt']['blob']==b'uploaded bytes'
 page.locator('.nx-dav-row:has-text("upload.txt")').click();more('copy');page.fill('input[name=path]','https://dav.test/dav/sub/');confirm();confirm();idle();assert '/dav/sub/upload.txt' in store
 page.locator('.nx-dav-row:has-text("upload.txt")').click();more('move');page.fill('input[name=path]','https://dav.test/dav/Renamed/');confirm();confirm();idle();assert '/dav/Renamed/upload.txt' in store and '/dav/upload.txt' not in store
 # Conditional overwrite refuses changed ETag.
 page.locator('.nx-dav-row:has-text("note.txt")').click();store['/dav/note.txt']['etag']='"changed"';page.locator('[data-dav-upload]').set_input_files({'name':'note.txt','mimeType':'text/plain','buffer':b'never overwrite'});confirm();confirm();expect(page.locator('#fe-notice')).to_contain_text('Conflict');assert store['/dav/note.txt']['blob']==b'Remote offline note'
 page.click('[data-dav=refresh]');idle();page.locator('.nx-dav-row:has-text("note.txt")').click();more('delete');confirm();idle();assert '/dav/note.txt' not in store;assert page.evaluate("NaviFS.all().some(n=>n.davURL==='https://dav.test/dav/note.txt')")
 page.locator('.nx-dav-row:has-text("sub")').dblclick();page.wait_for_selector('.nx-dav-row:has-text("deep.txt")');page.click('[data-dav=up]');page.wait_for_selector('.nx-dav-row:has-text("sub")')
 # Cache a tree using real response sizes.
 page.locator('.nx-dav-row:has-text("sub")').click();more('cache-tree');confirm();confirm();page.wait_for_function("NaviFS.all().some(n=>n.name==='deep.txt')");idle()
 # Endpoint/root validation and HTML sign-in page diagnosis.
 for bad in ['https://evil.test/dav/','https://dav.test/other/','https://dav.test/dav/%252e%252e/']:
  assert page.evaluate("url=>{try{NaviDAV.urlFor(NaviDAV.profiles()[0],url);return false}catch{return true}}",bad)
 assert page.evaluate("()=>{try{NaviDAV.parseListing(NaviDAV.profiles()[0],'https://dav.test/dav/','<!doctype html><html>Sign in</html>');return false}catch(e){return e.message.includes('HTML sign-in')}}")
 assert 'synthetic-password' not in page.evaluate("NaviUtil.prefs.get('dav-profiles').then(v=>JSON.stringify(v))");assert any(h.get('authorization') for m,path,h in requests);assert all(h.get('overwrite')=='F' for m,path,h in requests if m in ['COPY','MOVE'])
 page.evaluate("Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true})");page.click('[data-dav=refresh]');expect(page.locator('.nx-dav-status')).to_contain_text('Cached listing');assert page.locator('[data-dav=upload]').is_disabled();page.evaluate("async()=>{const n=NaviFS.all().find(n=>n.davURL==='https://dav.test/dav/note.txt');NaviViewer.open(n,await NaviFS.blob(n.id))}");page.wait_for_selector('.nav-active-pane .nx-reader pre');expect(page.locator('.nav-active-pane .nx-reader pre')).to_have_text('Remote offline note');assert not errors,errors
 print('PASS WebDAV controlled HTTPS fixture: compact menu actions, profiles/auth, PROPFIND, cache to multiple destinations, MKCOL, rename, COPY/MOVE, conditional PUT conflict, DELETE with offline retention, folder navigation, tree caching, root confinement, HTML endpoint diagnosis, no persisted password, offline listing/file. Real providers not tested.');browser.close()
server.shutdown()
