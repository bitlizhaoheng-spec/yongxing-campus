"""Exercise the shared football pitch without starting the room. Run python -B tools/test_pitch.py."""
import json
from math import hypot
from pathlib import Path
import sys
from types import SimpleNamespace
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from pitch import Ball, Pitch, BAR, EDGE_X, LENGTH, MOUTH, R, distance


class PitchTests(unittest.TestCase):
    def setUp(self):
        self.players = {i: SimpleNamespace(id=i) for i in range(7)}
        self.game = Pitch()
        self.send("join")

    def send(self, op, seat=0, **params):
        return self.game.command(self.players[seat], dict(t="football", op=op, **params), self.game.now)

    def ticks(self, n):
        for _ in range(n):
            self.game.advance(self.players, self.game.now+1/16, 1/16)

    def kick(self, **params):
        data = dict(kind="shot", foot="right", x=0., z=-LENGTH)
        data.update(params)
        return self.send("kick", **data)

    def test_first_player_can_score_alone_and_keep_playing(self):
        self.assertEqual(self.game.last, 0)
        self.assertIsNone(self.kick())
        self.ticks(1)
        self.assertEqual(self.game.ball.vz, 0)  # Foot is still winding up.
        self.ticks(16)
        self.assertEqual(self.game.goals, 1)
        self.assertEqual(self.game.event["kind"], "goal")
        self.ticks(25)
        self.assertEqual(self.game.goals, 1)
        self.assertLess(self.game.ball.z, -LENGTH+1)
        self.assertIsNone(self.send("reset"))
        self.assertEqual(self.game.goals, 1)
        self.assertEqual(self.game.ball, Ball())

    def test_pass_and_receive(self):
        self.send("join", 1)
        mate = self.game.members[1]
        self.assertIsNone(self.kick(kind="pass", foot="left", x=mate.x, z=mate.z, angle=48))
        self.ticks(4)
        self.assertEqual(self.game.ball.y, R)
        self.assertEqual(self.game.members[0].foot, "left")
        self.ticks(18)
        self.assertEqual(self.game.last, mate.id)
        self.assertEqual(self.game.event["kind"], "receive")
        self.assertLess(distance(mate, self.game.ball), .7)
        self.assertIsNone(self.send("kick", 1, kind="shot", foot="right", x=0., z=-LENGTH))
        self.ticks(3)
        self.assertEqual(self.game.snapshot()["ball"]["from"], 1)
        self.assertEqual(self.game.ball.kind, "shot")

    def test_first_interceptor_wins_even_when_targeting_a_teammate(self):
        self.send("join", 1)
        self.send("join", 2)
        mate, other = self.game.members[1], self.game.members[2]
        other.x = (mate.x+self.game.ball.x)/2
        other.z = (mate.z+self.game.ball.z)/2
        self.kick(kind="pass", x=mate.x, z=mate.z, mate=1)
        self.ticks(16)
        self.assertEqual(self.game.last, 2)
        self.assertEqual(self.game.ball.kind, "receive")

    def test_steal_or_miss_depends_on_reaching_the_ball(self):
        self.send("join", 1)
        q = self.game.members[1]
        q.x, q.z = self.game.ball.x, self.game.ball.z-1.24
        self.send("press", 1)
        self.ticks(3)
        self.assertEqual(self.game.event["kind"], "steal")
        self.assertEqual(self.game.last, 1)
        self.assertTrue(self.send("kick", kind="pass", foot="left", x=0, z=0))
        self.send("reset")
        self.send("press", 1)
        self.ticks(6)
        self.assertEqual(self.game.event["kind"], "miss")
        self.assertEqual(self.game.last, 0)
        self.assertFalse(self.game.snapshot()["people"][1]["ready"])

    def test_cannot_poke_through_body(self):
        self.send("join", 1)
        p, q = self.game.members[0], self.game.members[1]
        q.x, q.z = p.x, p.z+.65
        self.send("press", 1)
        self.ticks(7)
        self.assertEqual(self.game.event["kind"], "miss")
        self.assertEqual(self.game.last, p.id)

    def test_sprint_releases_the_ball_further_than_walking(self):
        self.send("input", dz=-1, run=False)
        self.ticks(8)
        walk = distance(self.game.members[0], self.game.ball)
        self.assertEqual(self.game.ball.kind, "tap")
        self.send("reset")
        self.send("input", dz=-1, run=True)
        self.ticks(8)
        self.assertGreater(distance(self.game.members[0], self.game.ball), walk+.4)
        self.ticks(10)
        self.assertEqual(self.game.members[0].vz, 0)  # No input packets, no stuck key.

    def test_stop_feint_and_cut(self):
        self.send("input", dz=-1)
        self.ticks(2)
        self.send("press", dx=-1, dz=0)
        self.ticks(3)
        self.assertEqual(self.game.ball.kind, "trap")
        self.assertEqual(self.game.ball.vz, 0)
        self.assertLess(self.game.members[0].lean, -.5)
        self.send("release", dx=1, dz=0)
        self.ticks(2)
        self.assertEqual(self.game.ball.kind, "cut")
        self.assertGreater(self.game.ball.vx, 4)

    def test_post_crossbar_and_goal_at_both_ends(self):
        for end in (-1, 1):
            for x, y, event in [(MOUTH, R, "post"), (0, BAR, "post"), (0, R, "goal")]:
                with self.subTest(end=end, x=x, y=y):
                    ball = Ball(x=x, y=y, z=end*(LENGTH-1), vz=end*12)
                    events = [ball.step() for _ in range(17)]
                    self.assertIn(event, events)
                    if event == "post":
                        self.assertLess(ball.vz*end, 0)
                        self.assertFalse(ball.scored)

    def test_wheel_pitch_changes_shot_but_defaults_to_sixteen(self):
        def launch(**params):
            self.game = Pitch()
            self.send("join")
            self.kick(**params)
            self.ticks(2)
            return self.game.ball.vy
        default = launch()
        self.assertEqual(default, launch(angle=16))
        self.assertLess(launch(angle=0), default)
        self.assertGreater(launch(angle=16.5), default)
        self.assertGreater(launch(angle=48), launch(angle=21))

    def test_mirrored_foot_and_bend(self):
        for foot, bend, face in [("right", -.3, "inside"), ("left", .3, "inside"),
                                 ("right", .3, "outside"), ("left", -.3, "outside")]:
            self.game = Pitch()
            self.send("join")
            self.kick(foot=foot, bend=bend)
            self.ticks(6)
            self.assertEqual(self.game.members[0].face, face)
            self.assertGreater(self.game.ball.x*bend, 0)

    def test_join_leave_rejoin_and_reset(self):
        self.kick(kind="pass", x=0, z=-LENGTH)
        self.ticks(3)
        moving = self.game.snapshot()["ball"]
        for i in range(7):
            self.send("join", i)
        self.assertEqual(len(self.game.members), 7)
        self.assertEqual(moving, self.game.snapshot()["ball"])
        self.assertTrue(self.send("reset", 2))
        self.game.leave(self.players[0])
        self.assertEqual(self.game.owner, 1)
        self.assertEqual(self.game.last, -1)
        self.ticks(3)
        self.assertLess(self.game.ball.z, moving["z"])
        self.send("join", 0)
        self.assertEqual(self.game.owner, 1)
        self.assertIsNone(self.send("reset", 1))
        self.assertEqual(self.game.last, 1)
        for i in range(7):
            self.send("leave", i)
        self.assertEqual(self.game.snapshot(), Pitch().snapshot())
        self.send("join", 4)
        self.assertEqual(self.game.last, 4)
        self.assertLess(distance(self.game.members[4], self.game.ball), .8)

    def test_invalid_packets_and_unreachable_kicks(self):
        self.assertTrue(self.send("input", 1))
        for field, value in [("kind", "teleport"), ("foot", "both"), ("x", float("nan")),
                             ("z", float("inf")), ("height", False), ("power", 1.5),
                             ("bend", -.51), ("mate", 8), ("angle", 49), ("angle", -1),
                             ("angle", float("nan"))]:
            with self.subTest(field=field), self.assertRaises(ValueError):
                self.kick(**{field: value})
        with self.assertRaises(ValueError):
            self.send("input", dx=30)
        with self.assertRaises(ValueError):
            self.send("input", run=1)
        self.send("input", x=EDGE_X, ball={"x": 1000, "z": 0, "vx": 100})
        self.send("join", 1)
        self.send("kick", 1, kind="shot", foot="left", x=0, z=0, vx=100)
        self.ticks(6)
        self.assertEqual(self.game.event["kind"], "miss")
        self.assertEqual(hypot(self.game.ball.vx, self.game.ball.vz), 0)
        self.assertEqual(self.game.ball.x, 0)
        self.assertAlmostEqual(self.game.members[0].x, -.105)
        json.dumps(self.game.snapshot(), allow_nan=False)


if __name__ == "__main__":
    unittest.main()
