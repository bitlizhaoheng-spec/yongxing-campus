"""Export one static copy of the displayed campus scene and its inhabitants."""
from pathlib import Path
import json, os, sys, struct, tempfile, gc

here = Path(__file__).resolve().parent
folder = here.parent / 'dist'
sys.path.insert(0, str(here))
import export_glb as ex

ex.SOURCE = folder / 'index.html'
ex.TARGET = folder / '校园与人物_同一世界.glb'


def adapt_capture():
    script = (ex.HERE / 'capture.js').read_text('utf-8')
    def replace(old, new):
        nonlocal script
        assert script.count(old) == 1, old
        script = script.replace(old, new)

    replace('  scene.updateMatrixWorld(true);', r'''
  scene.updateMatrixWorld(true);
  const tags=new WeakMap(), people=window.__play.groups, actors=[];
  const label=(obj,key)=>obj.traverse(o=>tags.set(o,key));
  if(!window.floorLink?.group||window.floorLink.group.parent!==scene)throw Error('教学楼未接入校园');
  if(window.__play.team.parent!==scene||people.map(g=>g.length).join()!= '7,11,11')
     throw Error('29 人未就绪');
  for(const [n,group] of people.entries())for(const p of group){
    const name=n===0?window.__play.pupils()[p.i].name:(n===1?'红蓝队 ':'白衣队 ')+p.model.root.name;
    const id=actors.length;
    actors.push({id,name,n,index:p.i,xyz:p.model.root.position.toArray()});
    for(const m of [p.model.root,p.contact,p.shade])label(m,'person'+id);
  }
  label(window.floorLink.group,'inside');
  const npc=window.campusNPC?.root;
  const walkers=[];
  if(npc){
    window.campusNPC.update=()=>{};
    for(const m of npc.children){
      if(!m.visible)continue;
      label(m,'npc'+walkers.length);walkers.push(m.name);
    }
  }
  const flatColor=a=>{
    if(!a)return null;
    const t=new THREE.BufferAttribute(new Float32Array(a.count*3),3);
    const unit=x=>Math.min(1,Math.max(0,x));
    for(let k=0;k<a.count;k++)t.setXYZ(k,unit(a.getX(k)),unit(a.getY(k)),unit(a.getZ(k)));
    return t
  };
  const unitVectors=a=>{
    if(!a)return null;
    const b=a.clone(),v=new THREE.Vector3();
    for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(a,i);
      if(v.lengthSq()<1e-10)v.set(0,1,0);else v.normalize();
      b.setXYZ(i,v.x,v.y,v.z)
    }return b
  };
  ''')
    replace('images.push({name:id, url,', '''const wrap=t=>({1000:10497,1001:33071,1002:33648})[t];
    images.push({name:id, url,wrapS:wrap(t.wrapS),wrapT:wrap(t.wrapT),''')
    replace('    child.traverse(m=>{', '''    if(child.name.includes('经典阵容静态展'))continue;
    child.traverseVisible(m=>{
      if(m.material?.visible===false)return;''')
    replace('!mat.isLineBasicMaterial)', '!mat.isLineBasicMaterial && !mat.isMeshPhongMaterial && !mat.isMeshLambertMaterial)')
    replace('throw Error("Unsupported mesh or material: "+m.name);',
            'throw Error("Unsupported mesh: "+m.name+" "+mat.type+" "+mat.side+" "+g.drawRange.count);')
    replace('m.isSkinnedMesh || mat.side===THREE.BackSide', 'mat.side===THREE.BackSide')
    replace('const g=m.geometry, a=g.attributes, mat=m.material;', '''const g=m.isSkinnedMesh?m.geometry.clone():m.geometry, a=g.attributes, mat=m.material;
    if(m.isSkinnedMesh){
      const p=new THREE.Vector3();m.skeleton.update();
      for(let i=0;i<a.position.count;i++){
        m.getVertexPosition(i,p);a.position.setXYZ(i,p.x,p.y,p.z)
      }
      g.computeVertexNormals();
    }
    if(!a.normal&&!m.isLineSegments&&a.position.count)g.computeVertexNormals();''')
    replace('rows.push({name, lines:', "rows.push({tag:tags.get(m)||'exterior',name, lines:")
    replace('normal:pack(a.normal)', 'normal:pack(unitVectors(a.normal))')
    replace('color:pack(a.color ? new THREE.BufferAttribute(a.color.array.map(x=>Math.min(1,Math.max(x,0))),3):null)',
            'color:pack(mat.vertexColors?flatColor(a.color):null)')
    replace('rough:mat.roughness, metal:mat.metalness,',
            'rough:mat.roughness??(mat.isMeshPhongMaterial?.31:.9),metal:mat.metalness??(mat.isMeshPhongMaterial?.33:0),')
    replace('return {rows, images, skipped, photos, revision:THREE.REVISION};',
            'return {actors,walkers,hasNPC:!!npc,rows,images,skipped,photos,revision:THREE.REVISION};')
    return script


def capture(source):
    with ex.sync_playwright() as pw:
        b = pw.chromium.launch(channel='chrome', headless=True, args=[
            '--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-background-networking'])
        p = b.new_page(offline=True,viewport={'width':380, 'height':240})
        errors = []
        p.on('pageerror',lambda e: errors.append(e.stack[:460]))
        p.set_content(source.replace('renderer.render(', 'void ('), wait_until='load', timeout=90000)
        assert not errors, errors[:3]
        p.wait_for_function("""()=>window.floorLink?.group&&window.__play?.groups?.length===3&&
            patchGroup.children.length>0&&scene.children.every(m=>{
              let ready=true;
              m.traverseVisible(o=>{if(o.material?.map&&!o.material.map.image?.width)ready=false});
              return ready
            })""",timeout=16000)
        p.evaluate('async()=>{window.__world=await ('+adapt_capture()+')()}')
        snap=p.evaluate("""()=>{const {rows,images,...details}=window.__world;
            return {...details,nRows:rows.length,nImages:images.length}}""")
        for key, size, batch in [('rows',snap['nRows'],16),('images',snap['nImages'],8)]:
            snap[key]=[]
            for start in range(0,size,batch):
                snap[key].extend(p.evaluate("""([key,start,batch])=>{
                    const data=window.__world[key],part=data.slice(start,start+batch);
                    data.fill(null,start,start+batch);return part
                }""",[key,start,batch]))
        b.close()
        assert not errors,errors
    return snap


