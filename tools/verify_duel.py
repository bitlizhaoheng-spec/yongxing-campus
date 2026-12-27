"""Exercise duel controls in two isolated Edge pages over a loopback-only room."""
import asyncio
from contextlib import asynccontextmanager
import math
import secrets
import sys

from aiohttp import web
from playwright.async_api import TimeoutError as PlaywrightTimeout, async_playwright, expect

from verify_room import ROOT, count, create_app, join, matches, roster, selected, skip_render, state, walk


async def both(players, condition, arg=None):
    """Check the actor and the observer independently, including short-lived hits."""
    (actor, a), (observer, b) = players
    check = """([a,b,arg]) => {
        const game = window.__play, group = game.groups[0];
        const p = group[a], q = group[b], d = p.duel, other = q.duel;
        return d && other && (""" + condition + """);
    }"""
    async def wait(page, seat):
        try:
            await page.wait_for_function(check, arg=[a, b, arg])
        except PlaywrightTimeout as exc:
            data = await page.evaluate("""ids => ids.map(id => {
                const {x,z,h,duel} = window.__play.groups[0][id];
                return {id,x,z,h,duel};
            })""", [a, b])
            raise AssertionError(f"Seat {seat+1} did not see {condition} ({arg}): {data}") from exc
    await asyncio.gather(wait(actor, a), wait(observer, b))


async def face(players):
    # Only stage the players. Neither server state nor incoming snapshots are edited.
    await both(players, """p.speed < .05 && q.speed < .05 &&
        [d,other].every(u => !u.act && !u.hit && !u.fall &&
        u.grab === -1 && u.held === -1 && Math.hypot(u.vx,u.vz) < .03) &&
        d.s > 35 && other.b > 60""")
    # Never swap the players through each other when the attacker changes.
    players = sorted(players, key=lambda item: item[1])
    for (page, _), z, h in zip(players, (448, 449.55), (0, math.pi)):
        await page.evaluate("""([z,h]) => {
            const game = window.__play, p = game.current(), x = 348;
            if (game.inTransit()) throw Error('Unexpected walk route');
            Object.assign(p, {x,z,h,look:h,y:game.ground.floor(x,z),air:0,vy:0,speed:0});
            game.pose(p);
        }""", [z, h])
        if z == 448:
            # After a ground click the avatar can still be close to the observer.
            # Let the first move reach both clients before placing the second.
            await both(players, "Math.hypot(p.x-348,p.z-448) < .05")
    await both(players, """Math.hypot(p.x-348,p.z-448) < .05 &&
        Math.hypot(q.x-348,q.z-449.55) < .05 && Math.cos(p.h) > .99 && Math.cos(q.h) < -.99""")
    # Selecting an occupied seat turns the camera to face that student.
    for (page, _), (_, friend) in zip(players, reversed(players)):
        await page.evaluate("id => window.__play.action('select',id)", friend)
    await both(players, "Math.cos(game.status().yaw-game.current().h) > .99")


@asynccontextmanager
async def hold(page, key, touch=None):
    if not touch:
        await page.keyboard.down(key)
        try:
            yield
        finally:
            await page.keyboard.up(key)
        return
    # Tap alone cannot test press-and-hold. Dispatch real browser touch input
    # at the button centre, so covered controls and early releases fail.
    button = page.locator("#duel" + touch)
    await expect(button).to_be_in_viewport()
    box = await button.bounding_box()
    point = {"x": box["x"] + box["width"]/2, "y": box["y"] + box["height"]/2}
    session = await page.context.new_cdp_session(page)
    try:
        await session.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [point]})
        yield
    finally:
        await session.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        await session.detach()


async def stance(players, mobile):
    page, seat = players[0]
    # Check the character's jacket height and elbows in addition to network flags.
    jacket = "p.model.root.getObjectByName('运动外套').position.y"
    async with hold(page, "Control", "Crouch" if mobile else None):
        await both(players, f"d.c === 1 && {jacket} < 1.1")
    await both(players, f"d.c === 0 && {jacket} > 1.25")
    async with hold(page, "f", "Guard" if mobile else None):
        await both(players, """d.g === 1 && [-1,1].every(side =>
            p.model.root.getObjectByName('小臂'+side).rotation.x < -1.5)""")
    await both(players, "d.g === 0")
    print(f"Seat {seat+1}: crouch pose, guard and releases synced", flush=True)


async def grab(players, mobile=False, escape=False):
    (page, seat), (target, _) = players
    await face(players)
    released = "d.grab === -1 && other.held === -1"
    async with hold(page, "e", "Grab" if mobile else None):
        await both(players, "d.grab === b && other.held === a")
        if escape:
            # The holder is still pressing E when Space must break the hold.
            await target.keyboard.press("Space")
            await both(players, released + " && q.air === 0 && other.vz > 0 && d.vz < 0")
    await both(players, released)
    print(f"Seat {seat+1}: grab and {'Space escape' if escape else 'release'} synced", flush=True)


