"""Start a room and a separate local-only management panel. Python >=3.11."""
import argparse
import asyncio
import secrets
import time
import webbrowser
from pathlib import Path

from aiohttp import ClientSession, ClientError, web

from room_server import ROOM, HEADERS, create_app
from quicklink import start_tunnel

ROOT = Path(__file__).resolve().parent
HTML = ROOT / "dist" / "trial" / "index.html"
HOST_HEADERS = {**HEADERS, "Content-Security-Policy":
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self'; "
    "connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}


async def check_tunnel(tunnel, path):
    """Wait for DNS and the public WSS upgrade, without occupying a player seat."""
    reason = '连接中断'
    for delay in (1, 2, 3, 5):
        if not tunnel.alive():
            break
        await asyncio.sleep(delay)
        try:
            async with ClientSession(trust_env=True) as session, asyncio.timeout(12):
                async with session.get(tunnel.url+path,allow_redirects=False) as r:
                    if r.status!=200 or (await r.read())!=HTML.read_bytes():
                        reason = f'网页返回 {r.status}'
                        continue
                async with session.ws_connect(tunnel.url+path+'socket',origin=tunnel.url):
                    return
        except (ClientError, OSError, TimeoutError) as exc:
            reason = type(exc).__name__
    raise RuntimeError(f'外网未通过连接检查（{reason}）。已关闭临时隧道，请稍后再试。')


class CampusHost:
    def __init__(self):
        self.runners = []
        self.game_path = f"/r/{secrets.token_urlsafe(24)}/"
        self.admin_path = f"/host/{secrets.token_urlsafe(32)}/"
        self.finished = asyncio.Event()
        self.tunnel = self.startup = None
        self.error = ""
        self.progress = ""
        self.seen = time.monotonic()
        self.expires = None
        self.closing = False
        self.lock = asyncio.Lock()

    async def listen(self, app):
        runner = web.AppRunner(app, access_log=None, shutdown_timeout=2)
        await runner.setup()
        self.runners.append(runner)
        await web.TCPSite(runner, "127.0.0.1", 0).start()
        return runner.addresses[0][1]

    async def setup(self):
        if not HTML.is_file():
            raise RuntimeError("缺少联机试玩页，请在工程目录执行 python tools/build_preview.py")
        # Never fall back to the personal, unredacted dist/index.html.
        data = HTML.read_bytes()
        if not all(s in data for s in (b'yx-trial-v1', b'makeCampusSession', b'noindex,nofollow')) or \
                any(s in data for s in (b'local-campus/', b'local-landscapes/', b'file:///')):
            raise RuntimeError("请用 tools/build_preview.py 重新生成匿名联机版。")
        game = create_app(self.game_path.split('/')[2], HTML)
        self.room = game[ROOM]
        self.port = await self.listen(game)
        self.local = f"http://127.0.0.1:{self.port}{self.game_path}#freewalk"
        admin = web.Application(client_max_size=256)
        admin.router.add_get(self.admin_path, self.panel)
        admin.router.add_get(self.admin_path+"cover.jpg", self.cover)
        admin.router.add_get(self.admin_path+"state", self.state)
        admin.router.add_post(self.admin_path+"{op:share|private|stop}", self.command)
        self.admin_origin = f"http://127.0.0.1:{await self.listen(admin)}"
        self.admin_url = self.admin_origin+self.admin_path

    def check(self, request):
        if 'http://'+request.host != self.admin_origin or request.remote!='127.0.0.1':
            raise web.HTTPForbidden()
        if request.method == 'POST' and (request.headers.get('Origin') != self.admin_origin
                or request.headers.get('X-Campus') != 'host'):
            raise web.HTTPForbidden()

    async def panel(self, request):
        self.check(request)
        self.seen = time.monotonic()
        return web.Response(body=(ROOT/"host.html").read_bytes(), content_type="text/html",
                            charset="utf-8", headers=HOST_HEADERS)

    async def cover(self, request):
        self.check(request)
        return web.Response(body=(ROOT/"preview"/"room.jpg").read_bytes(),
                            content_type="image/jpeg",headers=HOST_HEADERS)

    def snapshot(self):
        live = not self.startup and self.tunnel and self.tunnel.alive()
        return {
            'local': self.local,
            'expires': self.expires,
            'progress': self.progress,
            'url': self.tunnel.url+self.game_path+'#freewalk' if live else '',
            'phase': 'closed' if self.closing else 'starting' if self.startup else
                     'online' if live else 'local',
            'seats': {p.id: p.name or f'同学{p.id+1}' for p in self.room.players.values()},
            'error': self.error or ('临时外网已断开，请重新开启。' if self.tunnel and not live and not self.startup else '')
        }

    async def state(self, request):
        self.check(request)
        self.seen = time.monotonic()
        return web.json_response(self.snapshot(),headers=HOST_HEADERS)

    async def command(self, request):
        self.check(request)
        async with self.lock:
            op = request.match_info['op']
            if self.closing:
                raise web.HTTPGone()
            if op == 'stop':
                self.closing = True
                asyncio.get_running_loop().call_later(.15,self.finished.set)
            elif op == 'share':
                await self.share()
            else:
                await self.unshare()
            return web.json_response(self.snapshot(),headers=HOST_HEADERS)

    async def connect(self):
        try:
            for attempt in range(1,5):
                pending = None
                try:
                    self.progress = f'正在申请临时链接 · 第 {attempt} 次'
                    pending = await start_tunnel(self.port)
                    self.progress = f'正在检查游戏网页与实时连接 · 第 {attempt} 次'
                    await check_tunnel(pending, self.game_path)
                    self.tunnel, pending = pending, None
                    self.error = ''
                    return
                except RuntimeError as e:
                    self.error = str(e)
                    if '校验' in self.error or '下载' in self.error:
                        return
                except Exception:
                    self.error = '无法建立外网连接。请检查网络后重试。'
                finally:
                    if pending:
                        await pending.close()
                if attempt<4:
                    await asyncio.sleep(1)
        finally:
            self.progress = ""
            self.startup = None

    async def share(self):
        if self.startup or (self.tunnel and self.tunnel.alive()):
            return
        await self.unshare()
        self.startup = asyncio.create_task(self.connect())

    async def unshare(self):
        if self.startup:
            task = self.startup
            task.cancel()
            await asyncio.gather(task,return_exceptions=True)
            self.startup = None
        if self.tunnel:
            await self.tunnel.close()
            self.tunnel = None
        self.error = ''

    async def close(self):
        self.closing = True
        async with self.lock:
            await self.unshare()
        for runner in reversed(self.runners):
            await runner.cleanup()
        self.runners.clear()

    async def wait(self):
        while not self.finished.is_set():
            try:
                await asyncio.wait_for(self.finished.wait(),timeout=5)
            except TimeoutError:
                # Enough margin for browser background timer throttling.
                if (time.time()>=self.expires if self.expires else time.monotonic()-self.seen>240):
                    self.finished.set()


async def run(args):
    host = CampusHost()
    ticket = None
    try:
        await host.setup()
        if args.minutes:
            host.expires=time.time()+60*args.minutes
        if args.ticket:
            with args.ticket.open("x",encoding="utf-8") as f:
                f.write(host.admin_url)
            ticket = args.ticket
        print("房主管理面板（仅本机打开，请不要转发）",host.admin_url,flush=True)
        print("玩的时候请保留面板。点「结束开服」或按 Ctrl+C 关服。",flush=True)
        if args.share:
            await host.share()
        if not args.no_browser:
            webbrowser.open(host.admin_url)
        await host.wait()
    finally:
        await host.close()
        if ticket:
            ticket.unlink(missing_ok=True)

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--no-browser",action="store_true")
    parser.add_argument("--ticket",type=Path,help="write an ephemeral local management URL")
    parser.add_argument("--share",action="store_true",help="explicitly start a public quick tunnel")
    parser.add_argument("--minutes",type=int,choices=range(1,241),metavar="1-240",
                        help="temporary session with a fixed expiry instead of the panel heartbeat")
    try:
        asyncio.run(run(parser.parse_args()))
    except KeyboardInterrupt:
        pass
    except (RuntimeError,OSError) as exc:
        raise SystemExit(str(exc))
