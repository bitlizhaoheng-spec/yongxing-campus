"""Exercise the owner UI and private/public listener separation without a tunnel."""
import asyncio
import sys
from pathlib import Path
from unittest import IsolatedAsyncioTestCase, main
from unittest.mock import AsyncMock, patch
from aiohttp import ClientSession
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from launcher import CampusHost

class TestHost(IsolatedAsyncioTestCase):
    async def test_panel(self):
        host=CampusHost()
        await host.setup()
        self.addAsyncCleanup(host.close)
        base=host.admin_url
        host_headers={'Origin':host.admin_origin,'X-Campus':'host'}
        async with ClientSession() as s:
            resp=await s.get(base)
            self.assertIn('永兴',await resp.text())
            async with s.get(base+'cover.jpg') as r:
                self.assertEqual(r.status,200)
                await r.read()
            self.assertEqual((await s.get(base+'state')).status,200)
            self.assertEqual((await s.get(base+'state',headers={'Host':'example.invalid'})).status,403)
            self.assertEqual((await s.get('http://127.0.0.1:'+str(host.port)+host.admin_path+'state')).status,404)
            async with s.get(host.local) as r:
                self.assertEqual(r.status,200)
                await r.read()
            self.assertEqual((await s.post(base+'share')).status,403)
            self.assertEqual((await s.post(base+'stop',headers={'Origin':'https://example.invalid','X-Campus':'host'})).status,403)
            tunnel=AsyncMock()
            tunnel.url="https://test.example"
            tunnel.alive=lambda:True
            with patch('launcher.start_tunnel',new=AsyncMock(return_value=tunnel)) as fn, patch('launcher.check_tunnel',new=AsyncMock()):
                self.assertEqual((await s.post(base+'share',headers=host_headers)).status,200)
                await asyncio.sleep(.01)
                state=await (await s.get(base+'state')).json()
                self.assertEqual(state['url'],tunnel.url+host.game_path+'#freewalk')
                self.assertNotIn(host.admin_path,str(state))
                fn.assert_awaited_once_with(host.port)
                await s.post(base+'private',headers=host_headers)
                tunnel.close.assert_awaited_once()
                self.assertFalse((await (await s.get(base+'state')).json())['url'])
            await s.post(base+'stop',headers=host_headers)
            await asyncio.wait_for(host.wait(),1)

if __name__=='__main__': main()