async def sprint(players):
    (page, seat), _ = players
    await face(players)
    await both(players, "d.s === 100")
    async with hold(page, "Shift"), hold(page, "s"):
        await both(players, "d.s < 100 && p.speed > .46 && p.z < 447.5")
    await both(players, "d.s === 100 && p.speed < .05")
    print(f"Seat {seat+1}: sprint and stamina recovery synced", flush=True)


async def block(players):
    (page, _), (target, victim) = players
    await face(players)
    await both(players, "other.b === 100")
    async with hold(target, "f", "Guard"):
        await both(players, "other.g === 1")
        await page.locator("#view").click()
        await both(players, "other.hit > 0 && other.g === 1 && other.b < 100 && other.b > 85")
        loss = await target.evaluate("() => 100-window.__play.current().duel.b")
    await both(players, "other.g === 0")
    print(f"Seat {victim+1}: frontal guard limited punch loss to {loss}", flush=True)


async def hit(players, move, mobile=False):
    (page, seat), (target, victim) = players
    await face(players)
    before = await page.evaluate("""([a,b]) => {
        const group = window.__play.groups[0];
        return [group[a].duel.s,group[b].duel.b];
    }""", [seat, victim])
    if mobile:
        await page.locator("#duel" + move.title()).tap()
    elif move == "push":
        await page.keyboard.press("q")
    else:
        await page.locator("#view").click(button="left" if move == "punch" else "right")
    threshold = before[1] - (15 if move == "punch" else 0)
    await asyncio.gather(
        both(players, "d.act === arg[0] && d.phase > 0 && d.s < arg[1]", [move, before[0]]),
        both(players, "other.hit > 0 && other.b < arg && other.vz*(b-a) > 0", threshold))
    await both(players, """!game.inTransit() && (a < b ?
        q.z > 449.65 && q.model.root.position.z > 449.65 :
        q.z < 447.9 && q.model.root.position.z < 447.9)""")
    await both(players, "!d.act && !other.hit && Math.hypot(other.vx,other.vz) < .03")
    end = await state(target, victim)
    await matches(page, end)
    distance = end["z"] - 449.55 if seat < victim else 448 - end["z"]
    print(f"Seat {seat+1}: {move}, stamina, balance and knockback ({distance:.2f}) synced",
          flush=True)


async def route(players, mobile):
    (page, seat), _ = players
    await face(players)
    canvas = page.locator("#view")
    if mobile:
        await canvas.tap()
    else:
        await canvas.click(modifiers=["Alt"])
    await page.wait_for_function("() => window.__play.inTransit()")
    await both(players, "p.speed > .1 && (a < b ? p.z > 448.5 : p.z < 449.05) && !d.act")
    await page.locator("#pRoute").click()
    await page.wait_for_function("() => !window.__play.inTransit()")
    print(f"Seat {seat+1}: ground navigation preserved", flush=True)


async def exercise(browser, url):
    errors = []
    try:
        desktop = await join(browser, url, errors)
        desktop.set_default_timeout(25000)
        await count(desktop, 1)
        phone = await browser.new_page(viewport={"width": 390, "height": 844},
                                       has_touch=True, is_mobile=True)
        phone.set_default_timeout(25000)
        phone.on("pageerror", lambda exc: errors.append(str(exc)))
        await phone.goto(url, wait_until="domcontentloaded", timeout=60000)
        await phone.wait_for_function("() => window.__play?.active")
        await count(phone, 2)
        a, b = await selected(desktop), await selected(phone)
        assert a != b
        await asyncio.gather(roster(desktop, a, b), roster(phone, b, a))
        players = [(desktop, a), (phone, b)]
        await face(players)
        await walk(desktop, phone, "d")
        await sprint(players)
        await stance(players, False)
        await stance(players[::-1], True)
        await grab(players)
        await grab(players[::-1], mobile=True)
        await grab(players, escape=True)
        await block(players)
        for move in ("punch", "kick", "push"):
            await hit(players, move)
            await hit(players[::-1], move, mobile=True)
        await route(players, False)
        await route(players[::-1], True)
        await asyncio.gather(roster(desktop, a, b), roster(phone, b, a))
        assert not errors, errors
        print("PASS: 2/7, desktop and mobile duel controls", flush=True)
    finally:
        if errors:
            print("Browser errors:", errors, file=sys.stderr)


async def main():
    key = secrets.token_urlsafe(24)
    app = create_app(key, ROOT / "dist" / "trial" / "index.html")
    app.middlewares.append(skip_render)
    runner = web.AppRunner(app, access_log=None)
    await runner.setup()
    try:
        await web.TCPSite(runner, "127.0.0.1", 0).start()
        url = f"http://127.0.0.1:{runner.addresses[0][1]}/r/{key}/#freewalk"
        async with async_playwright() as pw:
            browser = await pw.chromium.launch(channel="msedge", headless=True, args=[
                "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--mute-audio",
                "--disable-background-networking", "--no-proxy-server",
                "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
            ])
            try:
                await exercise(browser, url)
            finally:
                await browser.close()
    finally:
        await runner.cleanup()


if __name__ == "__main__":
    asyncio.run(main())
