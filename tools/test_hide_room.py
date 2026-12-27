"""Real campus WebSockets and the hide-and-seek engine, on loopback only.

Run `python -B tools/test_hide_room.py` from the room project.
"""
import asyncio
import json
from pathlib import Path
import secrets
import sys
import unittest

from aiohttp.test_utils import TestClient, TestServer

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from room_server import ROOM, create_app


async def action(ws, op, **params):
    await ws.send_json({"t": "hide", "op": op, **params})


async def receive(ws, kind="players", check=lambda f: True):
    # Ignore already queued walk snapshots. Give a cold Node worker time to
    # initialize the campus collision graph even on a busy Windows machine.
    async with asyncio.timeout(10):
        while True:
            frame = await ws.receive_json()
            if frame["t"] == kind and check(frame):
                return frame
            if frame["t"] == "hideError":
                raise AssertionError(frame.get("error"))
            if (frame.get("hide") or {}).get("error"):
                raise AssertionError(frame["hide"]["error"])


async def hidden(ws, check=lambda h: True):
    return (await receive(ws, check=lambda f: f.get("hide") and check(f["hide"])))["hide"]


async def game(ws, check=lambda g: True):
    return (await hidden(ws, lambda h: h.get("game") and check(h["game"])))["game"]


def actor(g, key):
    return next((a for a in g["actors"] if a[0] == key), None)


