"""Build a standalone trial without a photo album, private files or real player names."""
from pathlib import Path
import base64
import hashlib
from io import BytesIO
import json
import re
import sys
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import build

# Only pre-existing game textures with known hashes and game UV coordinates.
# Never load local comparison images. Mask off unused parts of the texture sheets.
materials = json.loads(Path(__file__).with_name("preview-materials.json").read_text("utf8"))


def texture(match):
    name = match[1]
    if name == "walk-light.png":  # procedural light bake
        return build.embed(match)
    if name not in materials:
        return "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="
    spec = materials[name]
    source = (ROOT / "assets" / name).read_bytes()
    if hashlib.sha256(source).hexdigest() != spec["sha256"]:
        raise ValueError("Unexpected texture " + name)
    im = Image.open(BytesIO(source)).convert("RGBA")
    w, h = im.size
    mask = Image.new("L", (w, h))
    draw = ImageDraw.Draw(mask)
    for u, v, x, y in spec["uv"]:
        draw.rectangle((int(u*w)-3, int(v*h)-3, int(x*w)+3, int(y*h)+3), fill=255)
    material = Image.new("RGBA", im.size, (118, 117, 105, 255))
    material.paste(im, mask=mask)
    stream = BytesIO()
    material.save(stream, "WEBP", quality=85)
    return "data:image/webp;base64," + base64.b64encode(stream.getvalue()).decode("ascii")


def main():
    html, _ = build.compile_game(texture, include_local=False)
    # Remove local album loading and replace the seven roster defaults.
    html, count = re.subn(r" const landRefs=.*?;\n.*?(?= pick.homeward=pick.laneway;)",
                          " const landRefs={};\n for(const k in gardenViews)pick[k]=pick.garden.slice();\n",
                          html, flags=re.S)
    if count != 1:
        raise ValueError("Check comparison UI")
    roster = re.search(r"const names=Array\.from\(\{length:7\}.*?:(\[.*?\])\[i\]\);", html)
    if not roster or len(roster[1].split(',')) != 7:
        raise ValueError("Check roster")
    aliases = json.dumps(["同学"+str(i) for i in range(1, 8)], ensure_ascii=False)
    html = html.replace(roster[1], aliases).replace("yx-actors-world-2018-v2", "yx-trial-v1")
    for real in re.findall("'([^']+)'", roster[1]):
        if real in html:
            raise ValueError("Name remains")
    if any(k in html for k in ("local-landscapes/", "local-campus/", "references.local",
                               "file:///", "data:image/jpeg", "个人文件")):
        raise ValueError("Unexpected private data")
    html = re.sub(r"<title>.*?</title>", "<title>永兴一中老校区 · 2018｜从下课到晚自习</title>", html, count=1)
    html = html.replace("</title>", """</title>
<meta name="robots" content="noindex,nofollow">
<meta name="description" content="从下午五点的下课铃，到晚自习亮起的灯。永兴一中老校区三维漫游试玩。">
<style>body #photos,body #compare,body #dRef,body #refpanel,body #dCard{display:none!important}
#trialBoot{position:fixed;inset:0;background:#f4efdf;color:#24483c;display:grid;place-content:center;z-index:9999;text-align:center;font:17px/2 sans-serif}
#trialBoot small{font-size:13px;color:#825232}</style>
<script>if(!location.hash)history.replaceState(null,'','#evening');</script>""", 1)
    html = html.replace('<span id="done"', '<div id="trialBoot">永兴一中老校区 · 2018<small>正在加载校园，请稍候…</small></div><span id="done"', 1)
    html = html.replace('</html>', '<script>document.getElementById("trialBoot")?.remove()</script></html>')
    target = ROOT / "dist" / "trial"
    target.mkdir(parents=True, exist_ok=True)
    (target / "index.html").write_bytes(html.encode("utf8"))
    (target / "THREE-LICENSE.txt").write_bytes((ROOT / "THREE-LICENSE.txt").read_bytes())
    (target / ".nojekyll").touch()
    print("Built", len(html.encode("utf8")), "bytes, SHA256", hashlib.sha256(html.encode("utf8")).hexdigest())


if __name__ == "__main__":
    main()
