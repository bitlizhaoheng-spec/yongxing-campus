"""Server-timed balance, stamina and impulses. The owner resolves terrain."""
from dataclasses import dataclass
from math import cos, exp, hypot, sin
from typing import NamedTuple


# Mass (kg), strength, running speed, jump height. Indexed by room seat.
STATS = [
    [62, 1, 1, 1], [72, 1.11, .94, .94], [54, .91, 1.08, 1.09],
    [67, 1.06, .98, 1.02], [58, .96, 1.05, 1.06],
    [76, 1.15, .91, .90], [60, .99, 1.03, 1.04],
]


class Strike(NamedTuple):
    duration: float
    contact: float
    cost: int
    reach: float
    facing: float
    balance: int
    impulse: float


STRIKES = {
    "punch": Strike(.42, .40, 10, 2.1, .52, 30, 4.2),
    "push": Strike(.56, .40, 14, 2.0, .44, 42, 9.4),
    "kick": Strike(.72, .48, 20, 2.7, .58, 55, 7.5),
}
KEYS = ("c", "g", "e", "run")
DOWN_TIME = 1.6


def smooth(u):
    u = max(0, min(1, u))
    return u*u*(3 - 2*u)


@dataclass
class Duel:
    s: float = 100
    b: float = 100
    crouch: bool = False
    guard: bool = False
    reach: bool = False
    run: bool = False
    expires: float = 0
    grab: int = -1
    held: int = -1
    safe: float = 0
    hit: float = 0
    fall: float = 0
    rise: float = 0
    act: str = ""
    started: float = 0
    ready: float = 0
    struck: bool = False
    phase: float = 0
    side: int = -1
    vx: float = 0
    vz: float = 0
    pull_x: float = 0
    pull_z: float = 0
    recharge: float = 0
    steady: float = 0
    jump_ready: float = 0
    previous: list | None = None
    charge_ready: float = 0

    @property
    def free(self):
        return not self.rise and self.held < 0 and self.grab < 0 and not self.act

    @property
    def guarding(self):
        return self.guard and self.free and self.s >= 2

    def spend(self, amount, now):
        self.s = max(0, self.s - amount)
        self.recharge = now + .48

    def snapshot(self):
        return {
            "s": round(self.s), "b": round(self.b), "c": int(self.crouch and not self.rise),
            "g": int(self.guarding), "grab": self.grab, "held": self.held,
            "hit": round(self.hit, 2), "fall": round(self.fall, 3),
            "act": self.act, "phase": round(self.phase, 3), "side": self.side,
            "vx": round(self.vx + self.pull_x, 2), "vz": round(self.vz + self.pull_z, 2),
        }


def release(players, p, *, leaving=False):
    """Unlink both ends before either seat can be reused."""
    d = p.duel
    for seat in (d.grab, d.held):
        if seat in players:
            other = players[seat].duel
            if leaving and other.grab == p.id:
                # A new occupant must not inherit an E press on the old one.
                other.reach = False
            other.held = other.grab = -1
            other.pull_x = other.pull_z = 0
    d.held = d.grab = -1
    d.pull_x = d.pull_z = 0


def relative(p, q):
    x, y, z, heading, _, _, air = p.state
    a, b, c, _, _, _, lift = q.state
    dx, dz = a - x, c - z
    dist = hypot(dx, dz)
    nx, nz = (dx / dist, dz / dist) if dist else (sin(heading), cos(heading))
    return dist, nx, nz, abs(y + air - b - lift), nx*sin(heading) + nz*cos(heading)


def targets(players, p, reach, facing, height=1.08):
    options = []
    for q in players.values():
        if q is p or not q.state or q.duel.rise:
            continue
        dist, nx, nz, dy, dot = relative(p, q)
        if dist <= reach and dot >= facing and dy <= height:
            options.append((dist, q.id, nx, nz))
    for _, seat, nx, nz in sorted(options):
        yield players[seat], nx, nz


def control(players, p, msg, now):
    flags = [msg.get(k, False) for k in KEYS]
    act = msg.get("act", "")
    if any(type(v) is not bool for v in flags) or act not in (*STRIKES, "jump", "break", ""):
        raise ValueError
    d = p.duel
    d.crouch, d.guard, d.reach, d.run = flags
    d.expires = now + 2.6
    if d.grab >= 0 and not d.reach:
        release(players, p)
    if not act or not p.state:
        return
    if act == "break" and d.held >= 0:
        holder = players[d.held]
        _, nx, nz, _, _ = relative(holder, p)
        release(players, p)
        d.spend(12, now)
        d.safe = now + 1.2
        holder.duel.ready = now + .38
        holder.duel.vx, holder.duel.vz = -3*nx, -3*nz
        d.vx, d.vz = 3*nx, 3*nz
    elif act == "jump":
        if d.free and now >= d.jump_ready and d.s >= 14:
            d.spend(14, now)
            d.jump_ready = now + .6
    elif act in STRIKES and d.free and now >= d.ready:
        strike = STRIKES[act]
        if d.s >= strike.cost:
            d.spend(strike.cost, now)
            d.act, d.started, d.ready = act, now, now + strike.duration
            d.phase, d.struck, d.side = 0, False, -d.side


