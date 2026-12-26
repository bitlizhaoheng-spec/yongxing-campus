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
    """Optional, private photo previews for offline comparisons."""
    photos = {}
    for index in (21, 22, 33, 6):
        path = ROOT / "references.local" / f"v{index}.jpg"
        if path.is_file():
            data = base64.b64encode(path.read_bytes()).decode("ascii")
            photos[f"archive{index}"] = {"url": "data:image/jpeg;base64," + data}
    return photos


def main():
    files = (SOURCE / "order.txt").read_text(encoding="utf-8").splitlines()
    # Some fragments are adjacent parts of a single JS expression.
    body = "".join((SOURCE / name).read_text(encoding="utf-8")
                   for name in files if name.strip())
    html, images = TOKEN.subn(embed, body)
    if "@@asset:" in html:
        raise ValueError("Unresolved asset reference in src")
    photos = local_references()
    html = html.replace("/*local-photos*/{}", json.dumps(photos))
    images += len(photos)
    data = html.replace("\n", "\r\n").encode("utf-8")
    target = ROOT / "dist" / "index.html"
    target.parent.mkdir(exist_ok=True)
    target.write_bytes(data)
    print(f"{target.name}  {len(data):,} bytes  {images} embedded images")
    print("SHA256", hashlib.sha256(data).hexdigest())


if __name__ == "__main__":
    main()
