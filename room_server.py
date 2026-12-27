"""One ephemeral seven-seat room. The launcher owns the loopback listener."""
import asyncio
import gzip
import json
import re
import unicodedata
from collections import OrderedDict
from dataclasses import dataclass, field
from pathlib import Path

from aiohttp import WSMsgType, web

from duel import Duel, advance, control, release
from basketball import Court
from hide_room import HideRoom
from pitch import Pitch


SEATS = range(7)
JOIN_TIMEOUT = 5
HEADERS = {
    "Cache-Control": "private, no-store, max-age=0",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "X-Robots-Tag": "noindex, nofollow",
}


def same_origin(request):
    origins = request.headers.getall("Origin", [])
    hosts = request.headers.getall("Host", [])
    if len(origins) != 1 or len(hosts) != 1:
        return False
    # Compare the external authority directly. HTTPS may end at the tunnel.
    host = hosts[0].lower()
    origin = origins[0].lower()
    if not re.fullmatch(r"(?:[a-z0-9.-]+|\[::1\])(?::[0-9]{1,5})?", host):
        return False
    local = re.fullmatch(r"(?:localhost|127\.0\.0\.1|\[::1\])(?::[0-9]{1,5})?", host)
    return origin == "https://" + host or bool(local and origin == "http://" + host)


def nickname(value):
    if not isinstance(value, str) or len(value) > 12:
        raise ValueError
    value = unicodedata.normalize("NFKC", value)
    clean = re.sub(r"[^\u3400-\u4dbf\u4e00-\u9fff0-9a-zA-Z· _-]", "", value)
    return clean[:12].strip()


def hairstyle(value):
    if value is not None and type(value) is not bool:
        raise ValueError
    return value


def slot_id(value):
    if type(value) is not int or value not in SEATS:
        raise ValueError
    return value


def position(value):
    bounds = [(-2000, 2000)] * 3 + [(-1e6, 1e6), (0, 50), (-1e6, 1e6), (0, 2)]
    if not isinstance(value, list) or len(value) != len(bounds):
        raise ValueError
    for n, (low, high) in zip(value, bounds):
        if type(n) not in (int, float) or not low <= n <= high:
            raise ValueError
    return value


def unpack(msg):
    if msg.type != WSMsgType.TEXT:
        raise ValueError
    data = json.loads(msg.data)
    if not isinstance(data, dict):
        raise ValueError
    return data


@dataclass
class Player:
    ws: web.WebSocketResponse
    token: str
    id: int
    name: str
    hair: bool | None
    state: list | None = None
    duel: Duel = field(default_factory=Duel)
    duel_frames: bool = False
    basket_frames: bool = False
    football: str | None = None
    pending: asyncio.Event = field(default_factory=asyncio.Event)
    snapshot: str = ""

    async def send_snapshots(self):
        # Keep only the newest frame. A slow peer must never delay the others.
        try:
            while not self.ws.closed:
                await self.pending.wait()
                self.pending.clear()
                async with asyncio.timeout(2):
                    await self.ws.send_str(self.snapshot)
        except (TimeoutError, ConnectionError):
            await self.ws.close(drain=False)


