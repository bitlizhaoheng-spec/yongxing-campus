"""python -B tools/test_basketball.py — deterministic, standard library only."""
from math import atan2, cos, hypot, pi, radians, sin, sqrt
from pathlib import Path
import sys
from types import SimpleNamespace
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from basketball import Ball, Court, FLOOR, GRAVITY, GROUND, HEIGHTS, HOOPS, RIM, SPAWN, local, world


def pose(u, v, air=0):
    x, z = world(u, v)
    return [x, FLOOR, z, pi-radians(14), 0, 0, air]


class Trajectories(unittest.TestCase):
    def simulate(self, b, hz=16):
        touches = 0
        for _ in range(hz*15):
            hit, _, rest = b.step(1/hz)
            touches += hit
            if rest:
                self.assertEqual(b.y, GROUND)
                self.assertEqual((b.vx, b.vy, b.vz), (0, 0, 0))
                return touches
        self.fail("ball did not settle")

    def test_shots_across_all_six_baskets(self):
        # The direct, off-centre, short, rim-out and banked cases match
        # tools/test_basketball_physics.cjs, including the rotated backboards.
        for i, (_, _, end) in enumerate(HOOPS):
            u = 33*(i//2-1)
            for d in (3, 8, 14, 24):
                for offset in (-6, 0, 6):
                    x, z = world(u+offset, (24.44-d)*end)
                    ball = Ball(x, 3.82, z)
                    ball.launch(i, 0, 0)
                    self.assertEqual(self.simulate(ball), 0)
                    self.assertTrue(ball.scored)
            for side, lift, hit, goal in [(1, 0, True, False), (0, -1, False, False),
                                          (.21, 0, True, False), (0, .25, True, True)]:
                x, z = world(u, 16.44*end)
                for hz in (16, 60, 93):
                    ball = Ball(x, 3.82, z)
                    ball.launch(i, side, lift)
                    self.assertEqual(bool(self.simulate(ball, hz)), hit)
                    self.assertEqual(ball.scored, goal)

    def test_no_upward_score(self):
        for x, z, _ in HOOPS:
            b = Ball(x, RIM-.5, z, vy=6)
            self.simulate(b)
            self.assertFalse(b.scored)

    def test_power_timing_windows_and_range(self):
        # Measure unimpeded range at rim height on descent. This is independent
        # of any subsequent rim or board rebound.
        x, z, _ = HOOPS[0]
        for d, window in [(3, .052), (8, .047), (24, .031), (32, .024)]:
            ideal = .12+.82*sqrt(d/32)
            for ratio in (-2, -1, -.5, 0, .5, 1, 2):
                b = Ball(x, 3.82, z+d)
                b.launch(0, 0, 0, ideal+ratio*window)
                rise = RIM+.0325-b.y
                time = (b.vy+sqrt(b.vy*b.vy-2*GRAVITY*rise))/GRAVITY
                reach = -b.vz*time
                if abs(ratio) <= 1:
                    self.assertAlmostEqual(reach, d+.1*ratio, places=10)
                elif ratio < 0:
                    self.assertLess(reach, d-.1)
                else:
                    self.assertGreater(reach, d+.1)

    def test_power_near_far_and_wrong_strength(self):
        near, far = 8, 24
        for d in (near, far):
            x, z = world(-33, d-24.44)
            for strength in (near, far):
                b = Ball(x, 3.82, z)
                b.launch(0, 0, 0, .12+.82*sqrt(strength/32))
                self.simulate(b)
                self.assertEqual(b.scored, d == strength)


class Possession(unittest.TestCase):
    def setUp(self):
        self.players = {seat: SimpleNamespace(id=seat, state=pose(-33, -13.6))
                        for seat in range(7)}
        self.court = Court()
        self.now = 10.
        self.send(0, "join")

    def send(self, seat, act, **params):
        self.court.command(self.players, self.players[seat], dict(t="basket", act=act, **params), self.now)

    def tick(self, n=1):
        for _ in range(n):
            self.now += 1/16
            self.court.advance(self.players, self.now, 1/16)

    def test_join_and_reach_race(self):
        for seat in range(7):
            theta = seat*pi*2/7
            self.players[seat].state = pose(-32.43+cos(theta), -14.76+sin(theta))
            self.send(seat, "join")
            self.send(seat, "reach")
        self.assertEqual(self.court.owner, 0)
        b = self.court.snapshot()
        self.tick(12)
        self.assertEqual(self.court.owner, 0)
        self.assertAlmostEqual(b["ball"][1], GROUND)
        self.assertGreater(b["ball"][4], 0)
        self.assertGreater(self.court.ball.y, GROUND)
        self.assertLess(self.court.ball.vy, 0)
        self.assertIsNone(self.court.snapshot()["bounce"])
        self.assertEqual(self.court.snapshot()["reach"], [])
        self.assertEqual(self.court.snapshot()["members"], list(range(7)))
        self.assertFalse(any(stats[2] for stats in self.court.stats.values()))

    def test_steal_protection_cancel_and_recover(self):
        self.players[1].state = pose(-31.1, -14.4)
        self.send(0, "reach")
        self.send(1, "join")
        self.send(0, "aim")
        self.send(1, "shoot")
        self.assertIsNotNone(self.court.aim)
        self.send(0, "cancel")
        self.tick(5)
        self.assertEqual(self.court.owner, 0)
        # The right-hand tap brings the ball into reach as protection expires.
        self.send(0, "bounce", hand=1)
        self.send(1, "reach")
        self.assertEqual(self.court.owner, 0)
        self.tick(5)
        self.assertEqual(self.court.owner, 1)
        self.assertIsNone(self.court.snapshot()["bounce"])
        self.assertEqual(self.court.stats[1], [0, 0, 1])
        self.send(0, "find")
        self.assertEqual(self.court.owner, 1)
        self.players[1].state = pose(70, 0)
        self.tick()
        self.assertIsNone(self.court.owner)
        self.assertNotIn(1, self.court.members)
        self.assertGreater(self.court.ball.y, GROUND)
        self.assertTrue(self.court.ball.live)

    def test_airborne_interception_has_priority_over_auto_catch(self):
        self.players[1].state = pose(-33, -20)
        self.players[2].state = pose(-33, -17)
        for seat in (1, 2):
            self.players[seat].state[3] = -radians(14)  # Face the incoming pass.
        self.send(1, "join")
        self.send(2, "join")
        self.send(0, "reach")
        self.send(0, "pass", to=1)
        self.send(2, "reach")
        self.tick(12)
        self.assertEqual(self.court.owner, 2)
        self.assertEqual(self.court.stats[2][2], 1)
        self.send(2, "pass", to=1)
        self.tick(12)
        self.assertEqual(self.court.owner, 1)
        self.assertEqual(self.court.stats[1][2], 0)
        self.assertEqual(self.court.event[1:], ["catch", 1])

    def test_adjust_jump_release_miss_recall(self):
        self.send(0, "reach")
        self.send(0, "aim")
        y = self.court.ball.y
        self.players[0].state[-1] = .8
        self.tick()
        self.assertAlmostEqual(self.court.ball.y, y+.8)
        self.send(0, "adjust", side=1, lift=1)
        self.send(0, "shoot", side=0, lift=0)
        self.send(0, "shoot", side=0, lift=0)
        self.send(0, "find")
        self.assertEqual(self.court.flight["type"], "shot")
        self.players[0].state[-1] = 0
        self.tick(160)
        self.assertEqual(self.court.stats[0], [1, 1, 0])
        self.assertEqual(self.court.event[1:], ["goal", 0])
        self.send(0, "find")
        self.send(0, "reach")
        self.send(0, "aim", side=1, lift=-1)
        self.send(0, "shoot")
        self.tick(32)
        self.assertEqual(self.court.stats[0], [1, 2, 0])
        self.assertEqual(self.court.event[1:], ["miss", 0])
        self.tick(80)
        self.assertEqual(self.court.event[1:], ["out", None])
        self.assertTrue(self.court.settled)
        self.assertEqual(self.court.stats[0], [1, 2, 0])

    def test_leave_during_flight_and_reuse_seat(self):
        self.send(1, "join")
        self.send(0, "reach")
        self.send(0, "aim", side=0, lift=0)
        self.send(0, "shoot")
        self.tick(3)
        self.court.leave(self.players[0])
        self.players[0] = SimpleNamespace(id=0, state=pose(-33, -13.6))
        self.send(0, "join")
        self.tick(120)
        self.assertEqual(self.court.stats[0], [0, 0, 0])
        self.assertEqual(self.court.snapshot()["follow"], [])
        self.send(0, "leave")
        self.send(1, "leave")
        self.assertFalse(self.court.members)
        self.assertEqual((self.court.ball.x, self.court.ball.z), SPAWN)

    def test_motion_only_changes_launch_velocity(self):
        # speed, angle relative to hoop, expected side/lift at release
        cases = [(0, pi/2, 0, 0), (.08, pi/2, 0, 0),
                 (.54, pi/2, -.25, 0), (.54, -pi/2, .25, 0),
                 (1, pi/2, -.5, 0), (1, -pi/2, .5, 0),
                 (1, 0, 0, .5), (1, pi, 0, -.5)]
        for speed, direction, side, lift in cases:
            with self.subTest(speed=speed, direction=direction):
                self.send(0, "leave")
                self.send(0, "join")
                self.send(0, "reach")
                self.players[0].state[4] = 1
                self.send(0, "aim", side=0, lift=0)
                b = self.court.ball
                expected = Ball(b.x, b.y, b.z)
                expected.launch(0, side, lift)
                x, z, _ = HOOPS[0]
                a = atan2(x-b.x, z-b.z)
                travel = (a+direction+pi) % (2*pi)-pi
                # Braking after raising the ball must use the latest move frame.
                self.players[0].state[4] = speed
                self.send(0, "shoot", travel=travel)
                shot = self.court.ball
                self.assertEqual((shot.x, shot.y, shot.z), (b.x, b.y, b.z))
                for field in ("vx", "vy", "vz"):
                    self.assertAlmostEqual(getattr(shot, field), getattr(expected, field), places=10)
                self.tick(60)
                if direction in (pi/2, -pi/2):
                    self.assertEqual(self.court.stats[0][0], int(speed <= .08))

    def test_missing_travel_uses_heading_and_clamps_offset(self):
        self.send(0, "reach")
        self.send(0, "aim", side=.92, lift=.05)
        b = self.court.ball
        expected = Ball(b.x, b.y, b.z)
        expected.launch(0, 1, .05)
        x, z, _ = HOOPS[0]
        self.players[0].state[3:5] = [atan2(x-b.x, z-b.z)-pi/2, 1]
        self.send(0, "shoot")
        for field in ("vx", "vy", "vz"):
            self.assertAlmostEqual(getattr(self.court.ball, field), getattr(expected, field), places=10)

    def test_invalid_travel_does_not_consume_shot(self):
        self.send(0, "reach")
        self.send(0, "aim", side=0, lift=0)
        before = self.court.snapshot()
        for travel in (None, True, "1", [], float("nan"), float("inf"), -3.143, 3.143):
            with self.subTest(travel=travel):
                with self.assertRaises(ValueError):
                    self.send(0, "shoot", travel=travel)
                self.assertEqual(self.court.snapshot(), before)
        self.send(0, "shoot", travel=-3.142)
        self.assertEqual(self.court.stats[0][1], 1)

    def test_power_uses_lift_for_hand_only_and_keeps_running_drift(self):
        for direction, side, lift in [(0, 0, .25), (pi, 0, -.25), (pi/2, -.25, 0)]:
            self.send(0, "leave")
            self.send(0, "join")
            self.send(0, "reach")
            self.send(0, "aim", side=0, lift=0)
            x, z, _ = HOOPS[0]
            b = self.court.ball
            a = atan2(x-b.x, z-b.z)
            power = .12+.82*sqrt(hypot(x-b.x, z-b.z)/32)
            travel = (a+direction+pi) % (2*pi)-pi
            self.players[0].state[4] = .54
            self.send(0, "shoot", side=0, lift=power*2-1, power=power, travel=travel)
            expected = Ball(b.x, b.y+.07*(power*2-1), b.z)
            expected.launch(0, side, lift, power)
            for field in ("x", "y", "z", "vx", "vy", "vz"):
                self.assertAlmostEqual(getattr(self.court.ball, field), getattr(expected, field), places=10)

    def test_power_validation_zero_and_legacy_compatibility(self):
        self.send(0, "reach")
        self.send(0, "aim", side=0, lift=.6)
        before = self.court.snapshot()
        for power in (None, True, False, "1", [], float("nan"), float("inf"), -.001, 1.001):
            with self.subTest(power=power), self.assertRaises(ValueError):
                self.send(0, "shoot", power=power)
            self.assertEqual(self.court.snapshot(), before)
        self.send(0, "shoot", power=0)
        self.assertEqual((self.court.ball.vx, self.court.ball.vz), (0, 0))
        for params in ({"power": 1}, {}):
            self.send(0, "leave")
            self.send(0, "join")
            self.send(0, "reach")
            self.send(0, "aim", side=0, lift=.6)
            b = self.court.ball
            expected = Ball(b.x, b.y, b.z)
            expected.launch(0, 0, 0 if params else .6, **params)
            self.send(0, "shoot", **params)
            self.assertEqual(self.court.ball, expected)

    def test_free_aim_shooting_away_never_rotates_to_basket(self):
        # Face away from the nearest basket and off-axis from the opposite one.
        self.send(0, "reach")
        self.send(0, "aim", side=.6, lift=.4, heading=0)
        a = self.court.snapshot()["aim"]
        self.assertEqual(a["heading"], 0)
        self.assertEqual(a["hoop"], 1)
        x, y, z = self.players[0].state[:3]
        self.assertAlmostEqual(self.court.ball.x, x-(.075+.14*.6))
        self.assertAlmostEqual(self.court.ball.y, y+.012+2.86+.07*.4)
        self.assertAlmostEqual(self.court.ball.z, z+.54)
        self.send(0, "shoot", power=.62)
        b = self.court.ball
        self.assertAlmostEqual(b.vx, 0)
        self.assertGreater(b.vz, 0)
        self.tick(80)
        self.assertEqual(self.court.stats[0], [0, 1, 0])

    def test_free_aim_changes_reference_without_changing_direction(self):
        self.send(0, "reach")
        self.send(0, "aim", side=-.8, lift=-.6, heading=0)
        self.send(0, "adjust", heading=pi-radians(14))
        self.assertEqual(self.court.snapshot()["aim"]["hoop"], 0)
        self.send(0, "shoot", heading=pi/2)
        self.assertEqual(self.court.flight["hoop"], 2)
        b = self.court.ball
        self.assertAlmostEqual(b.vz, 0)
        self.assertGreater(b.vx, 0)
        x, z, _ = HOOPS[2]
        t = (b.vy+sqrt(b.vy*b.vy-2*GRAVITY*(RIM+.0325-b.y)))/GRAVITY
        self.assertAlmostEqual(b.vx*t, hypot(x-b.x, z-b.z))

    def test_heading_only_on_release_overrides_legacy_aim_and_applies_drift(self):
        self.send(0, "reach")
        self.send(0, "aim", side=.9, lift=.8)
        self.players[0].state[4] = .54
        self.send(0, "shoot", heading=0, travel=pi/2, power=.7)
        b = self.court.ball
        expected = Ball(b.x, b.y, b.z)
        expected.launch(1, -.25, 0, power=.7, heading=0)
        self.assertEqual(self.court.flight["hoop"], 1)
        for field in ("vx", "vy", "vz"):
            self.assertAlmostEqual(getattr(b, field), getattr(expected, field), places=10)

    def test_invalid_heading_is_rejected_before_state_changes(self):
        self.send(0, "reach")
        for act in ("aim", "adjust", "shoot"):
            if act == "adjust":
                self.send(0, "aim", heading=3.142)
            frame = self.court.snapshot()
            for value in (False, None, "0", -3.143, 3.143, float("nan"), float("-inf")):
                with self.subTest(act=act, value=value), self.assertRaises(ValueError):
                    self.send(0, act, heading=value)
            self.assertEqual(self.court.snapshot(), frame)

    def test_low_pose_moves_only_aim_without_accuracy_bonus(self):
        self.send(1, "join")
        self.send(1, "reach")
        p, h = self.players[1], HEIGHTS[1]
        before = self.court.snapshot()["ball"]
        self.court.set_low(p, .5)
        self.assertEqual(self.court.snapshot()["ball"], before)
        self.court.set_low(p, 1)
        self.assertEqual(self.court.snapshot()["ball"], before)
        self.send(1, "aim", side=.75, lift=-.5)
        b = self.court.ball
        self.assertAlmostEqual(b.y, FLOOR+.012+(2.86-.035-.60)*h)
        expected = Ball(b.x, b.y, b.z)
        expected.launch(0, .75, -.5)
        self.send(1, "shoot")
        self.assertEqual(self.court.ball, expected)
        self.tick(60)
        self.assertEqual(self.court.stats[1], [0, 1, 0])

    def test_left_and_right_taps_apply_once_then_free_flight(self):
        for hand in (-1, 1):
            self.court.reset()
            self.send(0, "reach")
            self.tick(6)
            before = self.court.snapshot()["ball"]
            self.send(0, "bounce", hand=hand)
            frame = self.court.snapshot()
            self.assertEqual(frame["bounce"], {"hand": hand, "phase": 0})
            self.assertEqual(frame["ball"][:3], before[:3])
            self.assertEqual(frame["ball"][4], -4.85)
            # A repeated click cannot queue a second impulse.
            self.send(0, "bounce", hand=-hand)
            self.assertEqual(self.court.snapshot(), frame)
            self.tick(2)
            self.assertAlmostEqual(self.court.bounce["phase"], .125/.32)
            self.tick(4)
            b = self.court.ball
            self.assertIsNone(self.court.bounce)
            self.assertGreater(b.vy, 0)
            self.assertGreater(hand*(local(b.x, b.z)[0]+33), .3)
            self.tick(4)
            self.assertGreater(b.vy, 0)
            self.assertIsNone(self.court.bounce)
            self.assertEqual(self.court.owner, 0)
            # At the top of the bounce the other hand can take over.
            self.send(0, "bounce", hand=-hand)
            self.assertEqual(self.court.bounce["hand"], -hand)
            self.assertEqual(b.vy, -4.85)

    def test_miss_never_changes_ball_or_buffers_later_input(self):
        self.send(0, "reach")
        # The first lift begins at ground height. At .1875s it's still rising
        # too fast on the player's right for the left hand to reach across.
        for _ in range(2):
            before = self.court.snapshot()["ball"]
            self.send(0, "bounce", hand=-1)
            self.assertEqual(self.court.event[1:], ["missHand", 0])
            self.assertEqual(self.court.snapshot()["ball"], before)
            self.assertIsNone(self.court.bounce)
            missed = self.court.snapshot()
            self.send(0, "bounce", hand=1)
            self.assertEqual(self.court.snapshot(), missed)
            self.tick(3)
        self.assertGreater(self.court.ball.vy, 0)
        self.assertIsNone(self.court.bounce)
        self.send(0, "bounce", hand=-1)
        self.assertEqual(self.court.bounce["hand"], -1)
        self.tick(4)
        self.send(0, "bounce", hand=-1)  # below the hand after the floor hit
        self.assertEqual(self.court.event[1:], ["missHand", 0])
        self.tick(2)
        # The arm animation has ended, but the last miss still has a cooldown.
        self.assertIsNone(self.court.bounce)
        self.send(0, "bounce", hand=-1)
        self.assertIsNone(self.court.bounce)
        self.assertGreater(self.court.ball.vy, 0)
        self.tick()
        self.send(0, "bounce", hand=-1)
        self.assertEqual(self.court.bounce["hand"], -1)

    def test_low_running_tap_uses_travel_and_height(self):
        self.send(1, "join")
        p, h = self.players[1], HEIGHTS[1]
        self.court.set_low(p, 1)
        self.send(1, "reach")
        b = self.court.ball
        self.assertAlmostEqual(b.vy, sqrt(2*GRAVITY*1.08*h))
        self.tick(5)
        p.state[4] = .6
        u, v = local(b.x, b.z)
        side = (.55-(u+33)/h)/.55*h
        ahead = (.82+(v+13.6)/h)/.55*h
        self.send(1, "bounce", hand=1, travel=pi/2)
        self.assertAlmostEqual(b.vy, -4.85*sqrt(h)*.81)
        self.assertAlmostEqual(b.vx, .6*7.35*1.11+sin(p.state[3])*ahead-cos(p.state[3])*side)
        self.assertAlmostEqual(b.vz, cos(p.state[3])*ahead+sin(p.state[3])*side)

    def test_moving_out_of_range_loses_ball_without_teleport(self):
        self.send(0, "reach")
        self.tick(6)
        self.send(0, "bounce", hand=1)
        before = self.court.snapshot()["ball"]
        p = self.players[0]
        p.state[0] += 3
        self.court.set_low(p, .5)
        self.assertEqual(self.court.snapshot()["ball"], before)
        self.tick()
        self.assertIsNone(self.court.owner)
        self.assertIsNone(self.court.bounce)
        self.assertEqual(self.court.event[1:], ["loose", 0])
        self.assertGreater(self.court.ball.y, GROUND)
        self.assertLess(self.court.ball.vy, -4.85)
        self.send(0, "aim")
        self.assertIsNone(self.court.aim)
        self.send(1, "join")
        before = self.court.snapshot()["ball"]
        self.send(1, "reach")
        self.assertEqual(self.court.owner, 1)
        self.assertEqual(self.court.event[1:], ["pickup", 1])
        self.assertEqual(self.court.snapshot()["ball"][:3], before[:3])

    def test_untouched_ball_settles_even_when_nearby(self):
        self.players[0].state = pose(-32.43, -13.98)
        self.send(0, "reach")
        self.tick(200)
        self.assertTrue(self.court.settled)
        self.assertIsNone(self.court.owner)
        self.assertEqual(self.court.event[1:], ["loose", 0])
        self.assertEqual(self.court.ball.y, GROUND)
        self.send(0, "reach")
        self.assertEqual(self.court.owner, 0)
        self.assertGreater(self.court.ball.vy, 0)

    def test_aim_cancel_pass_and_leave_clear_dribble(self):
        self.send(1, "join")
        self.send(0, "reach")
        self.tick(6)
        self.send(1, "bounce", hand=-1)
        self.assertIsNone(self.court.bounce)
        self.send(0, "bounce", hand=-1)
        self.send(0, "aim", heading=0)
        self.send(0, "bounce", hand=-1)
        self.assertIsNone(self.court.bounce)
        self.assertFalse(self.court.ball.live)
        p = self.players[0]
        p.state[4] = .32
        before = self.court.snapshot()["ball"]
        self.send(0, "cancel")
        b = self.court.ball
        self.assertEqual(self.court.snapshot()["ball"][:3], before[:3])
        self.assertTrue(b.live)
        self.assertAlmostEqual(b.vx, sin(p.state[3])*.32*7.35)
        self.assertAlmostEqual(b.vz, cos(p.state[3])*.32*7.35)
        self.assertEqual(b.vy, 0)
        self.tick(5)
        self.assertLess(b.y, before[1])
        self.send(0, "bounce", hand=1)
        self.assertIsNotNone(self.court.bounce)
        self.send(0, "pass", to=1)
        self.assertIsNone(self.court.bounce)
        self.assertFalse(self.court.ball.live)
        self.tick(5)
        self.assertEqual(self.court.owner, 1)
        self.send(1, "bounce", hand=1)
        self.assertIsNotNone(self.court.bounce)
        self.send(1, "leave")
        self.assertIsNone(self.court.bounce)
        self.assertIsNone(self.court.owner)

    def test_bounce_requires_integer_hand_and_possession(self):
        self.send(0, "bounce", hand=-1)
        self.assertIsNone(self.court.bounce)
        self.send(0, "reach")
        for value in (0, 2, False, True, None, "1", -1., 1.):
            with self.subTest(hand=value), self.assertRaises(ValueError):
                self.send(0, "bounce", hand=value)
        with self.assertRaises(ValueError):
            self.send(0, "bounce")
        self.tick(6)
        for value in (None, False, "0", [], -3.143, 3.143, float("nan"), float("inf")):
            with self.subTest(travel=value), self.assertRaises(ValueError):
                self.send(0, "bounce", hand=1, travel=value)
        self.assertIsNone(self.court.bounce)
        self.send(0, "bounce", hand=1)
        self.assertIsNotNone(self.court.bounce)
        self.court.reset()
        self.assertIsNone(self.court.bounce)

    def observed_taps(self, frames, runner=None):
        """Count actual hand animations in the same 16 Hz frames as an observer."""
        previous = self.court.snapshot()["bounce"]
        taps = []
        for _ in range(frames):
            if runner is not None:
                state = self.players[runner].state
                state[0] += sin(state[3])*state[4]*7.35/16
                state[2] += cos(state[3])*state[4]*7.35/16
            self.tick()
            beat = self.court.snapshot()["bounce"]
            if beat and not previous:
                taps.append(beat["hand"])
            previous = beat
        return taps

    def test_handle_validation_ownership_and_snapshot(self):
        self.send(1, "join")
        self.send(0, "handle", hand=-1)
        self.assertIsNone(self.court.handle)
        self.send(0, "reach")
        before = self.court.snapshot()
        for params in [{}, *({"hand": bad} for bad in (False, True, None, "0", [], 1., 0., -2, 2)),
                       {"hand": 1, "cancel": True}, {"hand": -1, "cancel": True},
                       {"hand": 0, "cancel": 1}, {"hand": 0, "cancel": None}]:
            with self.subTest(params=params), self.assertRaises(ValueError):
                self.send(0, "handle", **params)
        self.send(1, "handle", hand=-1)
        self.assertIsNone(self.court.handle)
        self.send(0, "handle", hand=1)
        self.send(1, "handle", hand=0, cancel=True)
        self.assertEqual(self.court.snapshot(), before)
        self.assertEqual(self.observed_taps(10), [1])
        self.send(0, "aim", heading=0)
        self.send(0, "handle", hand=-1)
        self.assertIsNone(self.court.handle)
        self.send(0, "cancel")
        self.assertEqual(self.observed_taps(20), [])

    def test_handle_single_click_latest_hand_and_focus_loss(self):
        self.send(0, "reach")
        self.send(0, "handle", hand=-1)
        self.send(0, "handle", hand=0)
        self.tick(2)
        self.send(0, "handle", hand=1)
        self.send(0, "handle", hand=0)
        self.assertEqual(self.observed_taps(22), [1])
        self.assertIsNone(self.court.handle)
        self.send(0, "handle", hand=-1)
        self.send(0, "handle", hand=0, cancel=True)
        self.assertIsNone(self.court.handle)
        self.assertEqual(self.observed_taps(40), [])

    def test_handle_holds_switches_and_releases_without_an_extra_push(self):
        self.send(0, "reach")
        self.send(0, "handle", hand=-1)
        self.assertEqual(self.observed_taps(24), [-1, -1])
        self.assertLess(local(self.court.ball.x, self.court.ball.z)[0], -33)
        self.send(0, "handle", hand=1)
        self.assertEqual(self.observed_taps(24), [1, 1, 1])
        self.assertGreater(local(self.court.ball.x, self.court.ball.z)[0], -33)
        self.send(0, "handle", hand=1)  # repeated down while still holding
        self.send(0, "handle", hand=0)
        self.assertIsNone(self.court.handle)
        self.assertEqual(self.observed_taps(160), [])
        self.assertTrue(self.court.settled)
        self.assertIsNone(self.court.owner)

    def test_handle_running_and_crouching_for_all_seats(self):
        for seat in range(7):
            for low, speed in ((0, 1), (1, .2)):
                with self.subTest(seat=seat, low=low):
                    self.court.reset()
                    p = self.players[seat]
                    p.state = pose(-33, -13.6)
                    p.state[4] = speed
                    self.send(seat, "join")
                    self.court.set_low(p, low)
                    self.send(seat, "reach")
                    self.send(seat, "handle", hand=-1)
                    taps = self.observed_taps(32, runner=seat)
                    self.assertGreaterEqual(len(taps), 3)
                    self.assertEqual(set(taps), {-1})
                    self.assertEqual(self.court.owner, seat)
                    self.assertTrue(self.court.ball.live)
                    self.send(seat, "leave")
                    self.assertIsNone(self.court.handle)

    def test_handle_rescues_a_dying_roll_but_not_a_fast_fall(self):
        self.send(0, "reach")
        self.send(0, "handle", hand=1)
        self.send(0, "handle", hand=0)
        b = self.court.ball
        b.y, b.vy = GROUND+.19, -3
        self.now += 1/64
        self.court.advance(self.players, self.now, 1/64)
        self.assertLess(b.vy, -3)
        self.assertIsNone(self.court.bounce)
        b.y, b.vx, b.vy, b.vz = GROUND, 0, 0, 0
        self.tick()
        self.assertGreater(b.vy, 5)
        self.assertFalse(self.court.settled)
        self.assertIsNone(self.court.bounce)
        self.assertEqual(self.observed_taps(24), [1])

    def test_handle_does_not_prevent_steals_passes_or_distance_loss(self):
        self.send(1, "join")
        self.send(0, "reach")
        self.send(0, "handle", hand=1)
        self.send(1, "reach")
        self.tick(10)
        self.assertEqual(self.court.owner, 0)
        self.send(1, "reach")
        self.assertEqual(self.court.event[1:], ["steal", 1])
        self.assertIsNone(self.court.handle)
        self.assertIsNone(self.court.bounce)
        self.send(1, "handle", hand=-1)
        self.send(1, "pass", to=0)
        self.assertIsNone(self.court.handle)
        self.tick(5)
        self.assertEqual(self.court.owner, 0)
        self.send(0, "handle", hand=1)
        self.players[0].state[0] += 4
        self.tick()
        self.assertIsNone(self.court.handle)
        self.assertIsNone(self.court.owner)
        self.assertEqual(self.court.event[1:], ["loose", 0])

    def test_low_pass_uses_both_players_heights(self):
        self.players[1].state = pose(-33, -21.1)
        self.send(1, "join")
        self.send(0, "reach")
        self.court.set_low(self.players[0], .5)
        self.court.set_low(self.players[1], 1)
        self.send(0, "pass", to=1)
        b, t = self.court.ball, 7.5/15
        self.assertAlmostEqual(b.y, FLOOR+.012+(2.03-.30)*HEIGHTS[0])
        target = b.y+b.vy*t-.5*GRAVITY*t*t
        self.assertAlmostEqual(target, FLOOR+(1.83-.60)*HEIGHTS[1])
        self.tick(10)
        self.assertEqual(self.court.owner, 1)
        self.assertEqual(self.court.event[1:], ["catch", 1])

    def test_low_defender_must_stand_to_reach_a_high_ball(self):
        self.send(1, "join")
        self.send(0, "reach")
        self.send(0, "aim", side=0, lift=0)
        self.tick(10)
        self.court.set_low(self.players[1], 1)
        self.send(1, "reach")
        self.tick(1)
        self.assertEqual(self.court.owner, 0)
        self.court.set_low(self.players[1], 0)
        self.tick(1)
        self.assertEqual(self.court.owner, 1)
        self.assertEqual(self.court.stats[1][2], 1)

    def test_low_validation_jump_and_seat_reuse(self):
        p = self.players[0]
        self.court.set_low(self.players[1], 1)
        self.assertEqual(self.court.snapshot()["low"], {0: 0})
        p.state[6] = .02
        self.court.set_low(p, .75)
        frame = self.court.snapshot()
        for low in (False, True, -.01, 1.001, None, "0", [], float("nan"), float("inf")):
            with self.subTest(low=low), self.assertRaises(ValueError):
                self.court.set_low(p, low)
        self.assertEqual(self.court.low, {0: .75})
        p.state[6] = .021
        self.court.set_low(p, 1)
        self.assertEqual(self.court.low, {0: 0})
        self.assertEqual(frame["low"], {0: .75})
        p.state[6] = 0
        self.court.set_low(p, 1)
        p.state[6] = .5
        self.tick()
        self.assertEqual(self.court.low, {0: 0})
        p.state[6] = 0
        self.court.set_low(p, 1)
        self.send(0, "leave")
        self.assertEqual(self.court.snapshot()["low"], {})
        self.send(0, "join")
        self.assertEqual(self.court.snapshot()["low"], {0: 0})

    def test_invalid_data_and_nonparticipants(self):
        for act, kw in [("aim", dict(side=2, lift=0)), ("pass", dict(to=True)),
                        ("pass", dict(to=7)), ("adjust", dict(side=0)),
                        ("adjust", dict(side=0, lift=float("nan"))),
                        ("shoot", dict(side=False, lift=0)), ("missing", {})]:
            with self.assertRaises(ValueError):
                self.send(0, act, **kw)
        self.send(1, "reach")
        self.assertIsNone(self.court.owner)
        self.players[2].state = pose(0, 36)
        self.send(2, "join")
        self.assertEqual(self.court.members, {0})
        self.send(0, "reach")
        self.send(0, "pass", to=1)
        self.assertEqual(self.court.owner, 0)


if __name__ == "__main__":
    unittest.main(verbosity=2)
