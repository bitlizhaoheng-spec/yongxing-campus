"""python -B tools/test_duel.py  (deterministic simulation and loopback only)."""
import math
from pathlib import Path
import sys
import unittest

from aiohttp.test_utils import TestClient, TestServer

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from duel import STATS, advance, control
from room_server import Room, create_app
from tools.test_room_server import closed, read


def state(z=0, h=0, speed=0, y=0, air=0):
    return [0, y, z, h, speed, 0, air]


class Physics(unittest.TestCase):
    def setUp(self):
        self.room = Room()
        self.players = self.room.players
        self.a, self.b = [self.room.join(None, {"t": "join", "token": str(i)*32})[0]
                          for i in (1, 2)]
        self.a.state = state()
        self.b.state = state(1.8, math.pi)
        self.now = 10
        self.tick()

    def tick(self, count=1):
        for _ in range(count):
            self.now += 1/16
            advance(self.players, self.now, 1/16)

    def send(self, p, **data):
        control(self.players, p, data, self.now)

    def test_one_contact_per_swing_and_cooldown(self):
        self.send(self.a, act="punch")
        self.tick(2)
        self.assertEqual(self.b.duel.b, 100)
        self.send(self.a, act="kick")
        self.assertEqual(self.a.duel.s, 90)
        self.tick()
        q = self.b.duel
        self.assertEqual(q.hit, 1)
        self.assertAlmostEqual(q.b, 100 - 30*62/STATS[1][0])
        self.assertGreater(q.vz, 0)
        before = q.b
        self.tick(5)
        self.assertEqual(q.b, before)
        self.assertEqual(self.a.duel.act, "")
        self.send(self.a, act="punch")
        self.assertEqual(self.a.duel.side, -1)

    def test_move_before_contact_dodge_and_missed_kick(self):
        for z, y, air in [(2.8, 0, 0), (-1, 0, 0), (1, 4, 0), (1, 0, 1.55)]:
            self.send(self.a, act="kick")
            self.tick(5)
            self.b.state = state(z, y=y, air=air)
            self.tick()
            self.assertEqual(self.a.duel.act, "miss")
            self.assertLess(self.a.duel.b, 100)
            self.assertEqual(self.b.duel.b, 100)
            self.b.state = state(1.8, math.pi)
            self.tick(38)
            self.assertEqual(self.a.duel.b, 100)

    def test_directional_guard_crouch_and_recovery(self):
        self.send(self.b, g=True, c=True)
        self.send(self.a, act="push")
        self.tick(4)
        self.assertGreater(self.b.duel.b, 90)
        self.assertGreater(self.b.duel.vz, 0)
        self.assertLess(self.b.duel.s, 90)
        self.tick(7)
        self.b.state = state(1.8, 0)
        self.send(self.a, act="push")
        self.tick(4)
        self.assertLess(self.b.duel.b, 72)
        self.tick(70)
        self.assertFalse(self.b.duel.guarding)
        self.assertEqual(self.b.duel.s, 100)

    def test_fall_blocks_actions_and_recovers(self):
        for _ in range(3):
            self.send(self.a, act="kick")
            self.tick(6)
            if self.b.duel.rise:
                break
            self.tick(6)
        self.tick(2)
        self.assertTrue(0 < self.b.duel.fall < 1)
        self.send(self.b, act="punch")
        self.assertFalse(self.b.duel.act)
        self.tick(10)
        self.assertEqual(self.b.duel.fall, 1)
        self.tick(10)
        self.assertTrue(0 < self.b.duel.fall < 1)
        self.tick(5)
        self.assertEqual(self.b.duel.fall, 0)
        self.assertGreater(self.b.duel.b, 70)

    def test_grapple_release_distance_timeout_and_break(self):
        self.send(self.a, e=True)
        self.tick(2)
        self.assertEqual((self.a.duel.grab, self.b.duel.held), (1, 0))
        self.assertGreater(self.a.duel.pull_z, 0)
        self.assertLess(self.b.duel.pull_z, 0)
        self.send(self.a, e=False)
        self.assertEqual(self.b.duel.held, -1)
        self.send(self.a, e=True)
        self.tick()
        self.send(self.b, act="break")
        self.tick(12)
        self.assertEqual(self.a.duel.grab, -1)
        self.assertEqual(self.b.duel.held, -1)
        self.tick(9)
        self.assertEqual(self.b.duel.held, 0)
        self.b.state = state(3.5)
        self.tick()
        self.assertEqual(self.a.duel.grab, -1)
        self.b.state = state(1.8)
        self.tick(32)
        self.assertEqual(self.b.duel.held, -1)

    def test_sprint_requires_spawn_grace_and_actual_approach(self):
        self.send(self.a, run=True)
        self.a.state = state(.5, speed=1)
        self.tick(16)
        self.assertEqual(self.b.duel.b, 100)
        self.a.state = state()
        self.tick()
        self.a.state = state(.5, math.pi, 1)
        self.tick()
        self.assertEqual(self.b.duel.b, 100)
        self.a.state = state()
        self.tick()
        self.a.state = state(.5, speed=1)
        self.tick()
        self.assertLess(self.b.duel.b, 60)
        self.assertGreater(self.b.duel.vz, 0)
        self.assertLess(self.a.duel.vz, 0)
        self.send(self.a, run=True)
        self.tick(22)
        self.assertGreater(self.b.duel.b, 50)

    def test_jump_and_low_stamina(self):
        self.send(self.a, act="jump")
        self.send(self.a, act="jump")
        self.assertEqual(self.a.duel.s, 86)
        self.a.duel.s = 4
        self.send(self.a, act="punch")
        self.assertFalse(self.a.duel.act)
        self.tick(110)
        self.assertEqual(self.a.duel.s, 100)

    def test_reassigned_target_does_not_inherit_grab(self):
        self.send(self.a, e=True)
        self.tick()
        self.assertEqual(self.b.duel.held, 0)
        replacement, old = self.room.join(None, {"t": "join", "token": self.b.token})
        replacement.state = old.state
        self.tick(2)
        self.assertEqual((self.a.duel.grab, replacement.duel.held), (-1, -1))


