"""Run with python -B tools/test_room_server.py. No network beyond loopback."""
import asyncio
import json
from pathlib import Path
import secrets
import sys
import unittest
from unittest.mock import patch

from aiohttp import WSServerHandshakeError, WSMsgType
from aiohttp.test_utils import TestClient, TestServer

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from room_server import create_app


STATE = [123, 0.5, -456, 314, 5.1, 0.4, 1.55]


async def read(ws, kind=None, check=lambda frame: True):
    async with asyncio.timeout(3):
        while True:
            frame = await ws.receive_json()
            if (not kind or frame["t"] == kind) and check(frame):
                return frame


async def closed(ws):
    async with asyncio.timeout(3):
        while not ws.closed:
            if (await ws.receive()).type == WSMsgType.CLOSE:
                break
    return ws.close_code


class RoomTest(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.key = secrets.token_urlsafe(24)
        self.page = "/r/" + self.key + "/"
        self.path = self.page + "socket"
        self.fixture = ROOT / "PLAY.txt"
        server = TestServer(create_app(self.key, self.fixture), host="127.0.0.1")
        self.client = TestClient(server)
        await self.client.start_server()
        self.addAsyncCleanup(self.client.close)
        self.origin = str(server.make_url("/")).rstrip("/")

    async def connect(self):
        return await self.client.ws_connect(self.path, origin=self.origin)

    async def join(self, i, seat=None, full=False):
        ws = await self.connect()
        packet = {"t": "join", "token": f"{i:032x}", "name": f"同学{i}"}
        if seat is not None:
            packet["slot"] = seat
        await ws.send_json(packet)
        received = await read(ws)
        if full:
            self.assertEqual(received, {"t": "full"})
            self.assertEqual(await closed(ws), 1000)
            return
        self.assertEqual(received["t"], "welcome")
        return ws, received["id"]

    async def test_private_routes(self):
        for method, path in [
            ("GET", "/"), ("GET", "/r/bad/"), ("GET", self.page + "PLAY.txt"),
            ("POST", self.page), ("HEAD", self.page), ("GET", "/r/bad/socket"),
        ]:
            async with self.client.request(method, path) as res:
                self.assertEqual(res.status, 404)
                self.assertEqual(await res.read(), b"")
        for accept, compressed in [("gzip, deflate", True), ("gzip;q=0", False)]:
            async with self.client.get(self.page, headers={"Accept-Encoding": accept}) as res:
                self.assertEqual(res.status, 200)
                self.assertEqual(res.content_type, "text/html")
                self.assertEqual("Content-Encoding" in res.headers, compressed)
                self.assertIn("no-store", res.headers["Cache-Control"])
                self.assertEqual(res.headers["Referrer-Policy"], "no-referrer")
                self.assertEqual(await res.read(), self.fixture.read_bytes())

    async def test_origins(self):
        for origin in [None, "null", "http://127.0.0.1", self.origin + ".example.org",
                       self.origin + "/", "https://another.example.org"]:
            with self.assertRaises(WSServerHandshakeError) as exc:
                await self.client.ws_connect(self.path, origin=origin)
            self.assertEqual(exc.exception.status, 403)
        headers = {"Host": "tunnel.example.org"}
        with self.assertRaises(WSServerHandshakeError):
            await self.client.ws_connect(self.path, headers=headers, origin="http://tunnel.example.org")
        ws = await self.client.ws_connect(self.path, headers=headers, origin="https://tunnel.example.org")
        await ws.close()

    async def test_capacity_move_takeover_and_disconnect(self):
        players = []
        for i in range(7):
            ws, seat = await self.join(i, 0)
            self.assertEqual(seat, i)
            players.append(ws)
        await self.join(7, full=True)
        first = players[0]
        await players[4].send_json({"t": "move", "state": STATE})
        frame = await read(first, "players", lambda f: len(f["players"]) == 7 and
                           f["players"][4]["state"] == STATE)
        self.assertEqual([p["id"] for p in frame["players"]], list(range(7)))
        for p in frame["players"]:
            self.assertEqual(set(p), {"id", "name", "state"})
            self.assertNotIn(f"{p['id']:032x}", json.dumps(frame))
        resumed, seat = await self.join(4, 1)
        self.assertEqual(seat, 4)
        self.assertEqual(await closed(players[4]), 4001)
        await resumed.send_json({"t": "name", "name": "新同学"})
        await read(first, "players", lambda f: len(f["players"]) == 7 and
                   f["players"][4] == {"id": 4, "name": "新同学", "state": None})
        await self.join(8, full=True)
        await resumed.close()
        await read(first, "players", lambda f: len(f["players"]) == 6 and
                   all(p["id"] != 4 for p in f["players"]))
        replacement, seat = await self.join(8)
        self.assertEqual(seat, 4)
        self.assertIsNone((await read(replacement, "players"))["players"][4]["state"])

    async def test_pick_name_and_rejoin(self):
        first, _ = await self.join(1, 1)
        other, _ = await self.join(3, 3)
        await first.send_json({"t": "pick", "slot": 3})
        self.assertEqual(await read(first, "taken"), {"t": "taken"})
        await first.send_json({"t": "name", "name": " <小明>\u200b "})
        await first.send_json({"t": "move", "state": STATE})
        await first.send_json({"t": "pick", "slot": 5})
        self.assertEqual(await read(first, "welcome"), {"t": "welcome", "id": 5})
        expected = {"id": 5, "name": "小明", "state": STATE}
        async with asyncio.timeout(2):
            while True:
                frame = await read(other)
                self.assertEqual(frame["t"], "players")
                if expected in frame["players"]:
                    self.assertEqual([p["id"] for p in frame["players"]], [3, 5])
                    break
        await first.close()
        await read(other, "players", lambda f: len(f["players"]) == 1)
        resumed, seat = await self.join(1, 2)
        self.assertEqual(seat, 5)
        self.assertIsNone((await read(resumed, "players"))["players"][1]["state"])

    async def test_seven_moving_players(self):
        # Match the launcher. IsolatedAsyncioTestCase enables expensive asyncio
        # stack capture for every timer and network callback by default.
        loop = asyncio.get_running_loop()
        self.addCleanup(loop.set_debug, loop.get_debug())
        loop.set_debug(False)
        joined = await asyncio.gather(*(self.join(i, i) for i in range(7)))

        async def move(ws, seat):
            for frame in range(41):
                await ws.send_json({"t": "move", "state": [frame, seat, *STATE[2:]]})
                await asyncio.sleep(0.05)

        async def watch(ws):
            times = []
            while True:
                frame = await read(ws, "players", lambda f: len(f["players"]) == 7 and
                                   all(p["state"] is not None for p in f["players"]))
                states = [p["state"] for p in frame["players"]]
                self.assertEqual([s[1] for s in states], list(range(7)))
                times.append(asyncio.get_running_loop().time())
                if all(s[0] == 40 for s in states):
                    self.assertGreater(len(times), 1)
                    return round((len(times) - 1) / (times[-1] - times[0]), 2)

        async with asyncio.timeout(8):
            result = await asyncio.gather(*(move(ws, i) for ws, i in joined),
                                          *(watch(ws) for ws, i in joined))
        print("Seven moving peers, observed snapshot Hz:", result[7:])

    async def test_hair_and_default_name(self):
        ws = await self.connect()
        await ws.send_json({"t": "join", "token": "a" * 32, "name": "", "hair": False, "slot": 6})
        self.assertEqual((await read(ws, "players"))["players"], [
            {"id": 6, "name": "同学7", "state": None, "hair": False}])
        await ws.send_json({"t": "name", "hair": True})
        await ws.send_json({"t": "pick", "slot": 0})
        await read(ws, "welcome")
        self.assertEqual((await read(ws, "players"))["players"], [
            {"id": 0, "name": "同学1", "state": None, "hair": True}])
        await ws.send_json({"t": "name", "name": "新名字", "hair": None})
        frame = await read(ws, "players", lambda f: f["players"][0]["name"] == "新名字")
        self.assertNotIn("hair", frame["players"][0])

    async def test_limits(self):
        with patch("room_server.JOIN_TIMEOUT", 0.05):
            self.assertEqual(await closed(await self.connect()), 1008)
        for bad in [{"token": "x"}, {"name": "明" * 13}, {"slot": True}, {"slot": -1}, {"hair": 1}]:
            ws = await self.connect()
            await ws.send_json({"t": "join", "name": "甲", "token": "0" * 32, **bad})
            self.assertEqual(await closed(ws), 1008)
        for index, value in [(0, True), (1, 2001), (2, -2001), (3, float("nan")),
                             (4, -1), (4, 51), (5, float("inf")), (6, 2.1)]:
            ws, _ = await self.join(1)
            bad = STATE.copy()
            bad[index] = value
            await ws.send_json({"t": "move", "state": bad})
            self.assertEqual(await closed(ws), 1008)
        ws = await self.connect()
        await ws.send_str("x" * 2048)
        self.assertEqual(await closed(ws), 1009)
        ws, _ = await self.join(1)
        for _ in range(12):
            await ws.send_json({"t": "pick", "slot": 3})
        self.assertEqual(await closed(ws), 1008)


if __name__ == "__main__":
    unittest.main(verbosity=2)