class Room:
    def __init__(self):
        self.sockets = set()
        self.players = {}
        self.recent = OrderedDict()
        self.court = Court()
        self.hide = HideRoom()
        self.pitch = Pitch()

    def publish(self):
        if not self.players:
            return
        public = []
        for seat, p in sorted(self.players.items()):
            row = {"id": seat, "name": p.name or f"同学{seat + 1}", "state": p.state}
            if self.hide.contains(p):
                row.update(state=None, hiding=True)
            elif p.football:
                row.update(state=None, football=p.football)
            if p.hair is not None:
                row["hair"] = p.hair
            public.append(row)
        # The first duel message subscribes a peer to extended snapshots.
        # Keep the wire format byte-compatible for legacy walk-only clients.
        frames = {}
        basket = self.court.snapshot() if any(p.basket_frames for p in self.players.values()) else None
        match = self.pitch.snapshot() if self.pitch.members else None
        for p in self.players.values():
            hiding = self.hide.contains(p)
            # Never reuse another participant's masked scene or target ring.
            key = (p.duel_frames, p.basket_frames, p.id if hiding else None, p.football)
            if key not in frames:
                rows = public
                if p.duel_frames:
                    rows = [dict(row, d=self.players[row["id"]].duel.snapshot()) for row in public]
                frame = {"t": "players", "players": rows}
                if p.basket_frames:
                    frame["basket"] = basket
                if hiding:
                    frame["hide"] = self.hide.snapshot(p)
                elif p.football:
                    frame["football"] = {"mode": p.football, "match": match if p.football == "shared" else None}
                frames[key] = json.dumps(frame, ensure_ascii=False, separators=(",", ":"))
            p.snapshot = frames[key]
            p.pending.set()

    async def tick(self):
        clock = asyncio.get_running_loop().time
        deadline = last = clock()
        while True:
            # Schedule against the clock so Windows timer granularity does not
            # accumulate rounding error. Skip missed ticks after a long pause.
            deadline += 1 / 16
            await asyncio.sleep(max(0, deadline - clock()))
            now = clock()
            self.hide.advance(self.players, now, now - last)
            self.court.advance(self.players, now, now - last)
            if self.pitch.members:
                self.pitch.advance(self.players, now, now - last)
            # Players on court are not targets for grabs, strikes or sprint collisions.
            walkers = {i: p for i, p in self.players.items()
                       if i not in self.court.members and not self.hide.contains(p) and not p.football}
            advance(walkers, now, now - last)
            last = now
            self.publish()
            if clock() - deadline >= 1 / 16:
                deadline = clock()

    async def lifecycle(self, app):
        task = asyncio.create_task(self.tick())
        try:
            yield
        finally:
            task.cancel()
            await asyncio.gather(task, return_exceptions=True)
            await self.hide.close()

    async def shutdown(self, app):
        await asyncio.gather(*(ws.close(code=1001, drain=False) for ws in list(self.sockets)))

    def join(self, ws, data):
        token = data.get("token")
        if data.get("t") != "join" or not isinstance(token, str) or not re.fullmatch("[0-9a-f]{32}", token):
            raise ValueError
        name = nickname(data.get("name", ""))
        hair = hairstyle(data.get("hair"))
        requested = slot_id(data["slot"]) if "slot" in data else None
        old = next((p for p in self.players.values() if p.token == token), None)
        choices = [self.recent.pop(token, None), requested, *SEATS]
        seat = old.id if old else next((i for i in choices if i is not None and i not in self.players), None)
        if seat is None:
            return None, None
        p = Player(ws, token, seat, name, hair)
        p.basket_frames = data.get("basket") is True
        # Commit before yielding, including when replacing another socket.
        if old:
            self.court.leave(old)
            self.pitch.leave(old)
            release(self.players, old, leaving=True)
            if self.hide.contains(old):
                p.state = old.state
        self.players[seat] = p
        self.hide.reconnect(p)
        return p, old

    def leave(self, p):
        if self.players.get(p.id) is p:
            self.court.leave(p)
            self.pitch.leave(p)
            release(self.players, p, leaving=True)
            self.hide.disconnect(p)
            del self.players[p.id]
            self.recent[p.token] = p.id
            if len(self.recent) > 32:
                self.recent.popitem(last=False)
            self.publish()

    async def play(self, p):
        ws = p.ws
        clock = asyncio.get_running_loop().time
        last = clock()
        frames, commands, inputs = 80, 8, 25
        async for msg in ws:
            if self.players.get(p.id) is not p:
                break
            now = clock()
            frames = min(80, frames + (now - last) * 60) - 1
            commands = min(8, commands + (now - last) * 5)
            inputs = min(25, inputs + (now - last) * 25)
            last = now
            if frames < 0:
                raise ValueError
            data = unpack(msg)
            kind = data.get("t")
            if kind == "football":
                op = data.get("op")
                if op in ("join", "solo", "leave"):
                    commands -= 1
                    if commands < 0:
                        raise ValueError
                else:
                    inputs -= 1
                    if inputs < 0:
                        raise ValueError
                error = None
                was = p.football
                if op == "leave":
                    self.pitch.leave(p)
                    p.football = None
                elif self.hide.contains(p) or p.id in self.court.members:
                    error = "请先退出当前游戏再踢足球"
                elif op in ("join", "solo"):
                    if not was:
                        if op == "join":
                            error = self.pitch.command(p, data, now)
                        if not error:
                            p.football = "shared" if op == "join" else "solo"
                elif was == "shared":
                    error = self.pitch.command(p, data, now)
                if error:
                    await ws.send_json({"t": "footballError", "error": error})
                if was != p.football:
                    release(self.players, p, leaving=True)
                    p.duel = Duel()
                    self.publish()
                continue
            if p.football and kind in ("move", "pick", "duel", "basket", "hide"):
                # The parent keeps the same seat and original walk coordinates.
                continue
            if kind == "hide":
                if data.get("op") == "input":
                    inputs -= 1
                    if inputs < 0:
                        raise ValueError
                else:
                    commands -= 1
                    if commands < 0:
                        raise ValueError
                was_in = self.hide.contains(p)
                if p.id in self.court.members:
                    error = "请先离开篮球场，再加入捉迷藏"
                else:
                    error = self.hide.command(self.players, p, data, now)
                if error:
                    await ws.send_json({"t": "hideError", "error": error})
                if was_in != self.hide.contains(p):
                    release(self.players, p, leaving=True)
                    p.duel = Duel()
                if data.get("op") != "input":
                    self.publish()
                continue
            if self.hide.contains(p) and kind in ("move", "pick", "duel", "basket"):
                # Retain the original walk location and seat until the player leaves.
                if kind == "pick":
                    await ws.send_json({"t": "hideError", "error": "请先退出捉迷藏再换座"})
                continue
            if kind == "move":
                p.state = position(data.get("state"))
                self.court.set_low(p, data.get("low", 0))
                continue
            if kind in ("duel", "basket"):
                inputs -= 1
                if inputs < 0:
                    raise ValueError
                if kind == "basket":
                    p.basket_frames = True
                    previous = p.id in self.court.members
                    self.court.command(self.players, p, data, now)
                    if not previous and p.id in self.court.members:
                        release(self.players, p, leaving=True)
                        p.duel = Duel()
                else:
                    if p.id not in self.court.members:
                        control({i: q for i, q in self.players.items()
                                 if i not in self.court.members and not self.hide.contains(q) and not q.football},
                                p, data, now)
                    p.duel_frames = True
                continue
            commands -= 1
            if commands < 0:
                raise ValueError
            if kind == "pick":
                seat = slot_id(data.get("slot"))
                if seat != p.id and seat in self.players:
                    await ws.send_json({"t": "taken"})
                    continue
                if seat != p.id:
                    self.court.leave(p)
                    release(self.players, p, leaving=True)
                    p.duel = Duel()
                del self.players[p.id]
                p.id = seat
                self.players[seat] = p
                self.hide.reconnect(p)
                await ws.send_json({"t": "welcome", "id": seat})
            elif kind == "name":
                name = nickname(data.get("name", p.name))
                p.hair = hairstyle(data.get("hair", p.hair))
                p.name = name
            else:
                raise ValueError
            self.publish()

    async def socket(self, request):
        if request.method != "GET":
            raise web.HTTPNotFound()
        if not same_origin(request):
            return web.Response(status=403, headers=HEADERS)
        if len(self.sockets) >= 24:
            return web.Response(status=503, headers=HEADERS)
        ws = web.WebSocketResponse(max_msg_size=1024, compress=False, heartbeat=12, timeout=1)
        ws.headers.update(HEADERS)
        if not ws.can_prepare(request).ok:
            return web.Response(status=400, headers=HEADERS)
        self.sockets.add(ws)
        p = writer = None
        try:
            await ws.prepare(request)
            async with asyncio.timeout(JOIN_TIMEOUT):
                p, old = self.join(ws, unpack(await ws.receive()))
            if p is None:
                await ws.send_json({"t": "full"})
                await ws.close()
                return ws
            await ws.send_json({"t": "welcome", "id": p.id})
            writer = asyncio.create_task(p.send_snapshots())
            self.publish()
            if old:
                await old.ws.close(code=4001, drain=False)
            await self.play(p)
        except (ValueError, RecursionError, TimeoutError):
            await ws.close(code=1008, drain=False)
        except ConnectionError:
            pass
        finally:
            self.sockets.discard(ws)
            if p:
                self.leave(p)
            if writer:
                writer.cancel()
                await asyncio.gather(writer, return_exceptions=True)
        return ws


