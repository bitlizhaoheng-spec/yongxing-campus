"""2018 gate walk. Run with Blender --background --factory-startup --python this_file.
World coordinates match campus/site.js. 1.75 campus units = 1 metre.
Only new geometry is exported. The game owns navigation and loads the GLB offline.
"""
from pathlib import Path
from math import pi, sin, cos, atan2, hypot, radians
from random import Random
from collections import defaultdict
import json
import bpy
from mathutils import Vector

root=Path(__file__).resolve().parents[1]
out=root/'dist'/'blender'
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
rng=Random(201809)
U=rng.uniform
M=1.75
def xyz(x,z,y):
    return Vector(((x-320)/M,(540-z)/M,y/M))
def frame(x,z,deg):
    c,s=cos(radians(deg)),sin(radians(deg))
    return lambda u,v,y: xyz(x+u*c-v*s,z+u*s+v*c,y)
south=frame(310,549,53)
court=frame(399,507,14)
pitch=frame(296,336,14)
data=defaultdict(lambda:([],[]))
def mesh(name,vertices,faces):
    v,f=data[name]
    base=len(v)
    v.extend(vertices)
    f.extend(tuple(base+i for i in face) for face in faces)
def box(name,p,x,z,y,w,d,h):
    mesh(name,[p(x+i*w/2,z+j*d/2,y+k*h/2) for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],
         [(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,4+(i+1)%4,i+4) for i in range(4)])
def tube(name,path,r,n=8):
    v,f=[],[]
    b=None
    for j,o in enumerate(path):
        d=(path[min(j+1,len(path)-1)]-path[max(0,j-1)]).normalized()
        if b is None: b=d.orthogonal().normalized()
        a=b.cross(d).normalized()
        b=d.cross(a).normalized()
        rr=(r if isinstance(r,(float,int)) else r[j])/M
        for i in range(n):
            t=i*2*pi/n
            bend=1+.044*sin(3*t)+.053*cos(5*t+o.z*.77) if name in ('Whitewash','Bark') else 1
            v.append(o+rr*bend*(cos(t)*a+sin(t)*b))
            if j:
                h=(j-1)*n+i; k=(j-1)*n+(i+1)%n
                f.append((h,k,k+n,h+n))
    f.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
    mesh(name,v,f)
def rod(name,p,a,b,r,n=8):
    tube(name,[p(*a),p(*b)],r,n)
def quad(name,x,y,z,u,v):
    o=xyz(x,y,z)
    mesh(name,[o-u-v,o+u-v,o+u+v,o-u+v],[(0,1,2,3)])
# Five notice cases. Stone coping, glazing channels, metal caps and raised plinths.
for j in range(-2,3):
    v=13*j
    for s in (-1,1):
        box('Granite',court,-54.35,v+s*5.02,2.92,1.04,.67,4.48)
        box('Basalt',court,-54.35,v+s*5.02,1.11,1.26,.87,.78)
        box('Steel',court,-54.91,v+s*4.77,3.25,.16,.16,3.12)
        box('Aluminium',court,-54.95,v+s*4.63,3.25,.078,.048,2.88)
    for h in (1.77,4.77):
        box('Steel',court,-54.67,v,h,.47,9.55,.142)
        box('Aluminium',court,-54.94,v,h+.046,.048,9.41,.042)
    for t in (-1.57,1.57):
        box('Aluminium',court,-54.88,v+t,3.29,.06,.052,2.93)
    box('Basalt',court,-54.23,v,5.32,2.53,11.88,.39)
    box('Granite',court,-54.23,v,5.56,2.79,12.18,.19)
    box('Steel',court,-55.58,v,5.405,.09,12.06,.087)
    for s in (-1,1):
        rod('Steel',court,(-54.82,v+s*4.42,5.1),(-55.16,v+s*4.42,4.92),.05)
    for t in (-3.49,0,3.49):
        box('Ivory',court,-55.02,v+t,5.057,.305,2.66,.07)
# North end of the basketball block. Recessed grilles, side curb, ceramic sill.
for j in range(3):
    y=.58+j*6.05
    for t in (-47.32,-42.22,-37.12):
        if j and t==-47.32: continue
        for b in range(-5,6):
            box('Grille',court,t+.252*b,-53.64,y+3.06,.042,.064,3.49)
        for h in (1.39,1.83,4.51,4.82):
            box('Grille',court,t,-53.65,y+h,2.66,.076,.062)
        box('Limestone',court,t,-53.63,y+1.27,2.97,.39,.154)
    if j:
        for t in (-47.34,-37.1):
            box('Brass',court,t,-53.69,y+3.18,.73,.056,.29)
for t in range(42):
    box('Granite',court,-56.1,-31+t*1.5,.884,.69,1.49,.43)
