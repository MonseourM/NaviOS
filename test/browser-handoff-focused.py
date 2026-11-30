from pathlib import Path
import json
from playwright.sync_api import sync_playwright
r=Path('/mnt/data/browser-repair/navios');results={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium-1228/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 for pref in ['off','ask','automatic']:
  ctx=b.new_context();ctx.route('**/*',lambda route:route.fulfill(content_type='text/html',body='<html><head></head><body><button id="go">Go</button><section id="tab"><div class="viewport"></div></section></body></html>'))
  page=ctx.new_page();page.goto('http://fixture.test');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.evaluate("""pref=>{window.saved=pref;window.NaviUtil={prefs:{get:async()=>saved,set:async(k,v)=>{saved=v}},run:f=>Promise.resolve().then(f),dialog:(title,html)=>{const d=document.createElement('dialog');d.innerHTML=html;document.body.append(d);d.showModal();return d}};window.Control={notify:()=>{}};window.windows=new Map();window.cancelBrowser=()=>{};window.NaviBypass={stop:()=>{}};window.RemoteBrowser={stop:async()=>{}};window.t={el:document.querySelector('#tab'),history:['https://accounts.google.com/'],index:0};}""",pref)
  page.evaluate((r/'public/browser-handoff.js').read_text());page.evaluate('BrowserHandoff.ready')
  assert page.evaluate("BrowserHandoff.isAuthURL('https://accounts.google.com/')&&!BrowserHandoff.isAuthURL('https://accounts.google.com.evil.test/')&&!BrowserHandoff.isAuthURL('https://github.com/project')")
  page.evaluate("document.querySelector('#go').onclick=()=>BrowserHandoff.gate(t,t.history[0])");page.click('#go');page.wait_for_timeout(150)
  assert 'Continue outside NaviGate' in page.locator('#tab').inner_text()
  assert len(ctx.pages)==(2 if pref=='automatic' else 1)
  page.evaluate('BrowserHandoff.settings()');page.locator('dialog select').select_option('off');page.locator('dialog [data-save]').click();assert page.evaluate('saved')=='off'
  assert not errors,errors
  results[pref]={'warning':True,'popupBehavior':True,'settingsSave':True,'exactHostDetection':True,'errors':errors};ctx.close()
 ctx=b.new_context();page=ctx.new_page();page.set_content('<html><head></head><body></body></html>')
 s=(r/'public/navigator-tabs.js').read_text();page.evaluate(s[s.index('function protectHTML'):s.index('function sync')]+';window.testProtect=protectHTML;')
 checks=page.evaluate("""()=>{const html='<html><head><style>body{color:red}</style></head><body><script>alert(1)</script><img src="/api/proxy?mode=asset&sig=test"><a href="/api/proxy?mode=visual&sig=test">Next</a><form><input></form></body></html>';const n=testProtect(html,'https://example.com',{private:false,protection:true});const p=testProtect(html,'https://example.com',{private:true});return {assets:n.includes('mode=asset'),links:n.includes('mode=visual'),noScript:!n.includes('<script'),noForm:!n.includes('<form'),privateNoAssets:!p.includes('mode=asset'),privateNoLinks:!p.includes('mode=visual')}}""")
 assert all(checks.values()),checks;results['snapshot']=checks;b.close()
report=json.loads((r/'BROWSER-TEST-RESULTS.json').read_text());report['chromiumFocused']=results;(r/'BROWSER-TEST-RESULTS.json').write_text(json.dumps(report,indent=2));print(json.dumps(results))
