"""Server-owned free football, in metres in the 2018 school's local pitch frame."""
from dataclasses import dataclass
from itertools import combinations
from math import atan2, cos, exp, hypot, pi, sin, sqrt


DT = 1 / 120
R = .132
LENGTH = 75.5 / 1.75
MOUTH, BAR, POST, DEPTH = 6.5 / 1.75, 4.467 / 1.75, .117 / 1.75, 3.36 / 1.75
# Allow the grass and the edge of the track. Crossing a painted line never resets play.
EDGE_X, EDGE_Z = 34., 49.
FORM = ((0., 0.), (4.55, -6.45), (-4.55, -5.), (6., .5), (-6., 2.), (3., 5.), (-3., 6.))


def clamp(v, a, b):
    return min(b, max(a, v))


def number(data, key, lo, hi, default=None):
    v = data.get(key, default)
    # Deliberately reject JSON booleans, NaN, infinities and out-of-range values.
    if type(v) not in (float, int) or not lo <= v <= hi:
        raise ValueError
    return float(v)


def distance(a, b):
    return hypot(a.x-b.x, a.z-b.z)


def angle(a, b):
    return atan2(b.x-a.x, a.z-b.z)


@dataclass
class Ball:
    x: float = 0.
    y: float = R
    z: float = 17-LENGTH-.72
    vx: float = 0.
    vy: float = 0.
    vz: float = 0.
    spin: float = 0.
    kind: str = ""
    age: float = 0.
    scored: bool = False

    def reflect(self, nx, ny, nz, depth, restitution):
        self.x += depth*nx
        self.y += depth*ny
        self.z += depth*nz
        v = self.vx*nx + self.vy*ny + self.vz*nz
        if v < 0:
            impulse = (1+restitution)*v
            self.vx -= impulse*nx
            self.vy -= impulse*ny
            self.vz -= impulse*nz
            self.spin *= .55
        return v

    def net(self, old_x, old_y, old_z):
        """Collide with round posts, crossbar and sloping net before awarding goals."""
        s, side = (1 if self.z > 0 else -1), (1 if self.x > 0 else -1)
        d, a = abs(self.z)-LENGTH, abs(self.x)-MOUTH
        if d < -.45 or d > DEPTH+.45 or a > .45 or self.y > BAR+.45:
            return
        prev = old_z*s-LENGTH
        x, y = max(0., a)*side, self.y-BAR
        if y < 0 and abs(a) < -y:
            x, y = a*side, 0.
        r = hypot(x, y, d)
        if 1e-9 < r < R+POST:
            if self.reflect(x/r, y/r, d*s/r, R+POST-r, .65) < -.3:
                return "post"
        if prev < R <= d and a <= -R and self.y+R <= BAR-POST and not self.scored:
            self.scored = True
            return "goal"
        if d <= 0:
            return
        back = DEPTH-.46*self.y
        if abs(a) < R and self.y < BAR and d < back+.04:
            n = 1 if abs(old_x) > MOUTH else -1
            self.reflect(n*side, 0, 0, R-a*n, .23)
        if a < 0 and abs(d-back) < R*1.2 and self.y < BAR:
            n = 1 if prev > DEPTH-.46*old_y else -1
            h = hypot(1, .46)
            self.reflect(0, n*.46/h, n*s/h, R-(d-back)*n/h, .16)
        if a < 0 and d < back and abs(self.y-BAR) < R:
            n = 1 if old_y > BAR else -1
            self.reflect(0, n, 0, R-(self.y-BAR)*n, .22)

    def step(self):
        # Same rolling drag, spin decay, gravity and turf bounce as football.js.
        x, y, z = self.x, self.y, self.z
        rolling = y <= R+.00001 and self.vy <= .01
        speed = hypot(self.vx, self.vz)
        drag = max(0, 1-DT*2.65/max(.0001, speed)) if rolling else 1-DT*.010*speed
        c, s = cos(DT*self.spin), sin(DT*self.spin)
        self.vx, self.vz = drag*(c*self.vx-s*self.vz), drag*(s*self.vx+c*self.vz)
        self.spin *= exp(-DT*(3 if rolling else .63))
        if not rolling:
            self.vy -= DT*(9.81+.009*speed*self.vy)
        self.x += DT*self.vx
        self.y += DT*self.vy
        self.z += DT*self.vz
        self.age += DT
        if abs(self.z) < LENGTH-R:
            self.scored = False
        event = self.net(x, y, z)
        if self.y <= R:
            self.y = R
            if self.vy < -.85:
                self.vy *= -.4
                self.vx *= .83
                self.vz *= .83
            else:
                self.vy = 0.
        if abs(self.x) > EDGE_X:
            self.x = clamp(self.x, -EDGE_X, EDGE_X)
            self.vx *= -.54
        if abs(self.z) > EDGE_Z:
            self.z = clamp(self.z, -EDGE_Z, EDGE_Z)
            self.vz *= -.54
        return event