# The two red notice stands at the gate and brushed-stone wall cap.
for s in (-1,1):
    x=s*9
    for h in (1.31,5.86):
        box('Aluminium',south,x,11.064,h,2.95,.108,.086)
    for t in (-1,1):
        box('Steel',south,x+1.404*t,11.064,3.425,.086,.112,5.17)
        box('Steel',south,x+1.404*t,10.88,1.097,.148,1.28,.087)
        rod('Aluminium',south,(x+1.404*t,10.3,1.11),(x+1.404*t,11,2.96),.042)
for i in range(10):
    box('RedPlinth',south,-8.24+i*1.758,2.81,2.042,1.74,.21,2.59)
box('Basalt',south,-.33,2.75,3.397,17.9,.61,.147)
for j in range(25):
    box('Limestone',south,-18+j*1.5,10.02,1.04,1.485,.38,.268)
# Tree island: individual coping stones around the circular planter, tactile joints.
for i in range(66):
    a=i*2*pi/66
    p=frame(309+9.36*cos(a),507+9.36*sin(a),90+i*360/66)
    box('Granite' if i%4 else 'Limestone',p,0,0,1.064,.874,.62,.488)
for i in range(39):
    box('Limestone',pitch,84.78,107.5+i*1.55,.792,.61,1.535,.38)
# Bent, round-tube handrails along the running track, photographed in 2018.
for j in range(22):
    if j==12: continue
    theta=radians(1.5+3*j)
    c=81.19*cos(theta);s=60+81.19*sin(theta)
    def rail(u,v,h):return pitch(c-u*sin(theta)+v*cos(theta),s+u*cos(theta)+v*sin(theta),h)
    pts=[rail(-1.966,0,1.97),rail(-1.966,0,2.59)]
    pts.extend(rail(-1.7-.266*cos(i*pi/12),0,2.59+.266*sin(i*pi/12)) for i in range(1,7))
    pts.extend(rail(1.7+.266*sin(i*pi/12),0,2.59+.266*cos(i*pi/12)) for i in range(7))
    pts.append(rail(1.966,0,1.97))
    tube('Ivory',pts,.075)
    for k in range(12):
        u=-1.966+k*.35745
        rod('GreenEnamel',rail,(u,0,.84 if k in (0,11) else 1.07),(u,0,1.98),.068 if k in (0,11) else .044)
        if 0<k<11:rod('Ivory',rail,(u,0,1.97),(u,0,2.853),.045)
    box('GreenEnamel',rail,0,0,1.076,4,.104,.114)
    box('Granite',rail,0,0,.724,4.24,.55,.334)
# Forking trunks. The game scatters small leaf sprays at the annotated end points.
trees=json.loads((root/'assets'/'gate-trees.json').read_text(encoding='utf8'))
tips=[]
def tip(v,r):
    tips.append([round(320+v.x*M,3),round(v.z*M,3),round(540-v.y*M,3),round(r,3)])
for x,z,r in trees:
    cen=xyz(x,z,.62)
    def v(ang,length,h):return Vector((cos(ang)*length/M,sin(ang)*length/M,h/M))
    # An eccentric taper and root flare, with asymmetrical limbs rather than radial spokes.
    a=U(0,6.28); H=4.71+U(.84,1.26)*r
    W=.94 if x==309 else (.231+r*.026)*U(.85,1.13)
    lean=U(.075,.39)
    P=cen+v(a,lean,2.1)
    Q=cen+v(a,U(.15,.94),H*U(.385,.58))
    top=cen+v(a+U(-.77,.77),U(.43,1.74),H*U(.76,.91))
    base=cen+v(a,.049,.42)
    neck=P.lerp(Q,.51)+v(a+.93,.064,0)
    tube('Bark',[cen,base,P,neck,Q,top],[W*1.51,W*1.13,W,W*.88,W*.79,W*.14],14)
    for k in range(5):
        b=a+k*1.257+U(-.4,.4)
        tube('Bark',[base,cen+v(b,W*1.08,.12),cen+v(b,W*1.95,.011)],
             [W*.49,W*.24,W*.032],6)
    if x!=309 and r<11:
        tube('Whitewash',[cen,base,P,P.lerp(Q,.084)],
             [W*1.56,W*1.17,W*1.038,W*1.02],14)
    # A lopsided spreading side leader breaks up the row of Y-shaped forks.
    side=a+U(1.54,3.85)
    split=Q.lerp(top,U(.04,.33))
    elbow=split+v(side,r*.244,r*.23)
    leader=elbow+v(side+.36,r*.275,r*.28)
    tube('Bark',[split,elbow,leader],[W*.63,W*.42,W*.23],9)
    for j in range(8):
        b=side+(j-1)*1.06 if j<3 else a+j*2.3999+U(-.55,.55)
        B=elbow.lerp(leader,j*.47) if j<3 else Q.lerp(top,U(.01,.9))
        F=cen+v(b,r*U(.72,1.16),H+r*U(-.28,.32))
        D=B.lerp(F,U(.37,.69))+v(b+1.42,r*U(-.13,.13),r*U(-.11,.065))
        first=B.lerp(D,.45)+v(b+.5,-.13,.19)
        tube('Bark',[B,first,D,F],[W*U(.38,.56),W*.335,W*.235,.042],7)
        # Trailing sprays droop from older limbs, only above head height.
        if j in (0,2,5):
            last=F
            for m in range(3):
                theta=b+U(-.73,.73)
                end=last+v(theta,r*U(.09,.21),r*U(-.17,.02))
                if end.z*M<5.6:break
                tube('Bark',[last,end],[.049-m*.013,.031-m*.011],5)
                tip(end,r*U(.095,.16))
                last=end
        for k in range(4):
            h=b+U(-2.1,2.1)
            start=D.lerp(F,k*.245)
            end=F+v(h,r*U(.13,.41),r*U(-.24,.42))
            mid=start.lerp(end,.48)+v(h+.7,.24,.041)
            tube('Bark',[start,mid,end],[.071,.043,.012],5)
            tip(end,r*U(.221,.336));tip(mid,r*.225)
            if k%2==0:
                twig=end+v(h+2,r*.134,.42)
                tube('Bark',[mid,twig],[.032,.009],4)
                tip(twig,r*.221)
    for i in range(12):
        tip(top+v(i*2.39,U(.02,.64)*r,H*.21+r*U(.06,.59)),r*U(.225,.34))
