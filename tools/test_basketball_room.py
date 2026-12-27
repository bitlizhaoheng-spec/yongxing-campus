"""Exercise the real seven-seat WebSocket room on loopback, without a browser.

Run from the room project with python -B tools/test_basketball_room.py.
"""
import asyncio
from math import cos, pi, radians, sin
from pathlib import Path
import secrets
import sys
import unittest

from aiohttp.test_utils import TestClient, TestServer

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from room_server import create_app
from tools.test_room_server import read


def position(u, v):
    """Court-local coordinates to campus coordinates, looking at the north end."""
    a = radians(14)
    return [399 + u*cos(a) - v*sin(a), .72, 507 + u*sin(a) + v*cos(a), pi-a, 0, 0, 0]


async def action(ws, act, **params):
    await ws.send_json({"t": "basket", "act": act, **params})


async def snapshot(ws, condition):
    frame = await read(ws, "players", lambda f: f.get("basket") and condition(f["basket"]))
    return frame["basket"]


async def everyone(peers, condition):
    return await asyncio.gather(*(snapshot(ws, condition) for ws in peers))


class BasketballRoom(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        key = secrets.token_urlsafe(24)
        self.path = f"/r/{key}/socket"
        server = TestServer(create_app(key, ROOT / "PLAY.txt"), host="127.0.0.1")
        self.client = TestClient(server)
        await self.client.start_server()
        self.addAsyncCleanup(self.client.close)
        self.origin = str(server.make_url("/")).rstrip("/")

    async def seat(self, seat, state, *, playing=True, spectator=False):
        ws = await self.client.ws_connect(self.path, origin=self.origin)
        packet = {"t": "join", "slot": seat, "token": secrets.token_hex(16)}
        if spectator:
            packet["basket"] = True
        await ws.send_json(packet)
        self.assertEqual((await read(ws, "welcome"))["id"], seat)
        await ws.send_json({"t": "move", "state": state})
        if playing:
            await action(ws, "join")
        return ws

    async def lineup(self, spots):
        peers = await asyncio.gather(*(self.seat(i, position(u, v))
                                       for i, (u, v) in enumerate(spots)))
        await everyone(peers, lambda b: sorted(b["members"]) == list(range(len(peers))))
        return peers

    async def test_seven_reach_one_ball_and_share_the_same_shot(self):
        # All seven have a legitimate reach. Do not assume a particular socket wins.
        spots = [(-32.43 + 1.23*cos(i*2*pi/7), -14.76 + 1.23*sin(i*2*pi/7))
                 for i in range(7)]
        peers = await self.lineup(spots)
        await asyncio.gather(*(action(ws, "reach") for ws in peers))
        seen = await everyone(peers, lambda b: b["owner"] is not None)
        winner = seen[0]["owner"]
        self.assertIn(winner, range(7))
        self.assertEqual({b["owner"] for b in seen}, {winner})
        self.assertTrue(all(len(b["ball"]) == 6 for b in seen))
        shooter = peers[winner]
        # The winner gathers before the freely moving ball gets out of reach.
        await action(shooter, "aim", side=-.23, lift=-.16)
        await asyncio.sleep(.45)
        aimed = await everyone(peers, lambda b: b["aim"] is not None)
        for b in aimed:
            self.assertEqual(b["owner"], winner)
            self.assertEqual(b["aim"]["hoop"], 0)
            self.assertLess(b["aim"]["side"], 0)
            self.assertFalse(any(s[2] for s in b["stats"].values()))
        await action(shooter, "adjust", side=0, lift=0)
        await everyone(peers, lambda b: b["aim"] and b["aim"]["side"] == b["aim"]["lift"] == 0)
        await action(shooter, "shoot", side=0, lift=0)
        shots = await everyone(peers, lambda b: b["flight"] and b["flight"]["type"] == "shot")
        for b in shots:
            self.assertIsNone(b["owner"])
            self.assertIsNone(b["aim"])
            self.assertEqual(b["flight"]["from"], winner)
            self.assertEqual(b["stats"][str(winner)], [0, 1, 0])
        goals = await everyone(peers, lambda b: b["stats"][str(winner)][0] == 1)
        self.assertEqual(len({tuple(b["event"]) for b in goals}), 1)
        for b in goals:
            self.assertEqual(b["event"][1:3], ["goal", winner])
            self.assertEqual(b["stats"][str(winner)], [1, 1, 0])
            self.assertEqual(sum(s[0] for s in b["stats"].values()), 1)

    async def test_seven_seats_share_left_right_bounces_and_free_aim(self):
        peers = await self.lineup([(-33 + 3*i, -13.6) for i in range(7)])
        p = peers[0]
        pos = position(-33, -13.6)
        await action(p, "reach")
        await everyone(peers, lambda b: b["owner"] == 0)
        for hand in (-1, 1):
            # React to the handler's rising ball. Waiting for six observers at
            # the apex can itself make the next crossover arrive too late.
            await snapshot(p, lambda b: b["ball"][1] > 2 and 0 < b["ball"][4] < 1.9)
            await action(p, "bounce", hand=hand)
            frames = await everyone(peers, lambda b: b["event"][1] == "missHand" or
                                    (b["bounce"] and b["bounce"]["hand"] == hand
                                     and .35 < b["bounce"]["phase"] < 1))
            for frame in frames:
                self.assertNotEqual(frame["event"][1], "missHand", frame)
                self.assertEqual(frame["owner"], 0)
                _, y, _, vx, _, vz = frame["ball"]
                lateral = -vx*cos(pos[3]) + vz*sin(pos[3])
                self.assertGreater(lateral*hand, .5)
                self.assertLess(y, 1.95)
        await everyone(peers, lambda b: b["bounce"] is None and b["ball"][4] > 1)
        await action(p, "aim", heading=0, side=0, lift=-1)
        await everyone(peers, lambda b: b["aim"] and b["aim"]["heading"] == 0)
        await action(p, "cancel")
        await everyone(peers, lambda b: not b["aim"] and b["owner"] == 0 and b["stats"]["0"] == [0,0,0])
        await action(p, "aim", heading=0, side=0, lift=-1)
        await action(p, "shoot", heading=0, side=0, lift=.14, power=.57, travel=0)
        for frame in await everyone(peers, lambda b: b["flight"]):
            self.assertAlmostEqual(frame["ball"][3], 0)
            self.assertGreater(frame["ball"][5], 0)
            self.assertEqual(frame["stats"]["0"], [0,1,0])

    async def test_seven_seats_see_continuous_dribbling_and_release(self):
        peers = await self.lineup([(-33 + 3*i, -13.6) for i in range(7)])
        p = peers[0]
        x, _, z, heading, *_ = position(-33, -13.6)
        await action(p, "reach")
        for hand in (-1, 1):
            await action(p, "handle", hand=hand)
            # A single press must produce two separate contacts for all
            # seven seats, even when the ball starts on the opposite side.
            for beat in range(2):
                frames = await everyone(peers, lambda b: b["bounce"] and b["bounce"]["hand"] == hand)
                for b in frames:
                    self.assertEqual(b["owner"], 0)
                    if beat:
                        side = -(b["ball"][0]-x)*cos(heading)+(b["ball"][2]-z)*sin(heading)
                        self.assertGreater(hand*side, .28)
                if not beat:
                    await everyone(peers, lambda b: not b["bounce"])
        await action(p, "handle", hand=0)
        await everyone(peers, lambda b: not b["bounce"] and b["ball"][4] > 0)
        falling = await everyone(peers, lambda b: b["ball"][4] < -2)
        self.assertTrue(all(b["owner"] == 0 and not b["bounce"] for b in falling))

    async def test_crouched_shot_visible_to_all_seats(self):
        peers = await self.lineup([(-33 + 3*i, -13.6) for i in range(7)])
        p = peers[0]
        await action(p, "reach")
        await action(p, "aim", side=0, lift=0)
        standing = await everyone(peers, lambda b: b["aim"] is not None)
        pos = position(-33, -13.6)
        await p.send_json({"t": "move", "state": pos, "low": 1})
        low = await everyone(peers, lambda b: b["low"]["0"] == 1)
        for up, down in zip(standing, low):
            self.assertGreater(up["ball"][1]-down["ball"][1], .50)
            self.assertEqual(down["owner"], 0)
        await action(p, "shoot", side=0, lift=.17, heading=pos[3], power=.585, travel=pos[3])
        await everyone(peers, lambda b: b["stats"]["0"] == [1, 1, 0])
        await p.send_json({"t": "move", "state": pos})
        await everyone(peers, lambda b: b["low"]["0"] == 0)

    async def test_pass_intercepted_before_automatic_catch(self):
        peers = await self.lineup([(-33, -13.6), (-33, -20.1), (-33, -17.5)])
        thrower, _, defender = peers
        await action(thrower, "reach")
        await everyone(peers, lambda b: b["owner"] == 0)
        # The third player reaches into the lane, out of range of the dribble.
        await action(defender, "reach")
        await action(thrower, "pass", to=1)
        intercepted = await everyone(peers, lambda b: b["owner"] == 2)
        for b in intercepted:
            self.assertIsNone(b["flight"])
            self.assertEqual(b["event"][1:3], ["intercept", 2])
            self.assertEqual(b["stats"]["2"], [0, 0, 1])
        # No stale queued catch is allowed to restore the intended recipient.
        # An interception no longer glues the ball to the new owner.
        await action(defender, "pass", to=1)
        await everyone(peers, lambda b: b["flight"] and b["flight"]["from"] == 2)
        received = await everyone(peers, lambda b: b["owner"] == 1)
        for b in received:
            self.assertEqual(b["event"][1:3], ["catch", 1])
            self.assertEqual(b["stats"]["1"], [0, 0, 0])

    async def test_steal_leave_and_nonplaying_peer(self):
        peers = await self.lineup([(-33, -13.6), (-31.1, -14.4)])
        carrier, defender = peers
        visitor = await self.seat(2, position(-32, -14), playing=False)
        await action(carrier, "reach")
        await everyone(peers, lambda b: b["owner"] == 0)
        # A nearby nonparticipant is not a legal pass target.
        await action(carrier, "pass", to=2)
        await action(carrier, "aim", side=0, lift=0)
        await everyone(peers, lambda b: b["owner"] == 0 and b["aim"] is not None)
        await action(carrier, "cancel")
        await visitor.send_json({"t": "name", "name": "路过球场"})
        state = [241, .72, 578, 1.1, 0, 0, 0]
        await visitor.send_json({"t": "move", "state": state})
        for ws in [*peers, visitor]:
            frame = await read(ws, "players", lambda f: any(
                p["name"] == "路过球场" and p["state"] == state for p in f["players"]))
            self.assertEqual([p["id"] for p in frame["players"]], [0, 1, 2])
            if ws is visitor:
                self.assertNotIn("basket", frame)
        await everyone(peers, lambda b: b["ball"][1] > 2.25 and 0 < b["ball"][4] < 1.4)
        await action(carrier, "bounce", hand=1)
        await everyone(peers, lambda b: b["bounce"] and b["bounce"]["hand"] == 1)
        await asyncio.sleep(.23)
        await action(defender, "reach")
        for b in await everyone(peers, lambda b: b["owner"] == 1):
            self.assertEqual(sorted(b["members"]), [0, 1])
            self.assertEqual(b["stats"]["1"], [0, 0, 1])
            self.assertEqual(b["event"][1:3], ["steal", 1])
        await action(defender, "leave")
        b = await snapshot(carrier, lambda b: b["members"] == [0])
        self.assertIsNone(b["owner"])
        self.assertIsNone(b["aim"])
        # Leaving the court keeps the campus socket alive.
        await defender.send_json({"t": "name", "name": "回教室"})
        await read(visitor, "players", lambda f: any(p["name"] == "回教室" for p in f["players"]))

    async def test_spectating_does_not_mix_grab_and_steal(self):
        carrier, = await self.lineup([(-33, -13.6)])
        state = position(-32.38, -14.65)
        state[3] -= pi
        viewer = await self.seat(1, state, playing=False, spectator=True)
        await action(carrier, "reach")
        await snapshot(viewer, lambda b: b["owner"] == 0)
        await asyncio.sleep(.7)
        # The viewer is in range for ordinary campus interactions. A held E
        # cannot grab a basketball participant, and F cannot steal as a visitor.
        await viewer.send_json({"t": "duel", "e": True})
        await action(viewer, "reach")
        for _ in range(4):
            frame = await read(viewer, "players", lambda f: "d" in f["players"][1])
            self.assertEqual(frame["basket"]["members"], [0])
            self.assertEqual(frame["basket"]["owner"], 0)
            self.assertEqual(frame["players"][1]["d"]["grab"], -1)
        await action(carrier, "leave")
        await read(viewer, "players", lambda f: f["players"][1]["d"]["grab"] == 0)

    async def relinquish(self, *, switch):
        carrier, observer = await self.lineup([(-33, -13.6), (-27, -18)])
        await action(carrier, "reach")
        await action(carrier, "aim", side=.1, lift=.2)
        await snapshot(observer, lambda b: b["owner"] == 0 and b["aim"])
        if switch:
            await carrier.send_json({"t": "pick", "slot": 4})
            self.assertEqual((await read(carrier, "welcome"))["id"], 4)
        else:
            await carrier.close()
        b = await snapshot(observer, lambda b: 0 not in b["members"])
        self.assertIsNone(b["owner"])
        self.assertIsNone(b["aim"])
        replacement = await self.seat(0, position(-33, -13.6))
        b = await snapshot(replacement, lambda b: 0 in b["members"])
        self.assertIsNone(b["owner"])
        self.assertEqual(b["stats"]["0"], [0, 0, 0])

    async def test_relinquish_on_seat_change(self):
        await self.relinquish(switch=True)

    async def test_relinquish_on_socket_close(self):
        await self.relinquish(switch=False)


if __name__ == "__main__":
    unittest.main(verbosity=2)
