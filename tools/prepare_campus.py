"""Local comparison files and aggregate material measurements. Do not export pixel regions."""
from pathlib import Path
from zipfile import ZipFile
from io import BytesIO
import base64
from urllib.parse import unquote
import json
import re
import sys
from PIL import Image, ImageOps
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "dist" / "local-campus"

# Use stills only, including still frames supplied in the Live Photo archive.
# Source numbers are local to the first album. Exclude posed group portraits.
VIEWS = {
    'west': [1, 3, 5, 6], 'underWest': [2, 4], 'stadium': [3, 6, 1],
    'trackDay': [7, 8, 9, 10, 11, 12, 13, 33], 'camphorCliff': [7, 11],
    'garden': [14, 15], 'dorm': [18, 19, 20, 21, 25], 'dormRear': [17, 25],
    'archway': [7, 9, 11, 22, 27, 33], 'quad': [23, 24, 27, 35],
    'courtWalk': [24, 23, 35, 19], 'gate1': [28, 29], 'arbor': [26],
    'vineGate': [26], 'basketDay': [13], 'classFront': [19, 35, 36, 37, 38],
    'library': [35, 36, 37, 38], 'island': [13],
}

# Survey boxes in normalised, EXIF-oriented photographs. Positive numbers = first
# archive. Negative numbers = scenery collection. Only summary statistics persist.
PATCHES = {
  'road': [(-11,.12,.77,.38,.96),(-11,.54,.66,.79,.93),(-23,.29,.91,.77,.99),
           (18,.31,.78,.64,.96),(-8,.27,.931,.66,.991)],
  'wall': [(20,.30,.18,.46,.31),(21,.31,.09,.54,.23),(19,.10,.84,.49,.99),
           (25,.45,.43,.59,.66),(35,.06,.61,.25,.71),(17,.01,.25,.23,.36),
           (16,.07,.782,.39,.968),(24,.04,.01,.24,.13)],
  'leaf': [(-1,.01,.02,.24,.14),(-2,.02,.03,.32,.31),(-4,.12,.13,.64,.24),
           (-6,.018,.62,.19,.78),(-8,.37,.34,.58,.54),(14,.34,.075,.46,.24),
           (15,.28,.38,.44,.5),(-3,.11,.41,.21,.57),(-7,.28,.52,.40,.62)],
  'stone': [(-1,.35,.46,.55,.75),(-2,.535,.38,.6,.61),(-12,.09,.43,.24,.65),
            (14,.555,.59,.655,.81),(15,.56,.64,.71,.79),(-6,.48,.72,.56,.787)],
  'track': [(7,.10,.65,.42,.77),(8,.84,.84,.98,.95),(12,.06,.87,.31,.96),
            (13,.34,.89,.69,.99),(-28,.08,.88,.38,.96)],
  'ground': [(2,.22,.86,.48,.963),(26,.38,.76,.59,.93),(-4,.42,.80,.54,.97),
             (-8,.061,.80,.18,.89),(-14,.70,.88,.88,.983),(4,.31,.80,.57,.95)],
}

def measure(image, rect):
    w,h=image.size
    x0,y0,x1,y1=rect
    rgb=np.asarray(image.crop((round(w*x0),round(h*y0),round(w*x1),round(h*y1))).resize((128,128)),float)
    colour=np.median(rgb,axis=(0,1))
    grey=rgb@np.array([.2126,.7152,.0722])
    scales=[]
    for _ in range(6):
        small=grey.reshape(len(grey)//2,2,len(grey)//2,2).mean(axis=(1,3))
        scales.append(float(np.std(grey-small.repeat(2,0).repeat(2,1))))
        grey=small
    return np.r_[colour,scales]

def prepare(album,scenery):
    OUT.mkdir(exist_ok=True,parents=True)
    # Reuse pre-existing local previews when present. Never render or execute index HTML.
    index=Path(album).with_name('照片索引.html')
    lookup={}
    if index.exists():
        for href,encoded in re.findall(r'<a href="([^"]+)"><img loading="lazy" src="data:image/jpeg;base64,([a-zA-Z0-9+/=]+)"',index.read_text('utf-8-sig')):
            lookup[Path(unquote(href)).stem]=encoded
    with ZipFile(album) as a, ZipFile(scenery) as b:
        first=[p for p in a.infolist() if p.filename.lower().endswith(('.jpg','.jpeg'))]
        second=[p for p in b.infolist() if p.filename.lower().endswith('.jpg')]
        if len(first)!=65 or len(second)!=29: raise ValueError('Check album order')
        measurements={k:[] for k in PATCHES}
        selected={i for batch in VIEWS.values() for i in batch}
        patches={r[0] for batch in PATCHES.values() for r in batch}
        names={}
        for i in sorted(selected|patches):
            z,info=(a,first[i-1]) if i>0 else (b,second[-i-1])
            if info.file_size>40_000_000: raise ValueError('Image too large')
            if i>0 and '01 老本部/' not in info.filename: raise ValueError('Wrong campus')
            data=z.read(info)
            with Image.open(BytesIO(data)) as photo:
                if photo.format not in ('JPEG','MPO'): raise ValueError(info.filename)
                if i in patches:
                    picture=ImageOps.exif_transpose(photo).convert('RGB')
                    for key,boxes in PATCHES.items():
                        for k,*rect in boxes:
                            if k==i:measurements[key].append(measure(picture,rect))
            if i in selected:
                key=f'campus-{i:02}'
                category,date=info.filename.split('/')[-3:-1]
                if not re.fullmatch(r'20\d\d-\d\d-\d\d',date):raise ValueError(date)
                preview=lookup.get(Path(info.filename).stem)
                (OUT/(key+'.jpg')).write_bytes(base64.b64decode(preview) if preview else data)
                names[i]=[key,category+' · '+date[:7]]
        refs={k:[names[i] for i in ids] for k,ids in VIEWS.items()}
        (OUT/'index.json').write_text(json.dumps(refs,ensure_ascii=False),'utf8')
        summary={key:np.median(values,axis=0).round(3).tolist() for key,values in measurements.items()}
        (ROOT/'assets'/'material-profile.json').write_text(json.dumps(summary,indent=2)+'\n','utf8')
        print(len(selected),'local views,',len(patches),'photographs measured',summary)

if __name__=='__main__':prepare(*sys.argv[1:])
