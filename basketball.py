"""One authoritative ball per campus room. Physics mirrors src/basketball/physics.js."""
from dataclasses import dataclass
from math import atan2, ceil, cos, floor, hypot, radians, sin, sqrt


C, S = cos(radians(14)), sin(radians(14))
FLOOR, RADIUS, RIM, GRAVITY = .72, .208, 6.49, 9.81 * 1.75
GROUND = FLOOR + RADIUS
HEIGHTS = (1, .962, 1.026, 1.006, .987, 1.04, .949)


def world(u, v):
    return 399 + C*u - S*v, 507 + S*u + C*v


def local(x, z):
    return C*(x-399) + S*(z-507), C*(z-507) - S*(x-399)


def clamp(n, low, high):
    return min(high, max(low, n))


def on_court(p):
    if not p or not p.state or abs(p.state[1] - FLOOR) > .65:
        return False
    u, v = local(p.state[0], p.state[2])
    return abs(u) < 51 and abs(v) < 32


HOOPS = tuple((*world(u, end*24.44), end) for u in (-33, 0, 33) for end in (-1, 1))
SPAWN = world(-32.43, -14.76)


@dataclass
class Ball:
    x: float
    y: float
    z: float
    vx: float = 0.
    vy: float = 0.
    vz: float = 0.
    scored: bool = False
    under: int = -1
    carry: float = 0.
    live: bool = False

    def launch(self, hoop, side, lift, power=None, heading=None):
        x, z, end = HOOPS[hoop]
        dx, dz = x-self.x, z-self.z
        d = hypot(dx, dz)
        if heading is not None:
            fx, fz = sin(heading), cos(heading)
        else:
            fx, fz = (dx/d, dz/d) if d > .001 else (-S*end, C*end)
        extra = lift*clamp(.29*d, 2, 5.8)
        if power is None:
            reach = d + extra
        else:
            # Soften small timing errors near the target power, while preserving
            # short/long misses and any residual movement at release.
            ideal = .12 + .82*sqrt(d/32)
            window = clamp(.055-.001*d, .024, .052)
            soft = clamp(power-ideal, -window, window)
            adjusted = power-soft
            reach = max(0, 32*(max(0, adjusted-.12)/.82)**2 + .10*soft/window + extra)
        offset = side*clamp(.23*d, 1.65, 4)
        rise = RIM + .0325 - self.y
        t = sqrt(2*max(1, rise+max(3.5, 1.1*reach))/GRAVITY)
        self.vx, self.vz = (fx*reach-fz*offset)/t, (fz*reach+fx*offset)/t
        self.vy = rise/t + .5*GRAVITY*t

    def contact(self, dx, dy, dz, restitution):
        d2 = dx*dx + dy*dy + dz*dz
        if not 1e-15 <= d2 < RADIUS*RADIUS:
            return False
        d = sqrt(d2)
        sep = (RADIUS-d)/d
        self.x += dx*sep
        self.y += dy*sep
        self.z += dz*sep
        speed = self.vx*dx + self.vy*dy + self.vz*dz
        if speed >= 0:
            return False
        impulse = (1+restitution)*speed/d2
        self.vx -= impulse*dx
        self.vy -= impulse*dy
        self.vz -= impulse*dz
        return True

    def basket(self, i, old_y):
        x, z, end = HOOPS[i]
        dx, dz = self.x-x, self.z-z
        u, v = C*dx+S*dz, -S*dx+C*dz-.56*end
        du, dv = u-clamp(u, -1.75, 1.75), v-clamp(v, -.12, .12)
        hit = self.contact(C*du-S*dv, self.y-clamp(self.y, 6.13, 8.06), S*du+C*dv, .69)
        dx, dz = self.x-x, self.z-z
        r = hypot(dx, dz)
        if r > .8 or abs(self.y-RIM) > .3:
            return hit
        if r > 1e-8:
            k = 1-clamp(r, .44, .58)/r
            hit = self.contact(dx*k, self.y-clamp(self.y, RIM, RIM+.065), dz*k, .63) or hit
        if not self.scored and hypot(self.x-x, self.z-z) <= .44-RADIUS+1e-6:
            if old_y < RIM <= self.y:
                self.under = i
            if old_y > RIM >= self.y and self.vy < 0 and self.under != i:
                self.scored = True
                self.vx *= .26
                self.vz *= .26
                self.vy *= .76
        return hit

    def step(self, dt):
        """Fixed 360 Hz substeps keep a glancing board or rim hit repeatable."""
        ticks = self.carry + dt*360
        count = floor(ticks+1e-9)
        self.carry = ticks-count
        t = 1/360
        hit = bounced = False
        for _ in range(count):
            old_y = self.y
            self.x += self.vx*t
            self.z += self.vz*t
            self.y += (self.vy-.5*GRAVITY*t)*t
            self.vy -= GRAVITY*t
            if self.y <= GROUND:
                self.y = GROUND
                if self.vy < -.85:
                    bounced = True
                    self.vy *= -.82 if self.live else -.72
                    damping = .86 if self.live else .79
                    self.vx *= damping
                    self.vz *= damping
                else:
                    self.vy = 0.
                    speed = hypot(self.vx, self.vz)
                    if speed:
                        drag = max(0, 1-t*(1.15+.94/speed))
                        self.vx *= drag
                        self.vz *= drag
                    if not self.vx and not self.vz:
                        return hit, bounced, True
            elif 5.9 < self.y < 8.3:
                for i, (x, z, _) in enumerate(HOOPS):
                    if abs(self.x-x) < 2.4 and abs(self.z-z) < 2.4:
                        hit = self.basket(i, old_y) or hit
                        break
        return hit, bounced, False


