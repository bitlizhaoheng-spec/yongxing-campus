"""Prepare optional, local-only reference comparisons. Never extract archive paths."""
from pathlib import Path
from zipfile import ZipFile
from PIL import Image
import io
import sys
import json

OUT=Path(__file__).resolve().parents[1]/'dist'/'local-landscapes'
# Archive sections and ordinal positions, not possibly ambiguous basenames.
groups={
    'zePath': [(1,6),(1,1),(1,9)], 'yanRock': [(1,2)], 'bronze': [(1,3)],
    'vineGate': [(1,4)], 'arbor': [(1,4)], 'runRock': [(1,7)],
    'inscriptions': [(2,3),(2,4)], 'cliff': [(1,5),(2,1),(2,2)],
    'stone': [(1,10)],'island': [(1,8)],'gate1':[(3,1),(3,2),(3,3)],
    'west':[(4,1),(5,6),(4,2)], 'stadium':[(5,1),(5,3),(5,2),(5,5)],
    'laneway':[(1,11)], 'boards':[(1,11),(4,3)], 'basketDay':[(2,5)], 'archway':[(5,4)]
}
years={(1,10):'2020',(1,11):'2020',(2,2):'',(2,4):'',(2,5):'',(5,4):'2026',(3,1):'2020',
       (3,2):'2026',(3,3):'2021',(4,2):'2021',(4,3):'2020',(5,5):'2021',(5,6):'2021'}
def prepare(file):
    OUT.mkdir(parents=True,exist_ok=True)
    with ZipFile(file) as z:
        entries={}
        for info in z.infolist():
            p=info.filename.split('/')
            if len(p)!=3 or not p[-1].lower().endswith('.jpg'):continue
            key=int(p[1][:2]),int(p[2][:2])
            if key in entries or info.file_size>8_000_000:raise ValueError(key)
            entries[key]=info
        if len(entries)!=29:raise ValueError('Expected landscape collection of 29 images')
        names={}
        for g,k in sorted({key for keys in groups.values() for key in keys}):
            data=z.read(entries[g,k])
            with Image.open(io.BytesIO(data)) as image:
                if image.format!='JPEG':raise ValueError('Expected JPEG')
                image.verify()
            name=f'local-{g}-{k:02}'
            (OUT/(name+'.jpg')).write_bytes(data)
            year=years.get((g,k),'2019')
            names[g,k]=[name,(year+' 年资料' if year else '年代未标明')]
        refs={a:[names[key] for key in keys] for a,keys in groups.items()}
        (OUT/'index.json').write_text(json.dumps(refs,ensure_ascii=False),'utf8')
        print('local images',len(names),'views',len(refs))
if __name__=='__main__':
    prepare(sys.argv[1])
