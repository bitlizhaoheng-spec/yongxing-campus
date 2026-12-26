"""Offline export of the live Three.js meshes in the sibling campus HTML."""
import base64
import hashlib
import io
import json
import os
from pathlib import Path
import struct
import sys
import tempfile

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent / "dist" / "index.html"
TARGET = HERE.parent / "dist" / "outdoor.glb"
os.environ["OPENBLAS_NUM_THREADS"]=os.environ["OMP_NUM_THREADS"]=os.environ["MKL_NUM_THREADS"]="1"
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

TYPES = {"Float32Array":"<f4", "Uint32Array":"<u4", "Uint16Array":"<u2", "Uint8Array":"u1"}
GL = {5126:"<f4", 5125:"<u4", 5123:"<u2", 5121:"u1"}
SHAPES = {1:"SCALAR", 2:"VEC2", 3:"VEC3", 4:"VEC4"}
ORIGIN = np.array([458., 0., 469.])
SCALE = 1.75
DEF = "KHR_materials_unlit"


def check(ok, message):
    if not ok:
        raise ValueError(message)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def capture(html):
    # Freeze the exact input bytes even if another process regenerates the HTML.
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", headless=True,
            args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
        page = browser.new_page(offline=True, viewport={"width":360,"height":240})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        src=html.decode("utf-8-sig")
        src=src[:src.rindex(";(()=>{",0,src.index("// 原创校服角色"))] + "</script></body></html>"
        src=src.replace("renderer.render(", "void (")
        page.set_content(src, wait_until="load")
        check(not errors, str(errors)[:400])
        page.wait_for_function("""() => typeof patchGroup !== 'undefined' &&
          patchGroup.children.length && scene.children.every(root => {
            let ready=true;
            root.traverse(m=>{if(m.material?.map && !m.material.map.image?.width) ready=false});
            return ready;
          })""", timeout=15000)
        snapshot = page.evaluate((HERE / "capture.js").read_text("utf8"))
        check(not errors, str(errors)[:400])
        browser.close()
    return snapshot


def unpack(spec):
    typ, size, raw = spec
    return np.frombuffer(base64.b64decode(raw), dtype=TYPES[typ]).reshape(-1, size)


def geometry(row):
    matrix = np.array(row["matrix"]).reshape(4,4).T
    linear = matrix[:3,:3]
    check(np.linalg.det(linear)>0, "Mirrored or singular mesh: "+row["name"])
    xyz = unpack(row["pos"]) @ linear.T + matrix[:3,3]
    attrs = {"POSITION":((xyz-ORIGIN)/SCALE).astype("<f4")}
    if not row["lines"]:
        normals = unpack(row["normal"]) @ np.linalg.inv(linear)
        normals /= np.linalg.norm(normals,axis=1,keepdims=True)
        attrs["NORMAL"]=normals.astype("<f4")
    if row["color"]:
        attrs["COLOR_0"] = unpack(row["color"])   # Values already in linear space.
    if row["uv"]:
        uv = unpack(row["uv"]).copy()
        if row["flip"]:
            uv[:,1] = 1.0 - uv[:,1]  # Original top-down image bytes, glTF V origin.
        attrs["TEXCOORD_0"] = uv
    if row["index"]:
        attrs["indices"] = unpack(row["index"])
    return attrs


def original_image(img):
    prefix, data = img["url"].split(",", 1)
    return prefix[5:].split(";")[0], base64.b64decode(data, validate=True)


def material(row):
    pbr = {"baseColorFactor":row["rgba"], "metallicFactor":row.get("metal",0),
           "roughnessFactor":row.get("rough",1)}
    mat = {"pbrMetallicRoughness":pbr, "doubleSided":row["double"]}
    if row["tex"] is not None:
        pbr["baseColorTexture"] = {"index":row["tex"]}
    if row["basic"]:
        mat["extensions"] = {DEF:{}}
    if row["blend"]:
        mat["alphaMode"] = "BLEND"
    elif row["cutoff"]>0:
        mat.update(alphaMode="MASK", alphaCutoff=row["cutoff"])
    return mat


