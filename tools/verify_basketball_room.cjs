// Exercise two independent browser sessions against the actual loopback server.
'use strict';
const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {once}=require('node:events');
const {createInterface}=require('node:readline');
const {chromium}=require('playwright');
const root=join(__dirname,'..');
const serve=`
import asyncio, secrets, sys
from aiohttp import web
from room_server import create_app
async def main():
    key = secrets.token_urlsafe(24)
    app = create_app(key, 'dist/trial/index.html')
    runner = web.AppRunner(app, access_log=None)
    await runner.setup()
    try:
        await web.TCPSite(runner, '127.0.0.1', 0).start()
        print(f'http://127.0.0.1:{runner.addresses[0][1]}/r/{key}/#freewalk', flush=True)
        await asyncio.to_thread(sys.stdin.readline)
    finally:
        await runner.cleanup()
asyncio.run(main())
`;
(async()=>{
 const host=spawn('python',['-B','-c',serve],{cwd:root,windowsHide:true,stdio:['pipe','pipe','inherit']});
 const out=createInterface({input:host.stdout});
 const errors=[],pages=[];
 let browser;
 try{
   const url=await Promise.race([once(out,'line').then(r=>r[0]),once(host,'exit').then(()=>null)]);
   assert.ok(url?.startsWith('http://127.0.0.1:'));
   browser=await chromium.launch({headless:true,channel:'chrome',args:['--disable-background-networking',
     '--no-proxy-server','--enable-unsafe-swiftshader','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
   const check=async(p,s,txt)=>p.waitForFunction(([s,t])=>document.querySelector(s)?.textContent.includes(t),[s,txt],{timeout:18000});
   const shot=async(p,name)=>{if(process.argv.includes('--preview'))await p.screenshot({path:join(root,'preview',name+'.png')})};
   for(let i=0;i<2;i++){
     const p=await browser.newPage({viewport:i?{width:390,height:844}:{width:1140,height:710},hasTouch:!!i});
     pages.push(p);p.setDefaultTimeout(22000);
     p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,340))});
     await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
     await check(p,'#roomStatus',(i+1)+'/7');
     await p.locator('#pupilArea2').click();
     await p.locator('#courtStart').waitFor();
     await p.locator('#pupilArea2[aria-pressed=true]').waitFor();await shot(p,'court-lobby-'+i);
     await p.locator('#courtStart').click();await check(p,'#courtDefense','· '+(i+1));
   }
   const [a,b]=pages,fire=p=>p.keyboard.press('f'),tap=p=>p.locator('#courtFire').tap();
   await check(a,'#courtDefense','· 2');console.log('Both players on court');
   await fire(a);await check(a,'#courtFire','举球');await check(b,'#courtFire','抢球');
   await a.mouse.move(430,315);await a.mouse.down();
   await check(a,'#courtCue','左手运球');await a.waitForTimeout(1350);
   await a.mouse.down({button:'right'});await a.mouse.up({button:'left'});
   await check(a,'#courtCue','右手运球');await a.waitForTimeout(1100);
   await a.mouse.up({button:'right'});await check(a,'#courtCue','控球');
   console.log('Left hold, crossover and release OK');
   await tap(b);await check(b,'#courtSteals','1');await check(a,'#courtFire','抢球');
   await shot(b,'court-phone');console.log('Mobile player stole the ball');
   await b.locator('#courtAlt').tap();await check(a,'#courtFire','举球');
   await a.keyboard.down('s');
   await a.waitForFunction(()=>window.__play.current().speed>.39);
   const pre=await a.evaluate(()=>window.__play.current().basketTravel);
   await fire(a);await a.locator('#courtPower').waitFor();
   await a.waitForTimeout(120);
   assert.ok(await a.evaluate(pre=>{
     const p=window.__play.current();
     return p.speed>.39&&Math.cos(p.basketTravel-pre)>.999;
   },pre));
   await a.keyboard.up('s');await a.locator('#courtBalance[data-moving=no]').waitFor();
   await a.keyboard.down('f');await a.waitForTimeout(240);await a.keyboard.press('g');await a.keyboard.up('f');
   await check(a,'#courtFire','举球');await check(a,'#courtScore','0 / 0');
   await fire(a);await a.locator('#courtPower').waitFor();
   await a.waitForTimeout(780);await shot(a,'court-aim');
   await a.keyboard.down('Shift');await a.keyboard.down('s');
   await a.locator('#courtBalance[data-step=moving]').waitFor();
   await a.keyboard.up('s');await a.keyboard.up('Shift');
   await a.locator('#courtBalance[data-moving=no]').waitFor();
   await a.keyboard.down('c');
   await b.waitForFunction(()=>window.__play.groups[0][0].basketLow>.94);
   await shot(a,'court-crouch');await shot(b,'court-crouch-remote');
   const ideal=Number(await a.locator('#courtPower').getAttribute('data-ideal'));
   assert.ok(ideal>0&&ideal<1);
   await a.keyboard.down('f');await a.waitForTimeout(ideal*1500-15);await a.keyboard.up('f');
   await check(a,'#courtScore','1 / 1');
   await a.keyboard.up('c');await b.waitForFunction(()=>window.__play.groups[0][0].basketLow===0);
   console.log('Stopped after moving, crouched shot scored, remote pose lowered and restored');
   await b.locator('#courtDefense').tap();await check(b,'#courtBoard','1 / 1');
   console.log('Pass, aimed shot and synchronized result OK');
   await b.locator('#courtDefense').tap();
   await b.locator('#courtExit').tap();await b.locator('#duelPanel').waitFor();
   await check(a,'#courtDefense','· 1');
   await a.locator('#courtExit').click();await a.locator('#duelPanel').waitFor();
   await a.keyboard.down('f');await check(a,'#duelState','防守');await a.keyboard.up('f');
   assert.deepEqual(errors,[]);console.log('Exited to regular room controls, F now guards');
 }catch(e){
   for(const p of pages)if(!p.isClosed())console.error((await p.locator('body').innerText()).slice(-450));
   throw e;
 }finally{
   if(browser){
     for(const p of pages)if(!p.isClosed())await p.close();
     await browser.close();
   }
   host.stdin.end('\n');out.close();
 }
})().catch(e=>{console.error(e.stack.slice(0,700));process.exitCode=1});