palette={'Basalt':'#626563','Steel':'#424e4c','Grille':'#34403d','Granite':'#99978e',
'Limestone':'#d0c9b9','GreenEnamel':'#2a694c','Ivory':'#ecece4','Aluminium':'#b9bdb7',
'RedPlinth':'#985b50','Brass':'#bd9f5b','Bark':'#61503e','Whitewash':'#d7d3c4'}
def rgb(hex):
    return [((int(hex[i:i+2],16)/255+.055)/1.055)**2.4 for i in (1,3,5)]+[1]
for name,(verts,faces) in data.items():
    g=bpy.data.meshes.new(name)
    g.from_pydata(verts,[],faces);g.update()
    o=bpy.data.objects.new(name,g)
    scene.collection.objects.link(o)
    mat=bpy.data.materials.new(name);mat.use_nodes=True
    bs=mat.node_tree.nodes.get('Principled BSDF')
    mat.diffuse_color=rgb(palette[name])
    bs.inputs['Base Color'].default_value=mat.diffuse_color
    metal=name in ('Steel','Aluminium','Grille','Brass')
    bs.inputs['Metallic'].default_value=.43 if metal else 0
    bs.inputs['Roughness'].default_value=.39 if metal else .83
    o.data.materials.append(mat)
    if name in ['Granite','Basalt','Limestone','RedPlinth','Steel','Aluminium']:
        m=o.modifiers.new('Soft arris','BEVEL')
        m.width=.012 if not metal else .003
        m.segments=2;m.limit_method='ANGLE';m.harden_normals=True
    if name in ['Bark','Whitewash','GreenEnamel','Ivory']:
        for f in g.polygons:
            f.use_smooth=True
    if name=='Bark':
        o['treeOrigins']=json.dumps(trees,separators=(',',':'))
        o['leafTips']=json.dumps(tips,separators=(',',':'))
# Portable: GLB carries no bitmaps, filenames or local photo paths.
bpy.ops.export_scene.gltf(filepath=str(root/'assets'/'gate-walk.glb'),export_format='GLB',
    export_apply=True,export_extras=True,export_texcoords=False,export_yup=True,
    export_normals=True,export_animations=False,export_cameras=False,export_lights=False)
scene.world=bpy.data.worlds.new('Overcast')
scene.world.color=(.44,.52,.57)
bpy.ops.object.light_add(type='SUN',location=(0,-5,35))
sun=bpy.context.object;sun.data.energy=2.38;sun.rotation_euler=(.85,-.41,.1)
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=20
scene.cycles.use_denoising=True
scene.render.resolution_x=1440;scene.render.resolution_y=900
bpy.ops.object.camera_add(location=xyz(330,493,4))
cam=bpy.context.object;scene.camera=cam
cam.rotation_euler=(xyz(351,445,6)-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=28
for area in bpy.context.screen.areas if bpy.context.screen else []:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_distance=66
        area.spaces.active.shading.color_type='MATERIAL'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'gate-walk.blend'),compress=True)
print('DONE',len(trees),'trees',len(tips),'leaf anchors')
