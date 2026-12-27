"""Capture the real WebGL room with a loopback guest and a small mobile layout."""
from pathlib import Path
import asyncio
import sys
import secrets
from aiohttp import web,ClientSession
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from room_server import create_app

async def guest(ws):
    # Keep reading snapshots and heartbeat pings during software rendering.
    async for _ in ws:
        pass

async def capture():
    key=secrets.token_urlsafe(24)
    runner=web.AppRunner(create_app(key,ROOT/'dist/trial/index.html'),access_log=None)
    await runner.setup()
    try:
        await web.TCPSite(runner,"127.0.0.1",0).start()
        base=f"http://127.0.0.1:{runner.addresses[0][1]}"
        path=f"{base}/r/{key}/"
        async with async_playwright() as pw,ClientSession() as session:
            browser=await pw.chromium.launch(channel='msedge',headless=True,args=[
                '--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-background-networking',
                '--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
            try:
                page=await browser.new_page(viewport={'width':1180,'height':704},has_touch='--touch' in sys.argv)
                errors=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.set_default_timeout(30000)
                await page.goto(path,timeout=60000)
                if errors:raise Exception(errors[:3])
                await page.wait_for_function("()=>document.getElementById('roomStatus')?.textContent.includes('1/7')")
                print(await page.evaluate("()=>[__play.status().x,__play.status().z,__play.status().yaw]"),flush=True)
                async with session.ws_connect(path+'socket',origin=base) as ws:
                    reader=asyncio.create_task(guest(ws))
                    await ws.send_json({'t':'join','token':secrets.token_hex(16),'name':'小满'})
                    p=await page.evaluate("""()=>{const p=__play.current(),x=p.x+Math.sin(p.h)*4-Math.cos(p.h)*1.82,
                        z=p.z+Math.cos(p.h)*4+Math.sin(p.h)*1.82;return [x,__play.ground.floor(x,z),z,p.h+.6,0,0,0]}""")
                    await ws.send_json({'t':'move','state':p})
                    await page.wait_for_function("()=>document.getElementById('roomTag1')?.offsetWidth>0")
                    await page.screenshot(path=str(ROOT/'dist/live.jpg'),quality=87)
                    if '--cover' in sys.argv:
                        await page.add_style_tag(content='#pupilHud{visibility:hidden!important}')
                        await page.screenshot(path=str(ROOT/'preview/room.jpg'),quality=89)
                        await page.add_style_tag(content='#pupilHud{visibility:visible!important}')
                    await page.set_viewport_size({'width':390,'height':800})
                    await page.wait_for_function("()=>document.getElementById('pupilStick')?.offsetWidth>0")
                    await page.screenshot(path=str(ROOT/'dist/mobile.jpg'),quality=84)
                    if '--touch' in sys.argv:
                        await page.set_viewport_size({'width':844,'height':390})
                        nearby=await page.evaluate("""()=>{const p=__play.current(), x=p.x+Math.sin(p.h)*1.28,
                            z=p.z+Math.cos(p.h)*1.28;return [x,__play.ground.floor(x,z),z,p.h+Math.PI,0,0,0]}""")
                        await ws.send_json({'t':'move','state':nearby})
                        await page.wait_for_function("()=>Math.abs(__play.groups[0][1].x-__play.current().x)<.9")
                        await page.mouse.move(230,190)
                        await page.mouse.down()
                        await page.mouse.move(490,190)
                        await page.mouse.up()
                        await page.mouse.wheel(0,-265)
                        await page.keyboard.down('e')
                        await page.wait_for_function("()=>__play.current().duelPose?.grab>.92")
                        await page.screenshot(path=str(ROOT/'dist/grip.jpg'),quality=90)
                        await page.keyboard.up('e')
                        await page.keyboard.down('c')
                        await page.wait_for_function("()=>__play.current().duelPose?.crouch>.92")
                        await page.screenshot(path=str(ROOT/'dist/landscape.jpg'),quality=89)
                        await page.keyboard.up('c')
                        for name in ['Crouch','Guard','Grab','Push','Punch','Kick']:
                            assert await page.locator('#duel'+name).evaluate("""b=>{
                                const r=b.getBoundingClientRect();
                                return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b
                            }"""), name
                await reader
                assert not errors,errors
            finally:await browser.close()
    finally:await runner.cleanup()
if __name__=='__main__':asyncio.run(capture())