class Protocol(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        server = TestServer(create_app("duel", ROOT/"PLAY.txt"), host="127.0.0.1")
        self.client = TestClient(server)
        await self.client.start_server()
        self.addAsyncCleanup(self.client.close)
        self.origin = str(server.make_url("/")).rstrip("/")

    async def join(self, seat):
        ws = await self.client.ws_connect("/r/duel/socket", origin=self.origin)
        await ws.send_json({"t": "join", "token": str(seat)*32, "slot": seat})
        await read(ws, "welcome")
        await ws.send_json({"t": "move", "state": state(seat*1.8, seat*math.pi)})
        await ws.send_json({"t": "duel"})
        return ws

    async def wait_for(self, ws, check):
        frame = await read(ws, "players", lambda f: all("d" in p for p in f["players"]) and
                           check({p["id"]: p["d"] for p in f["players"]}))
        return frame["players"]

    async def test_two_socket_push_and_independent_limits(self):
        a, b = await self.join(0), await self.join(1)
        await self.wait_for(b, lambda d: len(d) == 2)
        for _ in range(12):
            await a.send_json({"t": "duel", "c": True})
        await a.send_json({"t": "duel", "act": "push"})
        rows = await self.wait_for(b, lambda d: d[1]["hit"] > 0)
        self.assertGreater(rows[1]["d"]["vz"], 0)
        self.assertEqual(rows[0]["d"]["act"], "push")
        self.assertEqual(set(rows[0]["d"]), set("s b c g grab held hit fall act phase side vx vz".split()))
        await a.send_json({"t": "duel", "run": 1})
        self.assertEqual(await closed(a), 1008)
        await b.send_json({"t": "duel", "act": "unknown"})
        self.assertEqual(await closed(b), 1008)

    async def test_pick_takeover_and_disconnect(self):
        a, b = await self.join(0), await self.join(1)
        await a.send_json({"t": "duel", "e": True})
        await self.wait_for(b, lambda d: d[1]["held"] == 0)
        await a.send_json({"t": "pick", "slot": 4})
        await self.wait_for(b, lambda d: 4 in d and d[1]["held"] == -1)
        await a.send_json({"t": "duel", "e": True})
        await self.wait_for(b, lambda d: d[1]["held"] == 4)
        replacement = await self.join(0)
        self.assertEqual(await closed(a), 4001)
        await self.wait_for(b, lambda d: d[1]["held"] == -1)
        await replacement.send_json({"t": "duel", "e": True})
        await self.wait_for(b, lambda d: d[1]["held"] == 4)
        await replacement.close()
        await self.wait_for(b, lambda d: len(d) == 1 and d[1]["held"] == -1)


if __name__ == "__main__":
    unittest.main(verbosity=2)
