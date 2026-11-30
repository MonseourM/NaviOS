import asyncio,json,traceback,io,wave,struct,math
from pathlib import Path
from aiohttp import web
from playwright.async_api import async_playwright
ROOT=Path(__file__).parent;P=ROOT/'public';report={};errors=[]
async def main():
 async def serve(req):
  f=P/(req.match_info['path'] or 'index.html')
  if not f.is_file():return web.Response(status=404)
  response=web.FileResponse(f);response.headers['X-Frame-Options']='SAMEORIGIN';response.headers['Content-Security-Policy']="object-src 'none'; base-uri 'self'; frame-ancestors 'self'";response.headers['X-Content-Type-Options']='nosniff';return response
 app=web.Application();app.router.add_get('/{path:.*}',serve);runner=web.AppRunner(app);await runner.setup();site=web.TCPSite(runner,'127.0.0.1',0);await site.start();url='http://127.0.0.1:'+str(site._server.sockets[0].getsockname()[1])
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=str(next(Path('/opt/pw-browsers').rglob('chrome'))),headless=True,args=['--no-sandbox']);ctx=await b.new_context(viewport={'width':1440,'height':1000},service_workers='block');page=await ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
  try:
   await page.goto(url);await page.wait_for_timeout(1600)
   await page.evaluate("async()=>{await NaviAccounts.ready;await NaviAccounts.setupPassword('default','fixture admin password');await NaviAccounts.login('default','fixture admin password');document.querySelector('.account-desktop')?.remove();document.querySelector('#desktop').inert=false;document.querySelector('.dock').inert=false}")
   report['policy']=await page.evaluate("async()=>{const p=AccountPolicies.policy();for(const app of ['player','writer','files'])await AccountPolicies.upload(app,[{size:5*1024**3}]);return p}")
   report['mime']=await page.evaluate("({wav:NaviInputHandoff.accepts({accept:'audio/*'},{name:'test.wav',type:'audio/wav'}),fallback:NaviInputHandoff.accepts({accept:'audio/*'},{name:'test.flac',type:''}),reject:NaviInputHandoff.accepts({accept:'audio/*'},{name:'test.pdf',type:'application/pdf'})})")
   await page.evaluate("window.player=openApp('player');window.writer=openApp('writer');window.notes=openApp('notes')");await page.wait_for_timeout(6000)
   report['frames']=await page.evaluate("[player,writer].map(w=>({app:w.app.id,status:w.el.querySelector('.ns-toolbar [role=status]')?.textContent,url:NaviSpace.session(w)?.frame.src}))");print('frames',report['frames'],flush=True);print('frame docs',[(f.url,await f.evaluate("({title:document.title,text:document.body?.innerText.slice(0,300),bridge:typeof NaviSpaceBridge})")) for f in page.frames],flush=True)
   report['filesRoundtrip']=await page.evaluate("async()=>{const id=await NaviFS.create('documents','fixture.txt',new Blob(['hello'],{type:'text/plain'}));await NaviFS.rename(id,'renamed.txt');const text=await(await NaviFS.blob(id)).text();await NaviFS.remove([id]);const trashed=NaviFS.isTrashed(id);await NaviFS.restore([id]);return {text,trashed,restored:!NaviFS.isTrashed(id)}}")
   report['tableSanitizer']=await page.evaluate("()=>{const h=NaviRich.clean('<table onclick=evil()><tbody><tr><td colspan=2>A<script>evil()</script></td></tr></tbody></table>');return {html:h,table:h.includes('<table'),script:h.includes('script'),handler:h.includes('onclick')}}")
   report['markdownTable']=await page.evaluate("NaviNotesPro.markdown('| Name | Value |\\n| --- | --- |\\n| Alpha | 42 |')")
   await page.evaluate("()=>{const el=notes.el.querySelector('.notes-editor');el.innerHTML='<table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>One</td><td>Two</td></tr></tbody></table>';el.dispatchEvent(new Event('input',{bubbles:true}));el.focus();const r=document.createRange();r.selectNodeContents(el.querySelector('td'));r.collapse(true);getSelection().removeAllRanges();getSelection().addRange(r)}")
   await page.evaluate("NaviRich.format(notes.el.querySelector('.notes-editor'),'table-row')");await page.evaluate("NaviRich.format(notes.el.querySelector('.notes-editor'),'table-column')");await page.wait_for_timeout(1000)
   report['tableEditing']=await page.evaluate("({rows:notes.el.querySelectorAll('tr').length,columns:notes.el.querySelector('tr').cells.length})")
   playerFrame=next(f for f in page.frames if '/naviplayer/' in f.url)
   await playerFrame.locator('#fileInput').evaluate('(e)=>e.click()');await page.wait_for_selector('.navi-picker',state='attached')
   print('picker ancestors',await page.evaluate("()=>{let e=document.querySelector('.navi-picker'),a=[];while(e){const s=getComputedStyle(e);a.push({tag:e.tagName,id:e.id,cls:e.className,hidden:e.hidden,display:s.display,visibility:s.visibility,rect:e.getBoundingClientRect().toJSON()});e=e.parentElement}return a}"),flush=True);print('windows',await page.evaluate("[...windows.values()].map(w=>({id:w.id,app:w.app.id,workspace:w.workspaceId,hidden:w.el.hidden}))"),flush=True);await page.screenshot(path='/mnt/data/repair-diagnostic.png');return
   buf=io.BytesIO()
   with wave.open(buf,'wb') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(8000);w.writeframes(b''.join(struct.pack('<h',int(5000*math.sin(2*math.pi*440*i/8000))) for i in range(8000)))
   async with page.expect_file_chooser() as chooser:await page.locator('[data-picker-device]').click()
   await (await chooser.value).set_files({'name':'fixture.wav','mimeType':'audio/wav','buffer':buf.getvalue()});await page.wait_for_timeout(2500)
   report['playerDeviceImport']=await playerFrame.evaluate("async()=>{const {state}=await import('./js/state.js');return {library:state.library.length,names:state.library.map(x=>x.name||x.title)}}")
   await playerFrame.locator('#folderInput').evaluate('(e)=>e.click()');await page.wait_for_selector('.navi-picker');report['folderPicker']=await page.locator('[data-picker-device-folder]').is_visible();await page.locator('[data-picker-cancel]').click()
   await page.evaluate("async()=>{window.wavId=await NaviFS.create('documents','stored.wav',new Blob([new Uint8Array([82,73,70,70])],{type:'audio/wav'}))}")
   await playerFrame.locator('#fileInput').evaluate('(e)=>e.click()');await page.wait_for_selector('.navi-picker');await page.locator('[data-picker-folder=documents]').click();report['storedAudioSelectable']=await page.locator('[data-picker-id="'+await page.evaluate('wavId')+'"]').is_enabled();await page.locator('[data-picker-cancel]').click()
   report['widths']=[]
   for width in [375,390,768,1440]:
    await page.set_viewport_size({'width':width,'height':844});await page.evaluate("focusWindow(notes);NaviNext.snap(notes,'full')");await page.wait_for_timeout(350);report['widths'].append(await page.evaluate("({width:innerWidth,scroll:document.documentElement.scrollWidth,notes:notes.el.getBoundingClientRect().toJSON()})"))
   await page.screenshot(path='/mnt/data/repair-notes-preview.png');report['errors']=errors
  except Exception as e:report['exception']=str(e);report['trace']=traceback.format_exc();report['errors']=errors;print(report['trace'],flush=True)
  finally:(ROOT/'REPAIR-TESTS.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2)[-5500:],flush=True);await b.close();await runner.cleanup()
asyncio.run(main())