@web.middleware
async def errors(request, handler):
    try:
        return await handler(request)
    except web.HTTPException as exc:
        status = 404 if exc.status == 405 else exc.status
    except Exception:
        status = 500
    return web.Response(status=status, headers=HEADERS)


ROOM = web.AppKey("campus.room", Room)


def create_app(key, html_path):
    """Serve a fixed page and its socket only. Use AppRunner(access_log=None)."""
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,128}", key):
        raise ValueError("Invalid room key")
    page = Path(html_path).read_bytes()
    compressed = gzip.compress(page, compresslevel=3, mtime=0)

    async def index(request):
        encodings = request.headers.get("Accept-Encoding", "").lower().split(",")
        gzip_ok = "gzip" in [item.strip() for item in encodings]
        headers = {**HEADERS, "Vary": "Accept-Encoding"}
        if gzip_ok:
            headers["Content-Encoding"] = "gzip"
        return web.Response(body=compressed if gzip_ok else page, content_type="text/html",
                            charset="utf-8", headers=headers)

    room = Room()
    app = web.Application(middlewares=[errors], client_max_size=1024)
    app[ROOM] = room
    app.router.add_get(f"/r/{key}/", index, allow_head=False)
    app.router.add_get(f"/r/{key}/socket", room.socket, allow_head=False)
    app.cleanup_ctx.append(room.lifecycle)
    app.on_shutdown.append(room.shutdown)
    return app
