"""Test the trial build with two Edge clients, loopback only, no rasterization."""
import asyncio
import gzip
import math
from pathlib import Path
import re
import secrets
import sys

from aiohttp import web
from playwright.async_api import async_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from room_server import create_app


@web.middleware
async def skip_render(request, handler):
    """Keep the served build, controls, animation and WebSocket code intact."""
    response = await handler(request)
    if response.content_type == "text/html" and not response.prepared:
        body = response.body
        if response.headers.pop("Content-Encoding", "") == "gzip":
            body = gzip.decompress(body)
        response.body = body.replace(b"renderer.render(", b"void (")
    return response


async def count(page, n):
    status = page.locator("#roomStatus")
    await expect(status).to_be_visible(timeout=12000)
    await expect(status).to_contain_text(re.compile(rf"{n}\s*/\s*7"), timeout=10000)


async def roster(page, owner, *friends):
    await count(page, 1 + len(friends))
    await page.wait_for_function("""([owner,...friends]) => {
        const game = window.__play;
        return game.status().selected === owner && game.groups[0].every((p,i) => {
            const kind = owner === i ? 'self' : friends.includes(i) ? 'friend' : 'empty';
            const show = kind !== 'empty';
            return document.querySelector('#pupilSelect'+i).dataset.present === kind &&
                [p.model.root,p.shade,p.contact].every(m => m.visible === show) &&
                (show || document.querySelector('#roomTag'+i).hidden);
        });
    }""", arg=[owner, *friends])


async def join(browser, url, errors):
    # browser.new_page creates a fresh context so storage and identity are separate.
    page = await browser.new_page(viewport={"width": 1200, "height": 800})
    page.set_default_timeout(10000)
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    await page.goto(url, wait_until="domcontentloaded", timeout=60000)
    await page.wait_for_function("() => window.__play?.active")
    return page


async def selected(page):
    seat = await page.evaluate("() => window.__play.status().selected")
    assert type(seat) is int and seat in range(7), seat
    return seat


async def state(page, seat):
    return await page.evaluate("""id => {
        const {x,y,z,h,air,speed} = window.__play.groups[0][id];
        return {id,x,y,z,h,air,speed};
    }""", seat)


async def matches(page, target):
    # Check the actual remote mesh transform as well as the player state.
    await page.wait_for_function("""t => {
        const p = window.__play.groups[0][t.id], root = p.model.root;
        return root.visible && window.__play.team.visible &&
            Math.hypot(p.x-t.x,p.y-t.y,p.z-t.z) < .10 &&
            Math.hypot(root.position.x-t.x,root.position.y-t.y,root.position.z-t.z) < .12 &&
            Math.cos(root.rotation.y-t.h) > .99 && p.air < .03 && p.speed < .05;
    }""", arg=target)


async def walk(actor, observer, key):
    seat, other = await selected(actor), await selected(observer)
    start, still = await state(actor, seat), await state(observer, other)
    await matches(observer, start)
    await actor.keyboard.down(key)
    try:
        await observer.wait_for_function("""t => {
            const p = window.__play.groups[0][t.id], root = p.model.root;
            return root.visible && p.speed > .08 &&
                Math.hypot(root.position.x-t.x,root.position.z-t.z) > 1;
        }""", arg=start)
    finally:
        await actor.keyboard.up(key)
    # The room controller brakes over several frames after the key is released.
    await actor.wait_for_function("() => window.__play.current().speed < .05")
    end = await state(actor, seat)
    distance = math.hypot(end["x"] - start["x"], end["z"] - start["z"])
    assert distance > .9, (start, end)
    await matches(actor, end)
    await matches(observer, end)
    assert await selected(observer) == other and await selected(actor) == seat
    await matches(observer, still)
    print(f"Seat {seat+1} moved {distance:.2f} units on both clients", flush=True)


async def jump(actor, observer):
    seat = await selected(actor)
    ground = await state(actor, seat)
    await actor.keyboard.press("Space")
    for page in (actor, observer):
        await page.wait_for_function("""t => {
            const p = window.__play.groups[0][t.id], root = p.model.root;
            return root.visible && p.air > .35 && root.position.y > t.y + .35;
        }""", arg=ground)
    await matches(actor, ground)
    await matches(observer, ground)
    print(f"Seat {seat+1} jumped and landed on both clients", flush=True)


async def exercise(browser, url):
    errors = []
    try:
        first = await join(browser, url, errors)
        await count(first, 1)
        second = await join(browser, url, errors)
        await count(first, 2)
        await count(second, 2)
        a, b = await selected(first), await selected(second)
        assert a != b and 3 not in (a, b), (a, b)
        await roster(first, a, b)
        await roster(second, b, a)
        print(f"Joined seats {a+1}, {b+1}", flush=True)
        await matches(first, await state(second, b))
        await walk(first, second, "w")
        await jump(first, second)
        await second.locator("#pupilSelect3").click()
        await second.wait_for_function("() => window.__play.status().selected === 3")
        await roster(first, a, 3)
        await roster(second, 3, a)
        await walk(second, first, "d")
        await second.locator("#roomQuit").click()
        await roster(first, a)
        await second.locator("#roomRetry").click()
        await roster(first, a, 3)
        await roster(second, 3, a)
        await second.context.close()
        await roster(first, a)
        assert not errors, errors
        print("Seat 4 switched, moved, quit, rejoined and disconnected. 1/7 remains.", flush=True)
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
                "--enable-unsafe-swiftshader", "--use-angle=swiftshader",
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
