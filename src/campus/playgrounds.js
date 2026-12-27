// 跑道标记和球架均以旧操场、三片球场的原坐标为基准。
;(()=>{
 const prev=active,track=paintAxis(296,336,104),run=(u,v)=>move(296,336,u,v,104);
 const worn='#e4d6bc',metal='#71817e';
 layer('一中 · 田径标线');
 for(const s of [-1,1]){
   track(39*s,73.76*s,.19,12.48,worn);
   for(let lane=0;lane<6;lane++){
     const v=(68.56+lane*2.08)*s;
     for(let u of [-48,-20,9,29])track(s*u,v-.83*s,.11,.4,worn);
     const cv=document.createElement('canvas');cv.width=128;cv.height=192;
     const c=cv.getContext('2d');c.fillStyle='#f4e7ce';c.font='bold 165px Arial';c.textAlign='center';c.fillText(String(lane+1),64,154);
     const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
     const m=new T.Mesh(new T.PlaneGeometry(1.37,1.89).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:tex,transparent:true,alphaTest:.3,roughness:1}));
     const [x,z]=run(37.25*s,v);m.position.set(x,sportY,z);m.rotation.y=(-104+(s>0?-90:90))*rad;
     groundPaint(m,6);m.name='一中 · 跑道道次';m.receiveShadow=true;scene.add(m);
   }
 }
 layer('一中 · 篮架支撑与篮网');active.obstacleOnly=true;
 const pipe=new T.CylinderGeometry(1,1,1,5,1,true).toNonIndexed();
 function connect(a,b,r,c){
   const d=new T.Vector3(b[0]-a[0],b[2]-a[2],b[1]-a[1]);
   const g=pipe.clone().scale(r,d.length(),r);
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
   stamp(g,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,1,1,1,0,c);g.dispose();
 }
 for(let u of [-33,0,33])for(let s of [-1,1]){
   const [x,z]=move(399,507,u,27*s,14),p=axis(x,z,14);
   const point=(a,b,y)=>[...move(x,z,a,b,14),y];
   for(let side of [-1,1]){
     p(1.72*side,-2.15*s,.067,.052,1.91,'#486660',6.14);
     p(.568*side,-2.16*s,.056,.052,.87,'#985348',6.49);
     connect(point(side*.87,.48*s,1.65),point(0,-.03*s,4.45),.085,metal);
     connect(point(0,-.89*s,6.59),point(side*1.35,-1.86*s,7.48),.056,metal);
   }
   for(let h of [6.15,8])p(0,-2.15*s,3.47,.052,.061,'#486660',h);
   for(let h of [6.49,7.32])p(0,-2.16*s,1.19,.05,.058,'#985348',h);
   p(0,-.085*s,.54,.56,2.69,'#28675c',1.7);
   p(0,-.38*s,.44,.044,.16,'#e9e5d5',3.85);
   function knot(i,j){
     const t=(i+.5*(j%2))*Math.PI/6,r=[.49,.416,.35,.31,.32][j];
     return point(r*C(t),-s*2.56+r*S(t),6.51-.19*j);
   }
   for(let i=0;i<12;i++)for(let j=0;j<4;j++){
     for(let side of [0,j%2?1:-1])connect(knot(i,j),knot(i+side,j+1),.013,'#ddd9c6');
   }
 }
 pipe.dispose();
 layer('一中 · 路缘和排水井');
 const road=axis(296,336,14),at=(u,v)=>move(296,336,u,v,14);
 for(let j=-8;j<8;j++){
   const v=j*7.91;
   road(83.44,v,.84,7.84,.049,'#9b9c95',.626);
   if(j%3===0){
     road(83.44,v,.76,1.77,.045,'#424643',.685);
     for(let k=-5;k<=5;k++)road(83.44,v+.15*k,.78,.058,.035,'#818278',.74);
   }
 }
 for(let v of [-27,23,58]){
   disk(...at(88.92,v),.87,.045,'#424646',.634);
   disk(...at(88.92,v),.787,.039,'#666a66',.68);
   for(let k=-3;k<=3;k++)road(88.92+.17*k,v,.042,1.06,.021,'#4d504e',.719);
 }
 layer('一中 · 校道落叶细叶');
 const leaf=new T.OctahedronGeometry(1);
 for(let j=0;j<267;j++){
   const u=84+1.9*S(j*19.7)**6,v=-59+127*((j*.618)%1);
   stamp(leaf,...at(u,v),.717,.115,.051,.017,j*103,['#a58e51','#797440','#987755','#706c3e'][j%4]);
 }
 leaf.dispose();active=prev;
})();