def hand(p, side, height, ahead, heading=None):
    x, y, z, h, _, _, air = p.state
    if heading is not None:
        h = heading
    return Ball(x+sin(h)*ahead-cos(h)*side, y+.012+air+height, z+cos(h)*ahead+sin(h)*side)


def validate(data):
    act = data.get("act")
    if act not in ("join", "leave", "reach", "bounce", "handle", "aim", "adjust", "cancel", "shoot", "pass", "find"):
        raise ValueError
    if act == "bounce" and (type(data.get("hand")) is not int or data["hand"] not in (-1, 1)):
        raise ValueError
    if act == "handle":
        side, cancel = data.get("hand"), data.get("cancel", False)
        if type(side) is not int or side not in (-1, 0, 1):
            raise ValueError
        if type(cancel) is not bool or (cancel and side):
            raise ValueError
    if act in ("aim", "adjust", "shoot") and "heading" in data:
        heading = data["heading"]
        if type(heading) not in (int, float) or not -3.142 <= heading <= 3.142:
            raise ValueError
    if (act == "adjust" and "heading" not in data) or "side" in data or "lift" in data:
        for key in ("side", "lift"):
            n = data.get(key)
            if type(n) not in (int, float) or not -1 <= n <= 1:
                raise ValueError
    if act == "pass" or "to" in data:
        if type(data.get("to")) is not int or data["to"] not in range(7):
            raise ValueError
    if act in ("shoot", "bounce") and "travel" in data:
        travel = data["travel"]
        if type(travel) not in (int, float) or not -3.142 <= travel <= 3.142:
            raise ValueError
    if act == "shoot" and "power" in data:
        power = data["power"]
        if type(power) not in (int, float) or not 0 <= power <= 1:
            raise ValueError
    return act


