"""Opt-in end-to-end public room smoke test. Never print full invitation keys."""
import asyncio, hashlib, json, secrets, sys
from pathlib import Path
from urllib.parse import urlsplit
import aiohttp
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from launcher import CampusHost, HTML

async def verify(local,public):
    async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=30,connect=10),trust_env=True) as s:
        async with s.get(public,allow_redirects=False) as r:
            body=await r.read()
            print('public GET',r.status,len(body),'bytes',flush=True)
            assert r.status==200 and hashlib.sha256(body).digest()==hashlib.sha256(HTML.read_bytes()).digest()
        async def connect(url):
            u=urlsplit(url)
            return await s.ws_connect(f'{u.scheme}://{u.netloc}{u.path}socket',origin=f'{u.scheme}://{u.netloc}')
        async def join(ws):
            await ws.send_json(dict(t='join',token=secrets.token_hex(16),name='联机测试'))
            msg=await ws.receive_json()
            assert msg['t']=='welcome',msg['t']
            return msg['id']
        async def see(ws,seat,expected):
            while True:
                msg=await ws.receive_json()
                if msg['t']=='players' and any(i['id']==seat and i['state']==expected for i in msg['players']):return
        async with asyncio.timeout(25):
            a=await connect(local)
            try:
                b=await connect(public)
                try:
                    ia,ib=await join(a),await join(b)
                    assert ia!=ib
                    x=[348,0,448,2.58,0.6,1.55,0]
                    y=[350,0,447,1.14,1,2.85,1.2]
                    await a.send_json({'t':'move','state':x})
                    await b.send_json({'t':'move','state':y})
                    await asyncio.gather(see(b,ia,x),see(a,ib,y))
                    print('HTTPS, WSS, both directions verified',flush=True)
                finally:await b.close()
            finally:await a.close()

async def main():
    h=None
    try:
        if sys.argv[1]=='--temporary':
            h=CampusHost()
            await h.setup()
            await h.share()
            await h.startup
            state=h.snapshot()
        else:
            admin=Path(sys.argv[1]).read_text('utf8')
            async with aiohttp.ClientSession() as s:
                async with s.get(admin+'state') as r:state=await r.json()
        if not state['url']:raise RuntimeError(state.get('error') or state['phase'])
        print("Tunnel registered",urlsplit(state['url']).hostname,flush=True)
        for i in range(5):
            try:
                await verify(state['local'],state['url'])
                return
            except (aiohttp.ClientError,OSError,TimeoutError,AssertionError) as e:
                print(type(e).__name__,getattr(e,'status',''),getattr(e,'os_error',''),flush=True)
                if i==4:raise SystemExit(1)
                await asyncio.sleep(2+i)
    finally:
        if h:await h.close()

if __name__=='__main__':asyncio.run(main())