class HideRoomTest(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        key = secrets.token_urlsafe(24)
        self.path = f"/r/{key}/socket"
        self.tokens = [secrets.token_hex(16) for _ in range(7)]
        server = TestServer(create_app(key, ROOT / "PLAY.txt"), host="127.0.0.1")
        self.room = server.app[ROOM]
        self.client = TestClient(server)
        await self.client.start_server()
        self.addAsyncCleanup(self.client.close)
        self.origin = str(server.make_url("/")).rstrip("/")

    async def seat(self, i, *, basket=False):
        ws = await self.client.ws_connect(self.path, origin=self.origin)
        await ws.send_json({"t": "join", "token": self.tokens[i], "slot": i,
                            "name": f"同学甲{i}", "basket": basket})
        self.assertEqual((await receive(ws, "welcome"))["id"], i)
        return ws

    async def enroll(self, ws, i):
        await action(ws, "join")
        h = await hidden(ws, lambda h: h["seats"][i] and h["seats"][i]["online"])
        self.assertEqual(h["id"], i)
        self.assertEqual(len(h["seats"]), 7)
        self.assertEqual(h["seats"][i]["name"], f"同学甲{i}")
        self.assertIsNone(h["game"])
        return h

    async def refused(self, ws, op, **params):
        await action(ws, op, **params)
        self.assertTrue((await receive(ws, "hideError")).get("error"))

    async def test_opt_in_authority_bots_and_walker_privacy(self):
        host, guest, walker = [await self.seat(i) for i in (5, 2, 3)]
        self.assertEqual((await self.enroll(host, 5))["host"], 5)
        self.assertEqual((await self.enroll(guest, 2))["host"], 5)
        await guest.send_json({"t": "pick", "slot": 6})
        self.assertTrue((await receive(guest, "hideError")).get("error"))
        await self.refused(guest, "mode", mode="b")
        await self.refused(guest, "start")
        await action(host, "mode", mode="c")
        await hidden(guest, lambda h: h["mode"] == "c")
        await action(host, "start")
        views = await asyncio.gather(game(host), game(guest))
        self.assertEqual({v["me"]["role"] for v in views}, {"hide", "seek"})
        for g in views:
            self.assertEqual(g["mode"], "c")
            self.assertEqual(g["remaining"], 6)  # one human hider plus five bots
            if g["blind"]:
                self.assertEqual(g["actors"], [])
                self.assertEqual(g["cues"], [])
            else:
                # In C all visible actors are students. The disguised player
                # can still use the auto-walk controller in the shared room.
                self.assertTrue(all(a[5] == "student" for a in g["actors"]))
        hider = host if views[0]["me"]["role"] == "hide" else guest
        await action(hider, "input", x=0, z=0, act="follow")
        await game(hider, lambda g: g["me"]["follow"])
        await self.refused(walker, "join")
        # Synchronize via a new walk position, not a stale pre-game snapshot.
        state = [241, .72, 578, 1.1, 0, 0, 0]
        await walker.send_json({"t": "move", "state": state})
        frame = await receive(walker, check=lambda f: any(
            p["id"] == 3 and p["state"] == state for p in f["players"]))
        self.assertIsNone(frame.get("hide"))
        self.assertEqual({p["id"] for p in frame["players"] if p.get("hiding")}, {2, 5})
        self.assertTrue(all(p["state"] is None for p in frame["players"] if p["id"] != 3))
        wire = json.dumps(frame)
        self.assertNotIn('"actors"', wire)
        for token in self.tokens:
            self.assertNotIn(token, wire)

    async def test_seven_views_disguise_jump_and_reconnect(self):
        peers = [await self.seat(i) for i in range(7)]
        for i, ws in enumerate(peers):
            await self.enroll(ws, i)
        await hidden(peers[0], lambda h: all(h["seats"]))
        await action(peers[0], "start", mode="bc")
        views = await asyncio.gather(*(game(ws) for ws in peers))
        self.assertTrue(all(g["phase"] == "hide" for g in views))
        blind = [i for i, g in enumerate(views) if g["blind"]]
        self.assertEqual(len(blind), 1)
        seeker = blind[0]
        self.assertEqual(views[seeker]["me"]["role"], "seek")
        self.assertEqual(views[seeker]["actors"], [])
        self.assertEqual(len({g["me"]["key"] for g in views}), 7)
        # Even-numbered bots try to turn back into students when taking over.
        jumper = next(i for i in (2, 4, 6) if i != seeker)
        key = views[jumper]["me"]["key"]
        others = [ws for i, ws in enumerate(peers) if i != seeker]
        await action(peers[jumper], "input", act="ball", x=0, z=0)
        await game(peers[jumper], lambda g: g["me"]["kind"] == "ball")
        await action(peers[jumper], "input", act="jump", x=0, z=0)
        airborne = await asyncio.gather(*(game(ws, lambda g: actor(g, key)[8] > 0)
                                          for ws in others))
        for g in airborne:
            self.assertEqual(actor(g, key)[5], "ball")
        await game(peers[jumper], lambda g: not g["me"]["jumping"] and actor(g, key)[8] == 0)
        # The seeker cannot infer the jumper's motion from a delayed frame.
        while True:
            g = await game(peers[seeker])
            self.assertTrue(g["blind"])
            self.assertEqual(g["actors"], [])
            if g["left"] < views[seeker]["left"]:
                break
        await peers[jumper].close()
        await hidden(peers[0], lambda h: h["seats"][jumper] and not h["seats"][jumper]["online"])
        self.room.hide.advance(self.room.players, asyncio.get_running_loop().time(), 7)
        witness = next(ws for ws in others if ws is not peers[jumper])
        scene = await game(witness, lambda g: g["left"] <= views[jumper]["left"] - 6)
        self.assertEqual(actor(scene, key)[5], "ball")
        resumed = await self.seat(jumper)
        h = await hidden(resumed, lambda h: h["game"] and h["seats"][jumper]["online"])
        self.assertEqual(h["id"], jumper)
        self.assertEqual(h["game"]["me"]["key"], key)
        self.assertEqual(h["game"]["me"]["kind"], "ball")
        self.assertEqual(h["host"], 0)

    async def test_leave_and_reenter_without_replacing_the_campus_socket(self):
        a, b = await self.seat(4), await self.seat(1)
        await self.enroll(a, 4)
        await self.enroll(b, 1)
        await action(a, "start")
        await game(b)
        await action(a, "leave")
        await hidden(b, lambda h: h["host"] == 1 and h["seats"][4] is None)
        await a.send_json({"t": "name", "name": "回校道"})
        frame = await receive(a, check=lambda f: any(
            p["id"] == 4 and p["name"] == "回校道" for p in f["players"]))
        self.assertIsNone(frame.get("hide"))
        await self.refused(a, "join")
        await action(b, "leave")
        await receive(b, check=lambda f: f.get("hide") is None)
        # The same socket and the same seat can start a new lobby after reset.
        await action(a, "join")
        h = await hidden(a, lambda h: h["host"] == 4 and h["game"] is None)
        self.assertEqual(h["seats"][4]["name"], "回校道")
        self.assertEqual(sum(bool(p) for p in h["seats"]), 1)

    async def test_duel_and_basketball_are_isolated_until_return(self):
        player, visitor = await self.seat(0, basket=True), await self.seat(1, basket=True)
        for ws, z in ((player, 507), (visitor, 505.7)):
            await ws.send_json({"t": "move", "state": [399, .72, z, 0, 0, 0, 0]})
        await self.enroll(player, 0)
        await player.send_json({"t": "move", "state": [460, .72, 318, 0, 0, 0, 0]})
        await player.send_json({"t": "basket", "act": "join"})
        await player.send_json({"t": "duel", "c": True})
        await visitor.send_json({"t": "duel", "e": True})
        # Ordinary movement and fighting are still live for the visitor.
        for _ in range(5):
            f = await receive(visitor, check=lambda f: any(
                p["id"] == 1 and "d" in p for p in f["players"]))
            rows = {p["id"]: p for p in f["players"]}
            self.assertNotIn(0, f["basket"]["members"])
            self.assertEqual(rows[1]["d"]["grab"], -1)
            if 0 in rows:
                self.assertFalse(rows[0]["d"]["c"])
        await visitor.send_json({"t": "duel", "e": False})
        await action(player, "leave")
        frame = await receive(player, check=lambda f: f.get("hide") is None)
        self.assertEqual(frame["players"][0]["state"], [399, .72, 507, 0, 0, 0, 0])
        await player.send_json({"t": "duel", "c": True})
        await receive(visitor, check=lambda f: any(
            p["id"] == 0 and p["d"]["c"] for p in f["players"]))
        await player.send_json({"t": "basket", "act": "join"})
        await receive(visitor, check=lambda f: 0 in f["basket"]["members"])
        await self.refused(player, "join")


if __name__ == "__main__":
    unittest.main(verbosity=2)
