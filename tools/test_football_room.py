"""Run python -B -m unittest tools.test_football_room. Only uses loopback."""
import asyncio
from pathlib import Path
import secrets
import sys
import unittest

from aiohttp.test_utils import TestClient, TestServer

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from room_server import create_app
from tools.test_room_server import closed, read


async def football(ws, op, **fields):
    await ws.send_json({"t": "football", "op": op, **fields})


async def match(ws, check=lambda m: True):
    frame = await read(ws, "players", lambda f: f.get("football", {}).get("match")
                       and check(f["football"]["match"]))
    return frame["football"]["match"]


def ids(m):
    return [p["id"] for p in m["people"]]


class FootballRoom(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        key = secrets.token_urlsafe(24)
        self.path = f"/r/{key}/socket"
        server = TestServer(create_app(key, ROOT / "PLAY.txt"), host="127.0.0.1")
        self.client = TestClient(server)
        await self.client.start_server()
        self.addAsyncCleanup(self.client.close)
        self.origin = str(server.make_url("/")).rstrip("/")

    async def seat(self, i, token=None):
        ws = await self.client.ws_connect(self.path, origin=self.origin)
        await ws.send_json({"t": "join", "token": token or secrets.token_hex(16),
                            "slot": i, "basket": True, "name": f"同学{i}"})
        self.assertEqual((await read(ws, "welcome"))["id"], i)
        return ws

    async def test_seven_observe_one_pass_and_reception(self):
        # Seat order differs from arrival order. Derive the aim from the live scene.
        seats = [5, 0, 3, 1, 2, 4, 6]
        peers = []
        for i in seats:
            ws = await self.seat(i)
            await football(ws, "join")
            peers.append(ws)
            await match(ws, lambda m: len(m["people"]) == len(peers))
        views = await asyncio.gather(*(match(w, lambda m: len(ids(m)) == 7) for w in peers))
        for m in views:
            self.assertEqual(set(ids(m)), set(seats))
            self.assertEqual(m["owner"], 5)
        mate = next(q for q in views[0]["people"] if q["id"] == 0)
        await football(peers[0], "kick", kind="pass", foot="right",
                       x=mate["x"], z=mate["z"], mate=0, power=.05)
        for kind, who in (("kick", 5), ("receive", 0)):
            views = await asyncio.gather(*(match(w, lambda m: m["event"]["kind"] == kind)
                                           for w in peers))
            for m in views:
                self.assertEqual(m["event"], views[0]["event"])
                self.assertEqual(m["event"]["id"], who)
                self.assertEqual(m["last"], who)
                self.assertEqual(m["ball"]["from"], who)

    async def test_solo_and_walkers_cannot_see_or_change_shared_ball(self):
        player, solo, walker = [await self.seat(i) for i in range(3)]
        await football(player, "join")
        initial = await match(player)
        await football(solo, "solo")
        await football(solo, "reset")
        await football(walker, "reset")
        # Name changes are ordering barriers after the ignored commands.
        await solo.send_json({"t": "name", "name": "练球"})
        await walker.send_json({"t": "name", "name": "漫游"})
        for ws in (player, solo, walker):
            f = await read(ws, "players", lambda f: [p["name"] for p in f["players"]][1:]
                           == ["练球", "漫游"])
            self.assertEqual([p.get("football") for p in f["players"]], ["shared", "solo", None])
            if ws is solo:
                self.assertEqual(f["football"], {"mode": "solo", "match": None})
            elif ws is walker:
                self.assertNotIn("football", f)
            else:
                m = f["football"]["match"]
                self.assertEqual(ids(m), [0])
                self.assertEqual(m["event"], initial["event"])
                self.assertEqual(m["ball"]["z"], initial["ball"]["z"])

    async def test_return_to_saved_position_and_same_seat(self):
        player, visitor = await self.seat(0), await self.seat(1)
        original = [399, .72, 507, .123, 0, .5, 0]
        await player.send_json({"t": "move", "state": original})
        for op in ("join", "solo"):
            await football(player, op)
            await read(player, "players", lambda f: "football" in f)
            await player.send_json({"t": "pick", "slot": 4})
            await player.send_json({"t": "move", "state": [0] * 7})
            await player.send_json({"t": "basket", "act": "join"})
            await player.send_json({"t": "hide", "op": "join"})
            await player.send_json({"t": "duel", "c": True})
            await player.send_json({"t": "name", "name": op})
            f = await read(visitor, "players", lambda f: f["players"][0]["name"] == op)
            self.assertIsNone(f["players"][0]["state"])
            self.assertNotIn("hiding", f["players"][0])
            self.assertNotIn(0, f["basket"]["members"])
            await football(player, "leave")
            f = await read(player, "players", lambda f: "football" not in f)
            self.assertNotIn("hide", f)
            self.assertEqual(f["players"][0]["id"], 0)
            self.assertEqual(f["players"][0]["state"], original)
            self.assertNotIn("d", f["players"][0])
        await player.send_json({"t": "basket", "act": "join"})
        await read(visitor, "players", lambda f: 0 in f["basket"]["members"])

    async def test_basket_and_hide_refuse_both_football_modes(self):
        basket, hide = await self.seat(0), await self.seat(1)
        await basket.send_json({"t": "move", "state": [399, .72, 507, 0, 0, 0, 0]})
        await basket.send_json({"t": "basket", "act": "join"})
        await read(basket, "players", lambda f: 0 in f["basket"]["members"])
        await hide.send_json({"t": "hide", "op": "join"})
        await read(hide, "players", lambda f: "hide" in f)
        for ws in (basket, hide):
            for op in ("join", "solo"):
                await football(ws, op)
                self.assertTrue((await read(ws, "footballError"))["error"])
        f = await read(hide, "players")
        self.assertIn("hide", f)
        self.assertIn(0, f["basket"]["members"])
        self.assertFalse(any(p.get("football") for p in f["players"]))

    async def test_disconnect_and_socket_replacement_release_the_pitch(self):
        host = await self.seat(2)
        await football(host, "join")
        await match(host)
        token = secrets.token_hex(16)
        guest = await self.seat(6, token)
        await football(guest, "join")
        await match(guest, lambda m: len(ids(m)) == 2)
        await host.close()
        m = await match(guest, lambda m: ids(m) == [6])
        self.assertEqual(m["owner"], 6)
        incoming = await self.seat(2)
        await football(incoming, "join")
        await match(incoming, lambda m: len(ids(m)) == 2)
        replacement = await self.seat(6, token)
        self.assertEqual(await closed(guest), 4001)
        self.assertEqual((await match(incoming, lambda m: ids(m) == [2]))["owner"], 2)
        self.assertNotIn("football", await read(replacement, "players"))
        await football(replacement, "join")
        await match(incoming, lambda m: set(ids(m)) == {2, 6})

    async def test_invalid_kick_only_removes_sender(self):
        a, b = await self.seat(1), await self.seat(3)
        await football(a, "join")
        await match(a)
        await football(b, "join")
        await match(a, lambda m: 3 in ids(m))
        await football(b, "kick", kind="shot", foot="left", x=0, z=-43, power=2)
        self.assertEqual(await closed(b), 1008)
        await match(a, lambda m: ids(m) == [1])
        await football(a, "kick", kind="shot", foot="left", x=0, z=-43)
        m = await match(a, lambda m: m["event"]["kind"] == "goal")
        self.assertEqual(m["goals"], 1)
        self.assertEqual(m["event"]["id"], 1)


if __name__ == "__main__":
    unittest.main()
