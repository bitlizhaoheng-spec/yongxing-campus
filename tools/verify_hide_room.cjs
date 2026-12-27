// End-to-end browser check. Drives a real private room on loopback only.
// Run from source; optionally pass the installed runtime folder as argv[2].
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),{createInterface}=require('node:readline');
let runtime;
try{runtime=require('playwright')}catch{
 runtime=require(path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
}
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const out=path.join(__dirname,'../dist/qa/hide');fs.mkdirSync(out,{recursive:true});
const script=`
import asyncio, sys, secrets
from aiohttp import web
from room_server import create_app, ROOM
async def run():
    key=secrets.token_urlsafe(24)
    app=create_app(key,'dist/trial/index.html')
    runner=web.AppRunner(app, access_log=None)
    await runner.setup()
    try:
        site=web.TCPSite(runner,'127.0.0.1',0)
        await site.start()
        print(f'http://127.0.0.1:{runner.addresses[0][1]}/r/{key}/#freewalk',flush=True)
        while True:
            line=await asyncio.to_thread(sys.stdin.readline)
            if not line or line.strip()=='done': break
            room=app[ROOM]
            room.hide.advance(room.players,asyncio.get_running_loop().time(),float(line))
    finally:
        await runner.cleanup()
asyncio.run(run())
`;
const python=spawn('python',['-B','-u','-c',script],{windowsHide:true,cwd:root,stdio:['pipe','pipe','inherit']});
const socket=createInterface({input:python.stdout});
const address=new Promise((res,rej)=>{socket.once('line',res);python.once('exit',code=>rej(Error('Server failed '+code)))});
const errors=[];
async function main(){
 const url=await address;
 const browser=await runtime.chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 const shot=(p,file)=>p.screenshot({path:path.join(out,'merged-'+file+'.png')});
 async function open(touch){
  const p=await browser.newPage(touch?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:768}});
  p.setDefaultTimeout(22000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,400))});
  p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,240))});
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
  await p.waitForFunction(()=>window.__play?.active && document.getElementById('roomStatus')?.textContent.includes('在线'));
  return p;
 }
 const frame=p=>p.frameLocator('#hideFrame');
 const pos=p=>p.evaluate(()=>{const {x,z,selected}=window.__play.status();return [x,z,selected]});
 const back=async p=>{
  await p.waitForSelector('#hideFrame',{state:'detached'});
  await p.waitForFunction(()=>window.__play.active);
 };
 try{
  const a=await open(false);console.log('desktop ready');
  await shot(a,'campus');
  const old=await pos(a);
  await a.click('#hideStart');const fa=frame(a);
  await fa.locator('#start:enabled').waitFor();await shot(a,'lobby');
  await fa.locator('#start').click();await fa.locator('[data-act=ball]').click();
  await fa.locator('[data-act=jump]').click();await fa.locator('[data-act=jump]:disabled').waitFor();
  await fa.locator('[data-act=jump]:enabled').waitFor();
  await fa.locator('[data-act=ball].sel').waitFor();
  await a.reload({waitUntil:'domcontentloaded'});
  await fa.locator('[data-act=ball].sel').waitFor();
  console.log('solo jump and reload OK');
  python.stdin.write('140\n');await fa.locator('#results').waitFor();
  await fa.locator('#back').click();await fa.locator('#leave').click();await back(a);
  assert.deepEqual(await pos(a),old);
  await a.evaluate(()=>window.__play.action('area',2));
  await a.click('#courtStart');await a.click('#courtExit');await a.waitForSelector('#hideStart');
  await shot(a,'court');const spot=await pos(a);
  await a.click('#hideStart');await fa.locator('#start:enabled').waitFor();
  const b=await open(true);const fb=frame(b);
  await shot(b,'phone');await b.tap('#hideStart');await fb.locator('#count').filter({hasText:'已到 2'}).waitFor();
  await shot(b,'phone-lobby');
  await fa.locator('[data-mode=c]').click();await fb.locator('[data-mode=c][aria-pressed=true]').waitFor();
  await fa.locator('[data-mode=bc]').click();await fb.locator('[data-mode=bc][aria-pressed=true]').waitFor();
  await fa.locator('#start').click();await Promise.all([fa.locator('#play').waitFor(),fb.locator('#play').waitFor()]);
  const blindA=await fa.locator('#blind').isVisible();
  assert.notEqual(await fb.locator('#blind').isVisible(),blindA);
  const h=blindA?fb:fa, seeker=blindA?fa:fb;
  await h.locator('[data-act=pot]').click();await h.locator('[data-act=jump]').click();
  await h.locator('[data-act=jump]:disabled').waitFor();
  await h.locator('[data-act=jump]:enabled').waitFor();
  await shot(blindA?b:a,'match');
  python.stdin.write('42\n');await seeker.locator('[data-act=catch]').waitFor();
  python.stdin.write('241\n');await Promise.all([fa.locator('#results').waitFor(),fb.locator('#results').waitFor()]);
  await shot(a,'scores');
  await fa.locator('#again').click();await Promise.all([fa.locator('#play').waitFor(),fb.locator('#play').waitFor()]);
  assert.notEqual(await fa.locator('#blind').isVisible(),blindA);
  for(const [p,f] of [[b,fb],[a,fa]]){
   await f.locator('#exit').click();await f.locator('#confirm').click();await back(p);
  }
  assert.deepEqual(await pos(a),spot);
  await a.click('#courtStart');await a.click('#courtExit');
  await a.keyboard.down('w');await a.waitForTimeout(1300);await a.keyboard.up('w');
  assert.notDeepEqual(await pos(a),spot);
  assert.deepEqual(errors,[]);
  console.log('PASS: desktop + mobile, solo, live positions, jump, blind, rematch, quit, court and movement');
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>python.stdin.end('done\n'));
