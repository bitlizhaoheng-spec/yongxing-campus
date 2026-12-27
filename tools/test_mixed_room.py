"""Seven loopback clients in one room: two dueling, two playing ball, three hiding."""
import asyncio
from math import pi
from pathlib import Path
import secrets
import sys
import unittest

from aiohttp.test_utils import TestClient, TestServer

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from room_server import create_app
from tools.test_basketball_room import action as basket, everyone, position
from tools.test_duel import state
from tools.test_hide_room import action as hide, game, hidden, receive


class MixedRoomTest(unittest.IsolatedAsyncioTestCase):
    async def test_push_aim_and_private_hide_views(self):
        key = secrets.token_urlsafe(24)
        app = create_app(key, ROOT / "dist" / "trial" / "index.html")
        server = TestServer(app, host="127.0.0.1")
        async with TestClient(server) as client:
            origin = str(server.make_url("/")).rstrip("/")
            peers = []
            for i in range(7):
                ws = await client.ws_connect(f"/r/{key}/socket", origin=origin)
                await ws.send_json({"t": "join", "token": secrets.token_hex(16),
                                    "slot": i, "basket": True})
                self.assertEqual((await receive(ws, "welcome"))["id"], i)
                start = state(i * 1.8, i * pi) if i < 2 else position(-33 + 3 * (i - 2), -13.6)
                await ws.send_json({"t": "move", "state": start})
                await ws.send_json({"t": "duel"})
                peers.append(ws)

            for ws in peers[2:4]:
                await basket(ws, "join")
            for ws in peers[4:]:
                await hide(ws, "join")
            # Arrival order across sockets can differ from send order.
            lobby = await hidden(peers[4], lambda h: all(h["seats"][4:]))
            await hide(peers[lobby["host"]], "start")
            views = await asyncio.gather(*(game(ws) for ws in peers[4:]))
            self.assertCountEqual([g["me"]["role"] for g in views], ["hide", "hide", "seek"])

            await basket(peers[2], "reach")
            await everyone(peers, lambda b: b["owner"] == 2)
            await basket(peers[2], "aim", side=0, lift=0)
            await everyone(peers, lambda b: b["aim"] is not None)
            await peers[0].send_json({"t": "duel", "act": "push"})

            def hit(frame):
                return any(p["id"] == 1 and p.get("d", {}).get("hit", 0) > 0
                           for p in frame["players"])

            frames = await asyncio.gather(*(receive(ws, check=hit) for ws in peers))
            for i, frame in enumerate(frames):
                rows = {p["id"]: p for p in frame["players"]}
                self.assertEqual(set(rows), set(range(7)))
                self.assertEqual(rows[0]["d"]["act"], "push")
                self.assertCountEqual(frame["basket"]["members"], [2, 3])
                self.assertEqual(frame["basket"]["owner"], 2)
                self.assertIsNotNone(frame["basket"]["aim"])
                self.assertEqual({k for k, p in rows.items() if p["state"] is None}, {4, 5, 6})
                if i < 4:
                    self.assertNotIn("hide", frame)
                else:
                    view = frame["hide"]
                    self.assertEqual(view["id"], i)
                    self.assertEqual(view["game"]["phase"], "hide")
                    self.assertEqual(view["game"]["me"]["key"], views[i - 4]["me"]["key"])


if __name__ == "__main__":
    unittest.main()