@dataclass
class Runner:
    id: int
    x: float
    z: float
    head: float = 0.
    yaw: float = 0.
    dx: float = 0.
    dz: float = 0.
    vx: float = 0.
    vz: float = 0.
    speed: float = 0.
    phase: float = 0.
    run: bool = False
    expires: float = 0.
    held: bool = False
    lean: float = 0.
    trap: float = 0.
    tap: float = 0.
    poke: float = 0.
    kick: float = 0.
    foot: str = "right"
    face: str = "straight"
    hit: bool = False
    cool: float = 0.
    stun: float = 0.
    surge: float = 0.
    queued: tuple | None = None
    strike: tuple | None = None

    def move(self, now):
        if now > self.expires:
            self.dx = self.dz = 0.
            self.held = False
        if self.poke:
            self.poke += DT/.345
            if self.poke >= 1:
                self.poke = 0.
                if not self.hit:
                    self.stun = now+.32
        if self.tap:
            self.tap += DT/.23
            if self.tap >= 1:
                self.tap = 0.
        if self.kick:
            self.kick += DT/.31
            if self.kick >= 1:
                self.kick = 0.
        pace = 5.85 if self.surge > now else 6.85 if self.run else 3.74
        tx, tz = self.dx*pace, self.dz*pace
        if self.stun > now or self.held:
            tx = tz = 0.
        elif self.strike:
            tx, tz = self.vx*.995, self.vz*.995
        elif self.poke:
            v = 2.7 if self.poke < .6 else 0.
            tx, tz = sin(self.head)*v, -cos(self.head)*v
        if not (self.poke or self.kick or self.strike):
            h = atan2(tx, -tz) if hypot(tx, tz) > .02 else self.yaw
            self.head += .19*atan2(sin(h-self.head), cos(h-self.head))
        side = self.dx*cos(self.yaw)+self.dz*sin(self.yaw) if self.held else 0.
        self.lean += .16*(side-self.lean)
        self.trap += .20*(float(self.held)-self.trap)
        accel = 52 if self.held else 29 if tx or tz else 25
        k = min(1, DT*accel/max(.001, hypot(tx-self.vx, tz-self.vz)))
        self.vx += k*(tx-self.vx)
        self.vz += k*(tz-self.vz)
        self.x += self.vx*DT
        self.z += self.vz*DT
        velocity = hypot(self.vx, self.vz)
        self.phase = (self.phase+DT*velocity*2*pi/(1.43+.15*velocity)) % (2*pi)
        self.speed += .19*(min(1, velocity/7)-self.speed)

    def snapshot(self, now):
        attrs = ("x", "z", "head", "speed", "vx", "vz", "phase", "kick", "tap", "poke", "lean", "trap")
        return dict({k: round(getattr(self, k), 4) for k in attrs},
                    id=self.id, y=0, foot=self.foot, face=self.face,
                    ready=not (self.queued or self.kick or self.poke or self.stun > now))