def encode(snapshot, source_hash):
    doc = {"asset":{"version":"2.0", "generator":"Yongxing campus offline exporter",
                    "extras":{"htmlSHA256":source_hash, "threeRevision":snapshot["revision"],
                              "meters":"(world - [458,0,469]) / 1.75"}},
           "scene":0, "scenes":[{"name":"永兴一中老本部 · 树德中学","nodes":[]}],
           "extensionsUsed":[DEF],
           "nodes":[{"name":"实景贴图", "children":[]}], "meshes":[], "materials":[],
           "images":[], "samplers":[], "textures":[], "accessors":[], "bufferViews":[]}
    binary = bytearray()

    def view(raw, target=None):
        entry = {"buffer":0, "byteOffset":len(binary), "byteLength":len(raw)}
        if target:
            entry["target"] = target
        binary.extend(raw)
        binary.extend(b"\0"*(-len(binary)%4))
        doc["bufferViews"].append(entry)
        return len(doc["bufferViews"])-1

    def accessor(key, array):
        check(len(array)>0 and np.isfinite(array).all(), "Invalid array: "+key)
        component = next(c for c,d in GL.items() if array.dtype==np.dtype(d))
        a = {"bufferView":view(array.tobytes(),34963 if key=="indices" else 34962),
             "type":SHAPES[array.shape[1]], "componentType":component, "count":len(array)}
        if key=="POSITION":
            a.update(min=array.min(axis=0).tolist(), max=array.max(axis=0).tolist())
        doc["accessors"].append(a)
        return len(doc["accessors"])-1

    def intern(key, obj):
        if obj not in doc[key]:
            doc[key].append(obj)
        return doc[key].index(obj)

    for i,img in enumerate(snapshot["images"]):
        mime,raw = original_image(img)
        check(img["clamp"] or img["mirrored"], "Unsupported wrapping: "+img["name"])
        sampler = intern("samplers", {"magFilter":9729 if img["linear"] else 9728,
                          "minFilter":img["min"], "wrapS":33648 if img["mirrored"] else 33071, "wrapT":33648 if img["mirrored"] else 33071})
        doc["images"].append({"name":img["name"], "bufferView":view(raw), "mimeType":mime})
        doc["textures"].append({"source":i, "sampler":sampler})

    for row in snapshot["rows"]:
        attrs = {k:accessor(k,a) for k,a in geometry(row).items()}
        primitive = {"material":intern("materials",material(row)), "attributes":attrs}
        if row["lines"]: primitive["mode"]=1
        if "indices" in attrs:
            primitive["indices"] = attrs.pop("indices")
        node = {"name":row["name"],"mesh":len(doc["meshes"])}
        if row["patch"]:
            node["extras"] = {"src":row["src"]}
            parent = doc["nodes"][0]["children"]
        else:
            parent = doc["scenes"][0]["nodes"]
        parent.append(len(doc["nodes"]))
        doc["nodes"].append(node)
        doc["meshes"].append({"name":row["name"], "primitives":[primitive]})
    doc["scenes"][0]["nodes"].append(0)
    doc["buffers"] = [{"byteLength":len(binary)}]
    raw = json.dumps(doc, ensure_ascii=False, separators=(",",":"), allow_nan=False).encode("utf8")
    raw += b" "*(-len(raw)%4)
    return (struct.pack("<4sIII4s",b"glTF",2,28+len(raw)+len(binary),len(raw),b"JSON")
            + raw + struct.pack("<I4s",len(binary),b"BIN\0") + binary)



