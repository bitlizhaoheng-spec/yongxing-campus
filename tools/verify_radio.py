"""Run after python build.py. Test the offline station in a fresh, muted Chrome profile."""
import io
import math
from pathlib import Path
import struct
import wave

from playwright.sync_api import expect, sync_playwright

HTML = Path(__file__).resolve().parents[1] / "dist" / "index.html"


def test_file(name, frequency, seconds):
    """Distinct durations let us confirm that the media element switches tracks."""
    data = io.BytesIO()
    rate = 8000
    with wave.open(data, "wb") as wav:
        wav.setparams((1, 2, rate, 0, "NONE", "not compressed"))
        tone = (int(300 * math.sin(math.tau * frequency * i / rate)) for i in range(rate))
        wav.writeframes(struct.pack(f"<{rate}h", *tone) * seconds)
    return {"name": name + ".wav", "mimeType": "audio/wav", "buffer": data.getvalue()}


def check_station(page):
    page.set_default_timeout(30_000)
    page.goto(HTML.as_uri() + "#radio", timeout=60_000)
    panel = page.locator("#radioPanel")
    opener = page.locator("#radioOpen")
    audio = page.locator("#radioAudio")
    play = page.locator("#radioPlay")

    def media(condition):
        page.wait_for_function("() => { const a = document.querySelector('#radioAudio'); "
                               "return a && !a.error && (" + condition + "); }")

    expect(opener).to_be_visible(timeout=15_000)
    opener.click()
    expect(panel).to_be_visible()
    with page.expect_file_chooser() as picker:
        page.locator("#radioAdd").click()
    picker.value.set_files([
        test_file("一号测试", 400, 40), test_file("二号测试", 600, 70)
    ])
    for name in ("一号测试", "二号测试"):
        expect(page.locator("#radioTracks")).to_contain_text(name)
    if audio.evaluate("a => a.paused"):
        play.click()
    media("a.duration === 40 && !a.paused && a.currentTime > 0")
    play.click()
    media("a.paused")
    page.locator("#radioSeek").fill("500")
    media("Math.abs(a.currentTime - 20) < 0.5")
    page.locator("#radioGain").fill("37")
    expect(page.locator("#radioVolume")).to_have_text("37%")
    page.locator("#radioBell").click()
    media("a.duration === 4 && !a.paused")
    audio.evaluate("a => a.currentTime = 3.95")
    media("a.duration === 40 && a.paused && Math.abs(a.currentTime - 20) < 0.5")
    play.click()
    media("!a.paused && a.currentTime > 20")
    page.locator("#radioNext").click()
    media("a.duration === 70 && !a.paused")
    page.locator("#radioPrev").click()
    media("a.duration === 40 && !a.paused")
    page.locator("#radioClose").click()
    expect(panel).to_be_hidden()
    media("!a.paused && a.currentTime > 0")
    page.keyboard.press("b")
    expect(panel).to_be_visible()
    page.keyboard.press("Escape")
    expect(panel).to_be_hidden()
    expect(opener).to_be_visible()

    # A different student is still out on the field. Broadcast continues there
    # but the desk controls should no longer respond to the shortcut.
    page.keyboard.press("2")
    page.wait_for_function("() => window.__play.status().selected === 1")
    expect(opener).to_be_hidden()
    page.keyboard.press("b")
    expect(panel).to_be_hidden()
    media("!a.paused")
    expect(page.locator("#radioListen")).to_be_visible()


def main():
    if not HTML.exists():
        raise SystemExit("先运行 python build.py 生成 dist/index.html")
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True, args=[
            "--mute-audio", "--disable-background-networking",
            "--enable-unsafe-swiftshader", "--use-angle=swiftshader",
        ])
        try:
            page = browser.new_page(offline=True, viewport={"width": 1130, "height": 718})
            page.on("pageerror", lambda err: errors.append(str(err)))
            check_station(page)
        finally:
            browser.close()
            if errors:
                raise RuntimeError(errors)
    print("PASS  离线选歌、播放、暂停、进度、音量、切歌、面板与异地操作限制")


if __name__ == "__main__":
    main()