class Pitch:
    def __init__(self):
        self.members = {}
        self.ball = Ball()
        self.last = -1
        self.goals = 0
        self.event = {"seq": 0, "kind": "", "id": -1}
        self.now = self.carry = self.next_reset = 0.

    @property
    def owner(self):
        return next(iter(self.members), -1)

    def emit(self, kind, seat):
        self.event = {"seq": self.event["seq"]+1, "kind": kind, "id": seat}

    def join(self, seat):
        if type(seat) is not int or seat not in range(len(FORM)):
            raise ValueError
        if seat in self.members:
            return
        # Joining never relocates another player or changes a ball already in motion.
        spawns = [Runner(seat, -.105+x, 17-LENGTH+z) for x, z in FORM]
        other = [*self.members.values(), self.ball]
        q = next((p for p in spawns if all(distance(p, a) > .68 for a in other)), None)
        if q is None:
            q = Runner(seat, 0., 0.)
        self.members[seat] = q
        if len(self.members) == 1:
            self.last = seat

    def leave(self, p):
        if self.members.pop(p.id, None) is None:
            return
        if self.last == p.id:
            self.last = -1
        if not self.members:
            self.__init__()

    def reset(self):
        seats = list(self.members)
        self.members.clear()
        self.ball = Ball()
        for i in seats:
            self.join(i)
        self.emit("reset", self.owner)
        self.next_reset = self.now+1.

    def command(self, p, data, now):
        op = data.get("op")
        if op == "join":
            self.join(p.id)
            return
        if op == "leave":
            self.leave(p)
            return
        q = self.members.get(p.id)
        if q is None:
            return "请先进入足球场"
        if op == "reset":
            if self.now < self.next_reset:
                return "刚刚摆过球，请稍候"
            if q.id != self.owner and (hypot(self.ball.vx, self.ball.vy, self.ball.vz) > .05 or
                                        any(distance(a, self.ball) < 1.6 for a in self.members.values())):
                return "请等球停稳并远离球员，或让先上场的同学摆球"
            self.reset()
            return
        if op == "kick":
            kind, foot = data.get("kind"), data.get("foot")
            if kind not in ("pass", "shot") or foot not in ("left", "right"):
                raise ValueError
            x, z = number(data, "x", -150, 150), number(data, "z", -150, 150)
            power = number(data, "power", 0, 1, 0)
            height = number(data, "height", -5, 10, 1.15)
            bend = number(data, "bend", -.42, .42, 0)
            elevation = number(data, "angle", 0, 48, 16)
            mate = data.get("mate", -1)
            if type(mate) is not int or not -1 <= mate <= 6:
                raise ValueError
            if q.poke or q.kick or q.queued or self.now < q.stun:
                return "收脚后才能再踢"
            q.held = False
            q.queued = (self.now+.21, kind, foot, x, z, power, height, bend, mate, elevation)
            return
        if op not in ("input", "press", "release"):
            raise ValueError
        dx, dz = number(data, "dx", -1.001, 1.001, q.dx), number(data, "dz", -1.001, 1.001, q.dz)
        yaw = number(data, "yaw", -1e6, 1e6, q.yaw)
        run = data.get("run", q.run)
        if type(run) is not bool:
            raise ValueError
        norm = max(1., hypot(dx, dz))
        q.dx, q.dz, q.run = dx/norm, dz/norm, run
        q.yaw = atan2(sin(yaw), cos(yaw))
        q.expires = self.now+.55
        if op == "press" and not (q.held or q.poke or q.kick or q.stun > self.now):
            self.press(q)
        elif op == "release" and q.held:
            q.held = False
            m = hypot(q.dx, q.dz)
            if self.last == q.id and distance(q, self.ball) < 1.03 and m > .05:
                self.touch(q, 5.42*q.dx/m, 5.42*q.dz/m, "cut", .24)
                q.vx, q.vz = 3.8*q.dx/m, 3.8*q.dz/m
                q.surge = self.now+.24

    def touch(self, q, vx, vz, kind, delay):
        b = self.ball
        if q.id != self.last and self.last in self.members:
            old = self.members[self.last]
            old.held = False
            if kind == "poke" and distance(old, b) <= 1.22:
                old.stun = self.now+.39
                old.queued = old.strike = None
        self.last = q.id
        b.vx, b.vy, b.vz, b.kind = vx, 0., vz, kind
        b.age = b.spin = 0.
        q.cool = self.now+delay
        if kind in ("tap", "cut"):
            q.tap = .38
            q.foot = "left" if (b.x-q.x)*cos(q.head)+(b.z-q.z)*sin(q.head) < 0 else "right"

    def press(self, q):
        b = self.ball
        q.queued = None
        carrier = self.members.get(self.last)
        loose = not carrier or distance(carrier, b) > 1.14
        if (carrier is q or loose) and distance(q, b) <= 1.03 and b.y < .54:
            q.held = True
            self.touch(q, 0., 0., "trap", .07)
            return
        q.poke, q.hit = .001, False
        q.cool = self.now+.39
        q.head = angle(q, b) if distance(q, b) < 1.9 else q.yaw
        q.foot = "left" if (b.x-q.x)*cos(q.head)+(b.z-q.z)*sin(q.head) < 0 else "right"

    def shielded(self, q):
        carrier = self.members.get(self.last)
        b = self.ball
        if not carrier or carrier is q or distance(carrier, b) > 1.02:
            return False
        dx, dz, px, pz = q.x-b.x, q.z-b.z, carrier.x-b.x, carrier.z-b.z
        t = (px*dx+pz*dz)/max(.001, dx*dx+dz*dz)
        return .03 < t < .98 and hypot(px-t*dx, pz-t*dz) < .39

    def poke(self, q):
        if q.hit or q.poke > .62 or self.ball.y > .52:
            return
        if .24 <= q.poke:
            b = self.ball
            x, z = b.x-q.x, b.z-q.z
            fx, fz = sin(q.head), -cos(q.head)
            if -.05 <= x*fx+z*fz <= 1.16 and abs(x*fz-z*fx) < .39 and not self.shielded(q):
                self.touch(q, 2.8*fx, 2.8*fz, "poke", .195)
                q.hit = True
                self.emit("steal", q.id)
        if q.poke > .59 and not q.hit:
            self.emit("miss", q.id)

    def strike(self, q):
        b = self.ball
        if q.queued:
            until, kind, foot, x, z, power, height, bend, mate, elevation = q.queued
            if self.now > until:
                q.queued = None
                self.emit("miss", q.id)
                return
            if distance(q, b) > .98 or b.y > .54:
                return
            if self.last != q.id and self.last in self.members and distance(self.members[self.last], b) < 1.08:
                return
            q.queued = None
            d, a = max(.1, hypot(x-b.x, z-b.z)), atan2(x-b.x, b.z-z)
            q.foot, q.head, q.kick = foot, a, .12
            q.face = "straight" if abs(bend) < .01 else "inside" if (foot == "right") == (bend < 0) else "outside"
            if kind == "pass":
                target = any(p is not q and hypot(p.x-x, p.z-z) < .8 for p in self.members.values())
                speed = clamp(sqrt(5.3*d+(30 if target or mate in self.members else 0))+power*8, 1.8, 22)
                lift, spin = 0., bend*.15
            else:
                speed = clamp(15+d*.33+power*11, 16, 32)
                lift = clamp(atan2(height-R, d)+5.5*d/(speed*speed)+(elevation-16)*pi/180, .005, .52)
                spin = bend*.86
            lateral = (b.x-q.x)*cos(a)+(b.z-q.z)*sin(a)
            crossed = lateral*(1 if foot == "right" else -1) < -.43
            quality = (.91 if crossed else 1.)*(.94 if distance(q, b) > .86 else 1.)
            drive = .095 if hypot(b.vx, b.vz) >= .8 else 0.
            horizontal = speed*quality*cos(lift)
            q.strike = (self.now+DT*9, kind, horizontal*sin(a)+drive*b.vx, speed*quality*sin(lift),
                        -horizontal*cos(a)+drive*b.vz, spin, b.x, b.z)
        if not q.strike or self.now+1e-9 < q.strike[0]:
            return
        _, kind, vx, vy, vz, spin, x, z = q.strike
        q.strike = None
        slipped = (b.x-x)*cos(q.head)+(b.z-z)*sin(q.head)
        if distance(q, b) > 1.025 or abs(slipped) > .43 or b.y > .54 or self.shielded(q):
            q.stun = self.now+.17
            self.emit("miss", q.id)
            return
        self.touch(q, vx, vz, kind, .31)
        b.vy, b.spin = vy, spin
        self.emit("kick", q.id)

    def dribble(self, q):
        b = self.ball
        if q.cool > self.now or q.stun > self.now or q.poke or q.strike or q.queued or q.held:
            return
        if distance(q, b) > .91 or b.y > .46 or hypot(b.vx, b.vz) > 10.8:
            return
        carrier = self.members.get(self.last)
        if carrier is not q and carrier and distance(carrier, b) < 1.22:
            return
        m = hypot(q.dx, q.dz)
        if m < .03:
            if carrier is q and b.kind in ("cut", "tap") and hypot(b.vx, b.vz) > .16 and distance(q, b) < .86:
                self.touch(q, 0., 0., "trap", .07)
            return
        fx, fz = q.dx/m, q.dz/m
        x, z = b.x-q.x, b.z-q.z
        ahead, across = x*fx+z*fz, z*fx-x*fz
        if carrier is not q and ahead < -.46:
            return
        pace = (5.85 if self.now < q.surge else 6.85 if q.run else 3.74)*m
        if ahead > .72 and hypot(b.vx, b.vz) > hypot(q.vx, q.vz)+.25:
            return
        lateral = clamp(((.11 if across >= 0 else -.11)-across)*2.8, -2.8, 2.8)
        speed = clamp(pace+.52+(.64-ahead)*2.25, .5, pace+2.6)
        if q.run:
            speed = min(8.35, pace+1.06+(.72-ahead)*1.4)
        self.touch(q, speed*fx-fz*lateral, speed*fz+fx*lateral, "tap", .38 if q.run else .245)

    def intercept(self):
        b = self.ball
        if b.kind not in ("pass", "shot"):
            return
        for q in self.members.values():
            if q.id == self.last or q.stun > self.now or q.strike or q.poke:
                continue
            d = distance(q, b)
            if b.kind == "pass" and b.y < .67 and d < .67:
                damp = .42 if hypot(b.vx, b.vz) > 8 else .12
                self.touch(q, damp*b.vx, damp*b.vz, "receive", .11)
                self.emit("receive", q.id)
                return
            if b.kind == "shot" and b.y <= 1.78 and d < (.43 if b.y < .62 else .32):
                self.touch(q, -.16*b.vx, -.16*b.vz, "block", .17)
                self.emit("block", q.id)
                return

    def advance(self, players, now, dt):
        if not self.members:
            return
        self.carry += clamp(dt, 0., .25)
        count = int(self.carry / DT + 1e-9)
        self.carry -= count*DT
        for _ in range(count):
            self.now += DT
            for q in self.members.values():
                q.move(self.now)
            for p, q in combinations(self.members.values(), 2):
                d = distance(p, q)
                if d < .65:
                    dx, dz = ((p.x-q.x)/d, (p.z-q.z)/d) if d > .001 else (1., 0.)
                    u = (.65-d)*.5
                    p.x += u*dx
                    p.z += u*dz
                    q.x -= u*dx
                    q.z -= u*dz
            for q in self.members.values():
                q.x = clamp(q.x, -EDGE_X, EDGE_X)
                q.z = clamp(q.z, -EDGE_Z, EDGE_Z)
                if q.held and distance(q, self.ball) > 1.04:
                    q.held = False
                if q.poke:
                    self.poke(q)
                self.strike(q)
                self.dribble(q)
            event = self.ball.step()
            if event:
                if event == "goal":
                    self.goals += 1
                self.emit(event, self.last)
            self.intercept()

    def snapshot(self):
        b = self.ball
        ball = {k: round(getattr(b, k), 4) for k in ("x", "y", "z", "vx", "vy", "vz", "spin", "age")}
        ball.update(kind=b.kind, **{"from": self.last})
        return {"people": [p.snapshot(self.now) for p in self.members.values()],
                "ball": ball, "last": self.last, "event": self.event.copy(),
                "goals": self.goals, "owner": self.owner}