def verify(data, snap, source_hash):
    magic, version, size, n, kind = struct.unpack_from("<4sIII4s",data)
    check((magic,version,size,kind)==(b"glTF",2,len(data),b"JSON") and n%4==0,"GLB header")
    doc = json.loads(data[20:20+n])
    check(doc["asset"]["extras"]["htmlSHA256"]==source_hash,"HTML fingerprint")
    length,kind = struct.unpack_from("<I4s",data,20+n)
    binary = memoryview(data)[28+n:]
    check(kind==b"BIN\0" and length==len(binary) and length%4==0 and
          doc["buffers"]==[{"byteLength":length}], "GLB binary length or URI")
    for v in doc["bufferViews"]:
        check(v["buffer"]==0 and v["byteOffset"]%4==0 and 0<v["byteLength"]<=length-v["byteOffset"],
              "Buffer alignment or range")

    def read_view(i):
        v = doc["bufferViews"][i]
        return binary[v["byteOffset"]:v["byteOffset"]+v["byteLength"]]

    def read_array(i):
        a = doc["accessors"][i]
        raw = read_view(a["bufferView"])
        width = next(k for k,v in SHAPES.items() if v==a["type"])
        arr = np.frombuffer(raw, dtype=GL[a["componentType"]]).reshape(a["count"],width)
        check(np.isfinite(arr).all(), "Nonfinite values")
        return arr

    check(len(doc["images"])==len(doc["textures"])==len(snap["images"]), "Texture count")
    images = []
    for i,img in enumerate(doc["images"]):
        source = snap["images"][i]
        mime, original = original_image(source)
        raw = read_view(img["bufferView"])
        check("uri" not in img and img["mimeType"]==mime and raw==original,"Embedded image mismatch")
        check(doc["textures"][i]["source"]==i,"Texture reference")
        with Image.open(io.BytesIO(raw)) as im:
            im.load()
            check(im.size==(source["w"],source["h"]) and Image.MIME[im.format]==mime, "Image decode")
            images.append(dict(name=img["name"], size=list(im.size), mime=mime, sha256=sha(raw)))

    roots = doc["scenes"][doc["scene"]]["nodes"]
    patches = doc["nodes"][0]["children"]
    check(0 in roots and len(patches)==snap["photos"] and
          sorted(roots+patches)==list(range(len(doc["nodes"]))), "Node hierarchy")
    check(len(doc["meshes"])==len(snap["rows"])==len(doc["nodes"])-1, "Lost meshes")
    segments = vertices = triangles = colors = uvs = photos = 0
    lo, hi = np.full(3,np.inf), np.full(3,-np.inf)
    used = set()
    max_error = 0.
    for i,row in enumerate(snap["rows"]):
        node = doc["nodes"][i+1]
        check(node["mesh"]==i and node["name"]==row["name"] and
              ((i+1 in patches)==row["patch"]), "Node identity")
        prim = doc["meshes"][i]["primitives"][0]
        check(doc["materials"][prim["material"]]==material(row), "Changed material")
        attrs = prim["attributes"]
        arrays = {k:read_array(j) for k,j in attrs.items()}
        p = arrays["POSITION"]
        check(all(len(a)==len(p) for a in arrays.values()), "Attribute count")
        bounds = doc["accessors"][attrs["POSITION"]]
        low, high = p.min(axis=0), p.max(axis=0)
        check(low.tolist()==bounds["min"] and high.tolist()==bounds["max"], "Bounds")
        lo,hi = np.minimum(lo,low),np.maximum(hi,high)
        # Independent world-space check against the homogeneous Three.js matrix.
        mat = np.array(row["matrix"]).reshape(4,4,order="F")
        src = np.column_stack((unpack(row["pos"]),np.ones(len(p))))
        expected = ((mat @ src.T).T[:,:3]-ORIGIN)/SCALE
        error = np.max(np.abs(p-expected))
        max_error = max(error,max_error)
        check(error<0.00005,"Coordinate conversion")
        if not row["lines"]:
            norms = arrays["NORMAL"]
            check(np.max(np.abs(np.linalg.norm(norms,axis=1)-1))<1.e-5, "Non-unit normals")
            back = norms @ mat[:3,:3]
            back /= np.linalg.norm(back,axis=1,keepdims=True)
            check(np.allclose(back,unpack(row["normal"]),atol=1.e-5), "Normal transform")
        if row["color"]:
            c = arrays["COLOR_0"]
            check(np.array_equal(c,unpack(row["color"])) and c.min()>=0 and c.max()<=1,"Color data")
            colors += len(c)
        if row["tex"] is not None:
            used.add(row["tex"])
            uv, ref = arrays["TEXCOORD_0"], unpack(row["uv"])
            v = uv[:,1].astype(float)
            check(np.array_equal(uv[:,0],ref[:,0]) and
                  np.allclose(1-v if row["flip"] else v,ref[:,1],rtol=0,atol=1.e-7), "UV data")
            uvs += len(uv)
            photos += int(row["patch"] and snap["images"][row["tex"]]["photo"])
        count = len(p)
        if row["index"]:
            idx = read_array(prim["indices"])
            check(idx.max()<count and np.array_equal(idx,unpack(row["index"])), "Indices")
            count = len(idx)
        if row["lines"]:
            check(count%2==0 and prim.get("mode")==1,"Line count")
            segments+=count//2
            vertices+=len(p)
            continue
        check(count%3==0,"Triangle count")
        vertices += len(p)
        triangles += count//3
    check(used==set(range(len(images))) and colors>0 and uvs>0,"Unused images or missing data")
    return dict(status="PASS", html=SOURCE.name, htmlSHA256=source_hash, glb=TARGET.name,
        glbSHA256=sha(data), bytes=len(data), threeRevision=snap["revision"],
        meshes=len(snap["rows"]), emptyLayersSkipped=snap["skipped"],
        lineSegments=segments, vertices=vertices, triangles=triangles, coloredVertices=colors, uvVertices=uvs,
        patchGroupMeshes=len(patches), photoMeshes=photos, texturedMeshes=sum(
            r["tex"] is not None for r in snap["rows"]),
        embeddedImages=len(images), originalPhotos=sum(img["photo"] for img in snap["images"]),
        externalFiles=0, boundsMeters=[lo.tolist(),hi.tolist()], maxPositionErrorMeters=max_error,
        images=images)