class Court:
    def __init__(self):
        self.members = set()
        self.stats = {}
        self.low = {}
        self.cool, self.reach, self.follow = {}, {}, {}
        self.event = [0, "", None]
        self.last = None
        self.find_after = 0
        self.reset()

    def reset(self, where=SPAWN):
        self.ball = Ball(where[0], GROUND, where[1])
        self.owner = self.aim = self.flight = self.handle = None
        self.end_bounce()
        self.protected = self.released = self.tap_ready = 0
        self.settled = True
        self.reach.clear()
        self.follow.clear()

    def notice(self, kind, seat=None):
        self.event = [self.event[0]+1, kind, seat]

    def end_bounce(self):
        self.bounce = None
        self.bounce_start = 0

    def set_handle(self, side, cancel):
        # Only the latest press is pending. A quick release lets that first
        # contact finish, while losing focus must cancel even a pending tap.
        if side:
            if not self.handle or not self.handle["held"] or self.handle["hand"] != side:
                self.handle = {"hand": side, "held": True, "pending": True}
        elif self.handle and self.handle["pending"] and not cancel:
            self.handle["held"] = False
        else:
            self.handle = None

    def guide_dribble(self, p, now, dt):
        b, h, low = self.ball, HEIGHTS[p.id], self.low[p.id]
        side = self.handle["hand"]
        x, _, z, heading, speed, _, _ = p.state
        px, pz = sin(heading), cos(heading)
        run = 7.35*clamp(speed, 0, 1)
        ex = (px*.82-pz*side*.55)*h-(b.x-x)
        ez = (pz*.82+px*side*.55)*h-(b.z-z)
        k = min(1, dt*14)
        b.vx += (px*run+3.4*ex-b.vx)*k
        b.vz += (pz*run+3.4*ez-b.vz)*k
        # Keep the ball in play if the rolling segment ended during this step.
        self.settled = False
        b.live = True
        gap = b.y-GROUND
        if now < self.tap_ready or b.vy > .40 or gap > (2.10-.46*low)*h:
            return
        top = (1.52-.44*low)*h
        if gap < .35*h:
            # Let a fast falling ball hit the floor. A dying roll needs one
            # upward gather before the hand can push it back down.
            if b.vy >= -.85:
                b.vy = sqrt(2*GRAVITY*(top-gap))
            return
        b.vx = px*run*1.11+ex/.55
        b.vz = pz*run*1.11+ez/.55
        b.vy = -sqrt(max(2, 2*GRAVITY*(top/.82**2-gap)))
        self.tap_ready = now+.40
        self.bounce_start = now
        self.bounce = {"hand": side, "phase": 0.}
        self.handle["pending"] = False
        if not self.handle["held"]:
            self.handle = None

    def tap(self, p, side, travel, now):
        if now < self.tap_ready:
            return
        self.tap_ready = now+.18
        b, h, low = self.ball, HEIGHTS[p.id], self.low[p.id]
        x, _, z, heading, speed, _, air = p.state
        dx, dz = b.x-x, b.z-z
        sx, cx = sin(heading), cos(heading)
        s, f = (-cx*dx+sx*dz)/h, (sx*dx+cx*dz)/h
        y = (b.y-GROUND-air)/h
        cross = y >= 1.02-.25*low and abs(b.vy) <= 2.55
        if not (.60-.24*low <= y <= 2.10-.46*low and -.18 <= f <= 1.52
                and hypot(s, f) <= 1.68 and abs(s) <= 1.13
                and s*side >= (-.77 if cross else -.29)):
            self.notice("missHand", p.id)
            return
        timing = max(0, abs(b.vy)-2)
        across = ((side*.55-s)/.55 + side*.62*timing)*h
        ahead = ((.82-f)/.55 + .40*timing)*h
        run = clamp(speed, 0, 1)*7.35*1.11
        b.vx = sin(travel)*run + sx*ahead - cx*across
        b.vz = cos(travel)*run + cx*ahead + sx*across
        b.vy = -4.85*sqrt(h)*(1-.19*low)
        b.live = True
        # Only the arm has a fixed animation duration. The ball stays in flight.
        self.bounce_start = now
        self.bounce = {"hand": side, "phase": 0.}

    def set_low(self, p, low):
        if type(low) not in (int, float) or not 0 <= low <= 1:
            raise ValueError
        if p.id not in self.members or not on_court(p):
            return
        self.low[p.id] = 0 if p.state[6] > .02 else low
        if p.id == self.owner and self.aim:
            self.hold(p)

    def leave(self, p):
        seat = p.id
        if seat not in self.members:
            return
        self.members.remove(seat)
        for table in (self.stats, self.low, self.cool, self.reach, self.follow):
            table.pop(seat, None)
        if self.owner == seat:
            self.drop()
        elif self.flight and seat in (self.flight["from"], self.flight.get("to")):
            # A loose ball can continue travelling, but a reused seat may neither
            # inherit a pending goal nor automatically catch an old pass.
            self.flight = None
        if self.event[2] == seat:
            self.notice("")
        if not self.members:
            self.reset()
            self.last = None
            self.find_after = 0

    def hold(self, p):
        h = HEIGHTS[p.id]
        low = self.low[p.id]
        if self.aim:
            a = self.aim
            yaw = a.get("heading")
            if yaw is None:
                x, z, _ = HOOPS[a["hoop"]]
                yaw = atan2(x-p.state[0], z-p.state[2])
            self.ball = hand(p, (.075+.14*a["side"])*h, (2.86+.07*a["lift"]-.60*low)*h, .54*h, yaw)
            if "heading" in a:
                # The basket provides a distance reference only. The player
                # chooses the actual horizontal direction, including away shots.
                fx, fz = sin(yaw), cos(yaw)

                def rank(i):
                    x, z, _ = HOOPS[i]
                    dx, dz = x-self.ball.x, z-self.ball.z
                    d = hypot(dx, dz)
                    return d + 80*(1-(dx*fx+dz*fz)/max(.001, d))

                a["hoop"] = min(range(len(HOOPS)), key=rank)

    def drop(self):
        self.end_bounce()
        self.owner = self.aim = self.handle = None
        self.ball.live = True
        self.protected = 0

    def touch(self, players, p, now):
        seat, b, flight = p.id, self.ball, self.flight
        if seat == self.owner or seat not in self.members or not on_court(p):
            return
        x, y, z, _, _, _, air = p.state
        h = HEIGHTS[seat]
        if not -.08 <= b.y-y-air <= (3.25-.60*self.low[seat])*h:
            return
        d = hypot(b.x-x, b.z-z)
        kind = "pickup"
        if self.owner is not None:
            if now < self.protected or d > 1.52*h:
                return
            carrier = players[self.owner].state
            dist = hypot(x-carrier[0], z-carrier[2])
            if dist >= .82 and d >= dist+.26:
                return
            kind = "steal"
        elif flight:
            if d > 1.57*h or (seat == flight["from"] and now-self.released < .35):
                return
            if seat == flight.get("to"):
                kind = "catch"
            elif seat != flight["from"] and (flight["type"] == "pass" or
                                              not flight["bounced"] and not b.scored):
                kind = "intercept"
        elif d > 1.95*h:
            return
        self.end_bounce()
        self.tap_ready = 0
        self.owner, self.protected = seat, now+.52
        self.aim = self.flight = self.handle = None
        self.settled = False
        self.reach.pop(seat, None)
        self.follow.pop(seat, None)
        if kind in ("steal", "intercept"):
            self.stats[seat][2] += 1
        # A catch redirects the existing ball. No position snaps to the player.
        height = (1.52-.44*self.low[seat])*h
        up = sqrt(2*GRAVITY*max(0, height-(b.y-GROUND)))
        t = max(.27, up/GRAVITY)
        q = hand(p, 0, 0, .78*h)
        speed = clamp(p.state[4], 0, 1)*7.35
        self.ball = Ball(b.x, b.y, b.z, (q.x-b.x)/t+sin(p.state[3])*speed, up,
                         (q.z-b.z)/t+cos(p.state[3])*speed, live=True)
        self.notice(kind, seat)

    def command(self, players, p, data, now):
        act = validate(data)
        seat = p.id
        if players.get(seat) is not p:
            return
        if act == "leave":
            self.leave(p)
            return
        if not on_court(p):
            self.leave(p)
            return
        if act == "join":
            self.members.add(seat)
            self.stats.setdefault(seat, [0, 0, 0])
            self.low.setdefault(seat, 0)
            if self.last is None:
                self.last = now
            return
        if seat not in self.members:
            return
        # Resolve earlier motion and reaches before committing a new intent.
        self.advance(players, now, now-self.last)
        x, _, z = p.state[:3]
        if act == "reach" and seat != self.owner and now >= self.cool.get(seat, 0):
            self.cool[seat], self.reach[seat] = now+.56, now+.38
            self.touch(players, p, now)
        elif act == "find" and self.settled and now >= self.find_after:
            pt = hand(p, .53, 0, 1.16)
            u, v = local(pt.x, pt.z)
            self.reset((pt.x, pt.z) if abs(u) < 51 and abs(v) < 32 else (x, z))
            self.find_after = now+1
        elif self.owner != seat:
            return
        elif act == "bounce" and not self.aim:
            self.tap(p, data["hand"], data.get("travel", p.state[3]), now)
        elif act == "handle" and not self.aim:
            self.set_handle(data["hand"], data.get("cancel", False))
        elif act == "aim" and not self.aim:
            self.handle = None
            self.end_bounce()
            hoop = min(reversed(range(6)), key=lambda i: hypot(HOOPS[i][0]-x, HOOPS[i][1]-z))
            n = self.stats[seat][1]
            self.aim = {"hoop": hoop, "side": data.get("side", .23 if n % 2 else -.23),
                        "lift": data.get("lift", .16 if n % 3 == 2 else -.16)}
            if "heading" in data:
                self.aim["heading"] = data["heading"]
            self.hold(p)
        elif act in ("adjust", "shoot") and self.aim:
            if "side" in data:
                self.aim.update(side=data["side"], lift=data["lift"])
            if "heading" in data:
                self.aim["heading"] = data["heading"]
            self.hold(p)
            if act == "shoot":
                # Keep the hand position fixed. Residual movement only affects
                # the launch velocity, in the same basket-relative axes as the guide.
                hoop = self.aim["hoop"]
                heading = self.aim.get("heading")
                power = data.get("power")
                if heading is None:
                    hx, hz, _ = HOOPS[hoop]
                    angle = atan2(hx-self.ball.x, hz-self.ball.z)
                else:
                    angle = heading
                relative = data.get("travel", p.state[3]) - angle
                drift = .50*clamp((p.state[4]-.08)/.92, 0, 1)
                side = -sin(relative)*drift
                lift = cos(relative)*drift
                if heading is None:
                    side = clamp(self.aim["side"]+side, -1, 1)
                if power is None and heading is None:
                    lift = clamp(self.aim["lift"]+lift, -1, 1)
                self.ball.launch(hoop, side, lift, power, heading)
                self.flight = {"type": "shot", "from": seat, "hoop": hoop, "bounced": False}
                self.stats[seat][1] += 1
                self.follow[seat], self.released = now+.47, now
                self.owner = self.aim = None
                self.notice("shoot", seat)
        elif act == "cancel" and self.aim:
            self.aim = None
            self.end_bounce()
            speed = clamp(p.state[4], 0, 1)*7.35
            self.ball.vx = sin(p.state[3])*speed
            self.ball.vz = cos(p.state[3])*speed
            self.ball.vy = 0
            self.ball.live = True
        elif act == "pass":
            to = data["to"]
            if to == seat or to not in self.members or not on_court(players.get(to)):
                return
            tx, ty, tz, _, _, _, air = players[to].state
            d = hypot(tx-x, tz-z)
            if d > 25:
                return
            self.handle = None
            self.end_bounce()
            t = clamp(d/15, .32, 1.45)
            h = HEIGHTS[seat]
            b = self.ball = hand(p, 0, (2.03-.60*self.low[seat])*h, .76*h, atan2(tx-x, tz-z))
            b.vx, b.vz = (tx-b.x)/t, (tz-b.z)/t
            b.vy = (ty+air+(1.83-.60*self.low[to])*HEIGHTS[to]-b.y)/t + .5*GRAVITY*t
            self.flight = {"type": "pass", "from": seat, "to": to, "bounced": False}
            self.follow[seat], self.released = now+.31, now
            self.owner = self.aim = None
            self.notice("pass", seat)

    def move_ball(self, dt):
        b = self.ball
        scored = b.scored
        hit, floor_hit, self.settled = b.step(dt)
        if self.flight:
            seat = self.flight["from"]
            shot = self.flight["type"] == "shot"
            if b.scored and not scored and shot:
                self.stats[seat][0] += 1
                self.notice("goal", seat)
            if hit or floor_hit:
                self.flight["bounced"] = True
            if floor_hit and shot and not b.scored:
                self.notice("miss", seat)
            if self.settled or (floor_hit and not b.scored):
                self.flight = None
        u, v = local(b.x, b.z)
        if abs(u) >= 51.5 or abs(v) >= 32.7:
            self.reset(world(clamp(u, -48, 48), clamp(v, -29, 29)))
            self.notice("out")

    def advance(self, players, now, dt):
        if not self.members:
            return
        for seat in tuple(self.members):
            if not on_court(players[seat]):
                self.leave(players[seat])
            elif players[seat].state[6] > .02:
                self.low[seat] = 0
        if not self.members:
            return
        elapsed = max(0., min(now-self.last, dt, .25))
        self.last = max(now, self.last)
        count = max(1, ceil(elapsed*60))
        step = elapsed/count
        for i in range(count):
            t = now-(count-i-1)*step
            if self.bounce:
                phase = (t-self.bounce_start)/.32
                if phase >= 1-1e-9:
                    self.end_bounce()
                else:
                    self.bounce["phase"] = max(0, phase)
            if self.aim:
                self.hold(players[self.owner])
            elif not self.settled or self.handle:
                self.move_ball(step)
                if self.owner is not None:
                    carrier = players[self.owner]
                    dist = hypot(self.ball.x-carrier.state[0], self.ball.z-carrier.state[2])
                    if dist > 1.85*HEIGHTS[self.owner] or (self.settled and not self.handle):
                        self.notice("loose", self.owner)
                        self.drop()
                    elif self.handle and step > 0:
                        self.guide_dribble(carrier, t, step)
            for seat, until in list(self.reach.items()):
                if t >= until:
                    del self.reach[seat]
                else:
                    self.touch(players, players[seat], t)
            if self.flight and self.flight["type"] == "pass" and t-self.released > .12:
                p = players[self.flight["to"]]
                if hypot(self.ball.x-p.state[0], self.ball.z-p.state[2]) < .82:
                    self.touch(players, p, t)
        self.follow = {k: v for k, v in self.follow.items() if v > now}

    def snapshot(self):
        b = self.ball
        return {"members": sorted(self.members), "owner": self.owner,
                "ball": [round(v, 5) for v in (b.x, b.y, b.z, b.vx, b.vy, b.vz)],
                "aim": self.aim and self.aim.copy(), "flight": self.flight and self.flight.copy(),
                "stats": {k: v[:] for k, v in self.stats.items()},
                "low": self.low.copy(),
                "bounce": self.bounce and self.bounce.copy(),
                "reach": sorted(self.reach), "follow": sorted(self.follow), "event": self.event[:]}
