from pathlib import Path
import sys,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
out=root.parent/'dist'
src=out/'index.html'
qa=out/'qa'
qa.mkdir(exist_ok=True)
args=sys.argv[1:]
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-background-networking'])
 p=b.new_page(offline=True,viewport={'width':1130,'height':718},device_scale_factor=1)
 errors=[]
 def err(e):
  errors.append(str(e)[:200]);print('ERROR',e.stack[:480],flush=True)
 p.on("pageerror",err)
 def shot(name):
  p.screenshot(path=str(qa/(name+'.png')));print('saved',name,flush=True)
 ev=p.evaluate
 if 'probe' in args:
  p.set_content(src.read_text('utf8').replace("renderer.render(", "void (").replace("QA=location.hash==='#qa'","QA=true").replace("if(location.hash==='#qa'||","if(true||"))
  result=ev((root/'routes_all.js').read_text('utf8'))
  print(result)
  assert result['indoor'] and result['total']==29 and result['actors']==[7,11,11] and result['npc'][0]==12 and not result['bad'], result
 else:
  p.goto(src.as_uri()+next((a for a in args if a.startswith('#')),''))
  p.wait_for_timeout(200)
  for a in args:
   if a.startswith('#'):continue
   if a.startswith('!'):ev(a[1:]);continue
   if a.startswith('@'):p.set_viewport_size(dict(zip(['width','height'],map(int,a[1:].split('x')))));continue
   if a.startswith('+'):p.wait_for_timeout(int(a[1:]));continue
   if a.startswith('='):print(ev(a[1:]));continue
   if a.startswith('-'):p.keyboard.press(a[1:]);continue
   if a.startswith('_'):p.locator(a[1:]).click(timeout=12000);continue
   shot(a)
 print('errors',errors)
 b.close()




if errors:raise RuntimeError(errors)
