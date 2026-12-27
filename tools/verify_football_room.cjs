// Test the actual files on loopback. No launcher, tunnel or internet request.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),{createInterface}=require('node:readline');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const out=path.join(root,'dist','checks','football');
fs.mkdirSync(out,{recursive:true});
const offlineFile=path.join(root,'dist','index.html');
assert.ok(fs.existsSync(offlineFile),'Build dist/index.html before testing offline play.');
assert.ok(fs.existsSync(path.join(root,'dist','trial','index.html')),'Build dist/trial/index.html before testing the room.');
const script=`
import asyncio, sys, secrets
from aiohttp import web
from room_server import create_app
async def run():
    key=secrets.token_urlsafe(24)
    runner=web.AppRunner(create_app(key,'dist/trial/index.html'),access_log=None)
    await runner.setup()
    try:
        site=web.TCPSite(runner,'127.0.0.1',0)
        await site.start()
        print(f'http://127.0.0.1:{runner.addresses[0][1]}/r/{key}/#freewalk',flush=True)
        await asyncio.to_thread(sys.stdin.readline)
    finally:
        await runner.cleanup()
asyncio.run(run())
`;
const host=spawn('python',['-B','-u','-c',script],{windowsHide:true,cwd:root,stdio:['pipe','pipe','inherit']});
const io=createInterface({input:host.stdout});
const address=new Promise((res,rej)=>{io.once('line',res);host.once('error',rej);host.once('exit',code=>rej(Error('Server failed '+code)))});
const errors=[];
const snap=(p,label)=>p.screenshot({path:path.join(out,label+'.png'),timeout:20000});
const pos=p=>p.evaluate(()=>{const {x,z,selected}=window.__play.status();return [x,z,selected]});
const wait=ms=>new Promise(fn=>setTimeout(fn,ms));
async function until(test,msg){
 const end=Date.now()+16000;
 while(Date.now()<end){if(test())return;await wait(80)}
 throw Error('timeout '+msg);
}
async function main(){
 const url=await address;
 assert.ok(url.startsWith('http://127.0.0.1:'));
 const browser=await chromium.launch({channel:'chrome',headless:true,args:[
  '--disable-background-networking','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
  '--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 const pages=[];
 async function open(touch,offline=false){
  const p=await browser.newPage(touch?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:768}});
  pages.push(p);
  p.setDefaultTimeout(24000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,550))});
  p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(r.status()+' '+r.url().split('/').pop())});
  p.on('websocket',ws=>{
   ws.on('framereceived',f=>{
    const m=JSON.parse(f.payload);
    if(m.t==='players')p.match=m.football?.match;
    if(m.t==='footballError')errors.push(m.error);
   });
   ws.on('framesent',f=>{
    const m=JSON.parse(f.payload);
    if(m.t==='football'&&m.op==='kick')p.kick=m;
   });
  });
  await p.goto(offline?pathToFileURL(offlineFile).href+'#freewalk':url,{waitUntil:'domcontentloaded',timeout:60000});
  await p.waitForFunction(offline?()=>window.__play?.active:()=>window.__play?.active&&document.getElementById('roomStatus')?.textContent.includes('在线'));
  return p;
 }
 const frame=p=>p.frameLocator('#footballFrame');
 async function join(p,mode){
  await p.click('#footballStart');
  await p.click('#football'+mode);
  const f=frame(p);
  await f.locator('#pitchExit').waitFor();
  await f.locator('#boot').waitFor({state:'hidden'});
  assert(await f.locator('#pitchExit').evaluate(b=>b.getBoundingClientRect().right<=innerWidth+1));
  return f;
 }
 async function leave(p,old){
  await frame(p).locator('#pitchExit').click();
  await p.waitForSelector('#footballFrame',{state:'detached'});
  await p.waitForFunction(()=>window.__play.active);
  assert.deepEqual(await pos(p),old);
 }
 async function league(p,which,touch=false){
  const old=await pos(p);
  const press=selector=>touch?p.tap(selector):p.click(selector);
  await press('#footballStart');await press(which===1?'#matchBig':'#matchSmall');
  await p.waitForSelector('#matchScore');
  assert.equal(await p.locator('#footballFrame').count(),0);
  assert.equal(await p.evaluate(()=>window.__play.status().area),which);
  assert.equal(await p.evaluate(()=>window.__play.groups.slice(1).flat().filter(x=>x.model.root.visible).length),22);
  if(touch)await press('#matchKeys [data-do=pass]');else await p.keyboard.press('x');
  await p.waitForFunction(()=>!document.querySelector('#matchScore time').textContent.endsWith('1:30'));
  await snap(p,'league-'+which+(touch?'-touch':''));
  await press('#matchMenu [data-do=pause]');await p.waitForSelector('#matchOverlay');
  await press('#matchOverlay [data-do=resume]');await press('#matchMenu [data-do=leave]');
  await p.waitForFunction(()=>window.__play.active&&!document.querySelector('#pupilHud').inert);
  assert.deepEqual(await pos(p),old);
  console.log('11v11 pitch '+which+' + pause + resume + return OK');
 }
 try{
  const a=await open(false);console.log('desktop campus ready');
  const old=await pos(a);await snap(a,'campus');
  await a.click('#footballStart');await snap(a,'choose');
  await a.click('#footballCancel');assert.deepEqual(await pos(a),old);
  await league(a,1);
  const solo=await join(a,'Solo');
  await solo.locator('#practice').click();
  await solo.locator('[data-do="modeshoot"]').click();
  await solo.locator('#field').focus();await a.keyboard.press('f');
  await solo.locator('#places small').filter({hasText:'进球 1 / 1'}).waitFor();
  await snap(a,'free-kick');
  await solo.locator('#practice').click();
  await solo.locator('[data-do="modedefend"]').click();
  await solo.locator('#practice').filter({hasText:'练抢断'}).waitFor();
  await snap(a,'practice');await leave(a,old);console.log('single training + return OK');
  const fa=await join(a,'Join');await snap(a,'shared');
  await fa.locator('#routes').click();await fa.locator('#routes').click();
  await fa.locator('#field').focus();
  await a.keyboard.down('Space');await until(()=>a.match?.people[0].trap>.4,'trap');await a.keyboard.up('Space');
  await a.keyboard.down('w');await until(()=>a.match?.ball.z<-27.1,'dribble');await a.keyboard.up('w');
  await a.keyboard.press('r');await until(()=>a.match?.event.kind==='reset','reset');
  await a.keyboard.press('f');await until(()=>a.match?.goals>=1,'goal');
  console.log('trap + dribble + reset + shot OK');
  await a.keyboard.press('r');await until(()=>a.match?.event.kind==='reset','reset2');
  const c=await open(true),oldC=await pos(c);await snap(c,'mobile-campus');
  await league(c,3,true);
  assert.equal(a.match.people.length,1,'A separate match cannot join the shared pitch');
  const fc=await join(c,'Join');
  await until(()=>a.match?.people.length===2&&c.match?.people.length===2,'joined 2');
  await snap(c,'mobile');await snap(a,'two');
  await a.bringToFront();await fa.locator('#field').focus();await a.keyboard.press('x');
  await until(()=>[a,c].every(p=>p.match?.event.kind==='receive'&&p.match?.last===oldC[2]),'pass to touch');
  await c.bringToFront();await fc.locator('#pass').tap();
  await until(()=>[a,c].every(p=>p.match?.event.kind==='receive'&&p.match?.last===old[2]),'return pass');
  console.log('two browsers + X pass + touch return pass OK');
  await leave(c,oldC);await c.close();await until(()=>a.match?.people.length===1,'exit');
  await a.bringToFront();await fa.locator('#field').focus();await a.keyboard.press('r');
  await until(()=>a.match?.event.kind==='reset','reset3');
  for(const button of ['left','right']){
   const b=await fa.locator('#field').boundingBox();
   a.kick=null;
   await a.mouse.click(b.x+b.width*.43,b.y+b.height*.56,{button});
   await until(()=>a.kick,button+' kick');assert.equal(a.kick.foot,button);
   await until(()=>a.match?.event.kind==='kick',button+' contact');
   await wait(1100);await a.keyboard.press('r');await until(()=>a.match?.event.kind==='reset','reset4');
  }
  console.log('left and right feet OK');
  await leave(a,old);
  await a.evaluate(()=>window.__play.action('area',2));
  await a.click('#courtStart');await a.click('#courtExit');await a.waitForSelector('#hideStart');
  await a.click('#hideStart');const hide=a.frameLocator('#hideFrame');
  await hide.locator('#start:enabled').waitFor();await hide.locator('#leave').click();
  await a.waitForSelector('#hideFrame',{state:'detached'});await a.waitForSelector('#footballStart');await a.close();
  console.log('campus -> basketball -> hide -> campus OK');
  const off=await open(false,true),location=await pos(off);
  await league(off,3);
  await join(off,'Solo');await snap(off,'offline-practice');
  await leave(off,location);console.log('offline campus + menu + single practice OK');
  assert.deepEqual(errors,[]);console.log('browser smoke passed');
 }catch(err){
  for(const [i,p] of pages.entries())if(!p.isClosed()){
   console.error(i,p.match?.event,p.match?.ball,p.kick);
   await snap(p,'fail'+i).catch(()=>{});
  }
  throw err;
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e.stack);process.exitCode=1}).finally(()=>{host.stdin.end('done\n');io.close()});