def organize(data,snap,report):
    # Retain the exact checked buffers and regroup only the nodes.
    n=struct.unpack_from('<I',data,12)[0]
    doc=json.loads(data[20:20+n])
    for img,ref in zip(snap['images'],doc['textures']):
        sampler=dict(doc['samplers'][ref['sampler']],wrapS=img['wrapS'],wrapT=img['wrapT'])
        if sampler not in doc['samplers']:doc['samplers'].append(sampler)
        ref['sampler']=doc['samplers'].index(sampler)
    nodes=doc['nodes']
    def group(name,children,meta=None):
        assert children,name
        nodes.append(dict(name=name,children=children))
        if meta is not None:nodes[-1]['extras']=meta
        return len(nodes)-1
    bytag={}
    for i,row in enumerate(snap['rows']):
        if not row['patch']:bytag.setdefault(row['tag'],[]).append(i+1)
    exterior=group('两校室外',bytag.pop('exterior')+[0])
    inside=group('一中教学楼 · 二层教室、外廊与留言楼梯（楼层和位置估测）',bytag.pop('inside'))
    squads=[[],[],[]]
    for info in snap['actors']:
        tag='person'+str(info['id'])
        meshes=bytag.pop(tag)
        assert len(meshes)>3
        coord=((ex.np.asarray(info['xyz'])-ex.ORIGIN)/ex.SCALE).tolist()
        squads[info['n']].append(group(info['name'],meshes,{'positionMeters':coord}))
    assert list(map(len,squads))==[7,11,11]
    crews=[group(title,members) for title,members in zip(['七位同学','红蓝队','白衣队'],squads)]
    cast=group('校园人物 · 29 人',crews)
    roots=[exterior,inside,cast]
    walkers=[]
    if snap['hasNPC']:
        for i,name in enumerate(snap['walkers']):
            children=bytag.pop('npc'+str(i))
            assert len(children)>=2
            walkers.append(group('校园路人 '+str(i+1),children))
        roots.append(group('校园路人',walkers))
    assert not bytag,bytag.keys()
    doc['scenes'][0].update(name='永兴一中老本部与树德中学 · 同一世界',nodes=roots)
    raw=json.dumps(doc,ensure_ascii=False,separators=(',',':'),allow_nan=False).encode()
    raw+=b' '*(-len(raw)%4)
    binary=memoryview(data)[20+n:]
    final=b''.join((struct.pack('<4sIII4s',b'glTF',2,20+len(raw)+len(binary),len(raw),b'JSON'),raw,binary))
    parsed=json.loads(final[20:20+len(raw)])
    for img,ref in zip(snap['images'],parsed['textures']):
        assert all(img[k]==parsed['samplers'][ref['sampler']][k] for k in ['wrapS','wrapT'])
    assert memoryview(final)[20+len(raw):]==binary and len(final)==struct.unpack_from('<I',final,8)[0]
    assert all(parsed[key]==doc[key] for key in ['meshes','materials','bufferViews','nodes','images','accessors'])
    visited=set()
    def audit(idx):
        assert idx not in visited
        visited.add(idx)
        for k in parsed['nodes'][idx].get('children',[]):audit(k)
    for i in parsed['scenes'][0]['nodes']:audit(i)
    assert len(visited)==len(nodes)
    report.update(bytes=len(final),glbSHA256=ex.sha(final),nodes=len(nodes),
                  indoorMeshes=len(nodes[inside]['children']),rosters=list(map(len,squads)),
                  pupils=[v['name'] for v in snap['actors'][:7]],
                  pedestrians=len(walkers),pedestrianMeshes=sum(len(nodes[i]['children']) for i in walkers))
    return final


def main(dry=False):
    source=ex.SOURCE
    data=source.read_bytes()
    digest=ex.sha(data)
    html=data.decode('utf-8-sig')
    print('Capturing',source.name,digest[:12],flush=True)
    snap=capture(html)
    print('Found',len(snap['rows']),'meshes,',len(snap['images']),'images',flush=True)
    del data,html
    gc.collect()
    # The outdoor encoder only implements clamp and mirrored wrapping.
    # Use a placeholder for repeats until organize() sets both exact axes.
    for img in snap['images']:
        if not img['mirrored']:img['clamp']=True
    encoded=ex.encode(snap,digest)
    report=ex.verify(encoded,snap,digest)
    final=organize(encoded,snap,report)
    del encoded,snap
    print({k:v for k,v in report.items() if k not in ('images','emptyLayersSkipped')},flush=True)
    if dry:return
    with tempfile.TemporaryDirectory(dir=here) as tmp:
        file=Path(tmp)/ex.TARGET.name
        file.write_bytes(final)
        assert ex.sha(file.read_bytes())==report['glbSHA256']
        assert ex.sha(source.read_bytes())==digest,'HTML changed while exporting; regenerate'
        os.replace(file,ex.TARGET)
        (folder/'qa').mkdir(exist_ok=True)
        (folder/'qa'/'同一世界导出检查.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')


if __name__=='__main__':
    main('--dry-run' in sys.argv)
