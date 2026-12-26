"""Pack the campus source and its textures into one offline HTML file."""
from pathlib import Path
import base64
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "src"
TOKEN = re.compile(r"@@asset:([A-Za-z0-9_.-]+\.(?:jpg|png))@@")


def embed(match):
    path = ROOT / "assets" / match[1]
    mime = {".jpg": "jpeg", ".png": "png"}[path.suffix]
    content = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:image/{mime};base64,{content}"


def local_references():
    """Relative files only. No image data or user paths in the generated HTML."""
    refs = {}
    for folder in ("local-landscapes", "local-campus"):
        manifest = ROOT / "dist" / folder / "index.json"
        if manifest.is_file():
            for view, items in json.loads(manifest.read_text(encoding="utf-8")).items():
                for key, label in items:
                    if not re.fullmatch(r"(local-[1-5]-[0-9]{2}|campus-[0-9]{2})", key):
                        raise ValueError("Unexpected photo key")
                    if (manifest.parent / (key + ".jpg")).is_file():
                        refs.setdefault(view, []).append([key, label])
    return refs


def compile_game(encode=embed, *, include_local=True):
    files = (SOURCE / "order.txt").read_text(encoding="utf-8").splitlines()
    # Some fragments are adjacent parts of a single JS expression.
    body = "".join((SOURCE / name).read_text(encoding="utf-8")
                   for name in files if name.strip())
    html, images = TOKEN.subn(encode, body)
    trees = (ROOT / 'assets' / 'gate-trees.json').read_text(encoding='utf-8')
    walk = (ROOT / 'assets' / 'gate-walk.glb').read_bytes()
    html = html.replace("/*walk-trees*/[]", json.dumps(json.loads(trees)))
    html = html.replace("/*walk-model*/''", "'" + base64.b64encode(walk).decode('ascii') + "'")
    if "@@asset:" in html:
        raise ValueError("Unresolved asset reference in src")
    profile = json.loads((ROOT / "assets/material-profile.json").read_text(encoding="utf-8"))
    html = html.replace("/*material-profile*/{}", json.dumps(profile))
    manifest = json.dumps(local_references() if include_local else {}).replace("<", r"\u003c")
    html = html.replace("/*landscape-refs*/{}", manifest)
    return html, images


def main():
    html, images = compile_game()
    data = html.replace("\n", "\r\n").encode("utf-8")
    target = ROOT / "dist" / "index.html"
    target.parent.mkdir(exist_ok=True)
    target.write_bytes(data)
    (target.parent / "walk2018.html").write_text(
        '<!doctype html><meta charset="utf-8"><title>永兴一中 · 2018 校道</title>'
        '<meta http-equiv="refresh" content="0;url=index.html#walk2018">'
        '<a href="index.html#walk2018">进入老校道</a>', encoding="utf-8")
    (target.parent / "landscapes.html").write_text(
        '<!doctype html><meta charset="utf-8"><title>永兴一中 · 园林寻景</title>'
        '<meta http-equiv="refresh" content="0;url=index.html#landscapes">'
        '<a href="index.html#landscapes">进入园林寻景</a>', encoding="utf-8")
    (target.parent / "evening.html").write_text(
        '<!doctype html><meta charset="utf-8"><title>永兴一中 · 从下课到晚自习</title>'
        '<meta http-equiv="refresh" content="0;url=index.html#evening">'
        '<a href="index.html#evening">从下课到晚自习</a>', encoding="utf-8")
    (target.parent / "life.html").write_text(
        '<!doctype html><meta charset="utf-8"><title>永兴一中 · 课后片段</title>'
        '<meta http-equiv="refresh" content="0;url=index.html#life">'
        '<a href="index.html#life">课后片段</a>', encoding="utf-8")
    (target.parent / "schoolmates.html").write_text(
        '<!doctype html><meta charset="utf-8"><title>永兴一中 · 放学路上</title>'
        '<meta http-equiv="refresh" content="0;url=index.html#schoolmates">'
        '<a href="index.html#schoolmates">同学近景</a>', encoding="utf-8")
    (target.parent / "after-school.html").write_text(
        '<!doctype html><meta charset="utf-8"><title>永兴一中 · 放学路上</title>'
        '<meta http-equiv="refresh" content="0;url=index.html#afterSchool">'
        '<a href="index.html#afterSchool">放学路上</a>', encoding="utf-8")
    (target.parent / "journey.html").write_text(
        '<!doctype html><meta charset="utf-8"><title>永兴一中 · 从校门到教室</title>'
        '<meta http-equiv="refresh" content="0;url=index.html#journey">'
        '<a href="index.html#journey">从校门到教室</a>', encoding="utf-8")
    print(f"{target.name}  {len(data):,} bytes  {images} embedded images")
    print("SHA256", hashlib.sha256(data).hexdigest())


if __name__ == "__main__":
    main()