def unbalance(players, q, amount, now):
    d = q.duel
    d.b = max(0, d.b - amount)
    d.steady = now + 1
    if not d.b:
        release(players, q)
        d.rise = now + DOWN_TIME
        d.act, d.phase = "", 0


def impact(players, p, q, nx, nz, balance, impulse, now):
    d = q.duel
    scale = STATS[p.id][1] * 62 / STATS[q.id][0]
    if d.crouch and q.state[6] < .1:
        scale *= .77
    if d.guarding and nx*sin(q.state[3]) + nz*cos(q.state[3]) < -.27:
        scale *= .28
        d.spend(11, now)
    if q.state[6] > .35:
        scale *= 1.25
    d.vx += nx * impulse * scale
    d.vz += nz * impulse * scale
    cap = max(1, hypot(d.vx, d.vz)/14)
    d.vx /= cap
    d.vz /= cap
    d.hit = 1
    unbalance(players, q, balance * scale, now)


def animate(players, p, now):
    d = p.duel
    if not d.act:
        return
    strike = STRIKES["kick" if d.act == "miss" else d.act]
    d.phase = min(1, (now - d.started) / strike.duration)
    if not d.struck and d.phase >= strike.contact:
        d.struck = True
        target = next(targets(players, p, strike.reach, strike.facing), None)
        if target:
            q, nx, nz = target
            impact(players, p, q, nx, nz, strike.balance, strike.impulse, now)
        elif d.act == "kick":
            d.act = "miss"
            d.ready += .22
            unbalance(players, p, 21, now)
    if d.phase >= 1:
        d.act, d.phase = "", 0


def grapple(players, p, now):
    d = p.duel
    if d.reach and d.free and d.s >= 12 and now >= d.ready:
        for q, _, _ in targets(players, p, 1.95, .38, .82):
            if q.duel.free and now >= q.duel.safe:
                d.grab, q.duel.held = q.id, p.id
                d.spend(5, now)
                break
    if d.grab >= 0:
        q = players[d.grab]
        dist, nx, nz, dy, _ = relative(p, q)
        if not d.reach or dist > 3.1 or dy > 1.15 or d.s < 1:
            release(players, p)
            return
        # Equal and opposite spring impulse, lighter player travels farther.
        pull = max(-2, min(5, (dist - 1.16)*4.5)) * STATS[p.id][1] * 62
        d.pull_x, d.pull_z = nx*pull/STATS[p.id][0], nz*pull/STATS[p.id][0]
        q.duel.pull_x, q.duel.pull_z = -nx*pull/STATS[q.id][0], -nz*pull/STATS[q.id][0]


def charge(players, p, now, dt):
    d = p.duel
    if (not d.run or not d.free or d.guard or d.crouch or d.s < 10 or
            now < max(d.charge_ready, d.ready) or p.state[4] < .70 or p.state[6] > .25):
        return
    # Require actual forward travel and crossing the contact radius. Standing
    # nose-to-nose with sprint held must not keep triggering collisions.
    dx, dz = p.state[0] - d.previous[0], p.state[2] - d.previous[2]
    travel = hypot(dx, dz)
    if travel < 2*dt or travel > 1.55:
        return
    for q, nx, nz in targets(players, p, 1.43, .58, .85):
        other = q.duel
        if now < other.charge_ready or dx*nx + dz*nz < .65*travel:
            continue
        if hypot(d.previous[0]-other.previous[0], d.previous[2]-other.previous[2]) <= 1.43:
            continue
        power = min(1, p.state[4]) * STATS[p.id][0]/62
        impact(players, p, q, nx, nz, 54*power, 9*power, now)
        d.spend(10, now)
        d.vx, d.vz = -3*nx, -3*nz
        d.charge_ready = other.charge_ready = now + 1.1
        break


def advance(players, now, dt):
    """One room tick, independent of the number of incoming control updates."""
    active = [p for p in players.values() if p.state]
    for p in active:
        d = p.duel
        if d.previous is None:
            d.previous, d.charge_ready = p.state, now + .75
        if now > d.expires:
            d.crouch = d.guard = d.reach = d.run = False
        d.hit = max(0, d.hit - dt*3.3)
        d.vx *= exp(-5.5*dt)
        d.vz *= exp(-5.5*dt)
        if d.rise:
            left = d.rise - now
            d.fall = smooth((DOWN_TIME-left)/.30)*smooth(left/.55)
            if left <= 0:
                d.rise, d.b, d.safe = 0, 77, now + .55
        elif now >= d.steady:
            d.b = min(100, d.b + dt*22)
        cost = 0
        if d.grab >= 0:
            cost = 14
        elif d.guarding:
            cost = 5
        elif d.run and d.free and not d.crouch and p.state[4] > .46:
            cost = 11
        if cost:
            d.spend(cost*dt, now)
        elif now >= d.recharge:
            d.s = min(100, d.s + dt*16)
    for p in active:
        animate(players, p, now)
    for p in active:
        grapple(players, p, now)
        charge(players, p, now, dt)
    for p in active:
        p.duel.previous = p.state
