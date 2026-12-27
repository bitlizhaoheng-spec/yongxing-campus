// Original outdoor layers from 76bce635. Run tools/import_campus.py to refresh.
function createCampus(T,scene,renderer){
const rad=Math.PI/180,C=Math.cos,S=Math.sin,parts={},cache={},cube=new T.BoxGeometry(1,1,1).toNonIndexed(),ball=new T.IcosahedronGeometry(1,1),cyl=new T.CylinderGeometry(1,1,1,24).toNonIndexed();
let active,seed=581;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function layer(name){active=parts[name]??={name,p:[],n:[],c:[]}}
function paint(col){return cache[col]??=new T.Color(col)}
function stamp(g,x,z,y,w,d,h,a,col){let k=paint(col),p=g.attributes.position.array,n=g.attributes.normal.array,cs=C(a*rad),sn=S(a*rad),o=active;
 for(let i=0;i<p.length;i+=3){let u=p[i]*w,v=p[i+2]*d; o.p.push(x+u*cs-v*sn,y+p[i+1]*h,z+u*sn+v*cs);o.n.push(n[i]*cs-n[i+2]*sn,n[i+1],n[i]*sn+n[i+2]*cs);o.c.push(k.r,k.g,k.b)}}
function box(x,z,w,d,h,col,a=0,y=0){stamp(cube,x,z,y+h/2,w,d,h,a,col)}
function disk(x,z,r,h,col,y=0){stamp(cyl,x,z,y+h/2,r,r,h,0,col)}
function move(x,z,u,v,a){return [x+u*C(a*rad)-v*S(a*rad),z+v*C(a*rad)+u*S(a*rad)]}
function axis(x,z,a){return (u,v,w,d,h,col,y=0)=>box(...move(x,z,u,v,a),w,d,h,col,a,y)}
function shape(points,h,col,y=0){let sh=new T.Shape(points.map(q=>new T.Vector2(q[0],-q[1])));let geo=new T.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2);stamp(geo,0,0,y,1,1,1,0,col)}
// One physical slab per playing surface. Colour, photos and markings share its Y.
const sportY=.72,gymY=1.54,roadStripes=[];
const flatRect=new T.PlaneGeometry().rotateX(-Math.PI/2).toNonIndexed();
const flatCircle=new T.CircleGeometry(1,128).rotateX(-Math.PI/2).toNonIndexed();
function groundPaint(mesh,order){
 mesh.userData.groundPaint=true;
 mesh.castShadow=false;
 mesh.renderOrder=order;
 Object.assign(mesh.material,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,depthWrite:false});
}
function decal(g,x,z,w,d,col,a,y,order=6){
 const prev=active;
 layer('地面涂绘 '+order);
 active.paintOrder=order;
 stamp(g,x,z,y,w,d,1,a,col);
 active=prev;
}
function paintAxis(x,z,a,y=sportY){
 return (u,v,w,d,col,order)=>decal(flatRect,...move(x,z,u,v,a),w,d,col,a,y,order);
}
function stadium(x,z,L,W,a,base,inner,colour){
 const D=(L-W)/2,points=[];
 for(const s of [-1,1])for(let i=0;i<=96;i++){
   const t=Math.PI*(i/96-.5);
   points.push(move(x,z,s*(D+W/2*C(t)),s*W/2*S(t),a));
 }
 active.floorOnly=true;
 shape(points,sportY-.24,base,.24);
 paintAxis(x,z,a)(0,0,D*2,inner,colour,1);
 for(const s of [-1,1])decal(flatCircle,...move(x,z,s*D,0,a),inner/2,inner/2,colour,0,sportY,1);
}
function line(x,z,X,Z,w,col,h=.1,y=.24){box((x+X)/2,(z+Z)/2,Math.hypot(X-x,Z-z),w,h,col,Math.atan2(Z-z,X-x)/rad,y)}
let B=[];
function building(x,z,w,d,f,a,kind=0){
 const p=axis(x,z,a),h=f*6.05,wide=w>=55, gym=kind===2&&w>55,roof=kind==2?'#88adc6':kind===3?'#999287':'#878582',
 wall=[x<530?'#eeeef0':'#f5ebd9','#e3b998','#e9ecdf','#e5d9c7'][kind],trim=[x<530?'#d7d9d5':'#c47859','#b66543','#447497','#9b7d61'][kind],
 glass=['#4b6574','#597685','#446888','#4b6a79'][kind];
 layer((x>530?'树德':'一中')+' · 建筑 '+String(B.length+1).padStart(2,'0'));
 p(0,0,w+2.6,d+2.6,.5,'#b1ada0',.26);p(0,0,w,d,h,wall,.5);p(0,0,w+.8,d+.8,1.25,'#988e80',.55);
 if(gym){
  for(let v of [-1,1]){
   p(0,v*d/2,w-3,.6,6,glass,8);p(v*w/2,0,.6,d-3,6,glass,8);
   for(let u=-w/2+3;u<w/2;u+=5)p(u,v*d/2,1.15,1.45,h,wall,.55)
   for(let u=-d/2+3;u<d/2;u+=5)p(v*w/2,u,1.45,1.15,h,wall,.55)
  }
  p(0,0,w+2,d+2,1.7,'#e0e7e6',h+.5);
  for(let i=-17;i<=17;i++){let sy=(1-i*i/320)*3.6;p(i*((w+2)/35),0,(w+2)/35+.02,d+1.6,sy+.35,(i%5===0?'#bdcedb':x<300?'#557faf':'#94bcd4'),h+2)}
 }else{
  let bays=Math.max(3,Math.round((w-2)/7.4)),gap=(w-2)/bays;
  for(let dir of [-1,1]){
   const side=dir*d/2,bal=(dir===-1&&wide)||(dir===1&&x===467);
   for(let i=0;i<f;i++){
    const y=i*6.05;
    p(0,side,w-2.4,.51,3.5,glass,y+2.35);
    p(0,side,w-2.1,.6,.24,'#bed2d6',y+4.92);
    p(0,side,w-1.45,.66,.32,trim,y+1.95);
    p(0,side+dir*.2,w+1,bal?5.4:1.55,.46,'#f9f5e7',y+1.77);
    if(bal){p(0,side+dir*2.77,w,.32,1.23,'#dccdbc',y+1.69);p(0,side+dir*2.77,w+.5,.5,.25,trim,y+2.9)}
    if(d>12){for(let j of [-1,1])p(dir*w/2,j*d*.23,.5,Math.min(4.4,d*.18),3.4,glass,y+2.32)}
   }
   for(let j=0;j<=bays;j++){
    let u=(j-bays/2)*gap;
    p(u,side+dir*.18,j%3?.94:1.58,1.2,h-.45,j%3?wall:(x===467||x===441||x===613?wall:trim),.9);
    if(bal&&j%2===0)p(u,side+dir*2.77,.79,.7,h,'#eee6d8',.65);
    if(j<bays)p(u+gap/2,side,.2,.64,h-.7,'#dce5df',1.18)
   }
  }
  p(0,0,w+1.4,d+1.8,.7,trim,h+.47);p(0,0,w+2,d+2.1,.72,'#f8f1e6',h+1.17);
  p(0,0,w-.65,d-.65,.29,roof,h+1.89);
  if(kind===2){for(let v=-w/2+1;v<w/2;v+=3)p(v,0,.26,d-.5,.24,'#cddce6',h+2.18)}
  else{
   for(let dir of [-1,1]){p(0,dir*d/2,w+.65,.55,.82,'#e8dfd0',h+1.9);p(dir*w/2,0,.55,d,.82,'#e8dfd0',h+1.9)}
   if(wide){
    let count=w>105?2:1;
    for(let i=0;i<count;i++){let xx=count===1?-w*.26:w*(i===0?-.31:.31);
     p(xx,d*.16,9,9,3.6,wall,h+2.17);p(xx,d*.16,10,9.8,.55,'#d3caba',h+5.75);
     p(xx,d/2+.58,9.2,1.5,h+.1,wall,.78);
     p(xx,d/2+1.47,5.3,.5,h-2.6,glass,1.91);
     for(let j=0;j<f;j++)p(xx,d/2+1.55,5.6,.8,.66,wall,1.85+j*6.05);
     p(xx,d/2+2.7,11,5.2,.68,trim,6.08);
     for(let j=0;j<3;j++)p(xx,d/2+4.45-j*.42,11-j*.5,4-j*.62,.37,'#e2ded4',.6+j*.36)
    }
    for(let j=1;j<Math.floor(w/13);j++)p(-w/2+j*13,-d*.22,.22,d*.45,.08,'#b1aaa0',h+2.2)
   }
  }
 }
 B.push({x,z,w,d,f,a,kind,h})
}

layer('底座');let outline=[[78,254],[266,129],[397,156],[435,241],[564,279],[535,416],[835,483],[764,820],[388,726],[255,653],[157,492],[81,388]];
shape(outline,10,'#93a59e',-10);shape(outline,2,'#c5c7b4',-1.98);
layer('本部 · 场地');
shape([[117,251],[292,157],[419,206],[412,268],[550,302],[508,425],[544,463],[514,641],[356,603],[229,517],[158,462],[179,353]],.22,'#d8d3c7');
stadium(296,336,281,161,104,'#b35b46',135,'#bb6954');
layer('本部 · 楼群');
building(174,306,63,65,3,14,2);building(467,309,126,28,6,13,0);building(441,377,99,23,5,13,0);building(509,356,68,20,5,103,0);building(463,426,47,22,2,103,2);
;{
 // 第二批 A037、A050、B095、B098。以三片球场中心为原点，u 指向六层院楼，v 指向南侧树列。
 const p=axis(399,507,14),pt=(u,v)=>move(399,507,u,v,14);
 const white='#f4f2ec',iv='#e6e7e3',shadow='#b7bdc0',glass='#324955',steel='#68787d';
 const lens=new T.CylinderGeometry(1,1,1,20).rotateZ(Math.PI/2).toNonIndexed();
 const slope=new T.BoxGeometry(8.35,.64,3.6).rotateZ(.397).toNonIndexed();
 const slope2=new T.BoxGeometry(8.35,.64,3.6).rotateZ(-.397).toNonIndexed();
 function wing(u,v,w,d,n,angle,side,round){
   const [x,z]=pt(u,v),q=axis(x,z,angle),h=n*6.05;
   B.push({x,z,w,d,f:n,a:angle,kind:0,h});
   q(0,-2*side,w,d-4,h,iv,.56);
   for(let j=0;j<n;j++){
     const y=.58+6.05*j;
     q(0,(d/2-2)*side,w+1,5,.47,white,y);
     if(j) q(0,(d/2+.28)*side,w+.5,.54,1.72,white,y+.29);
     const count=Math.round(w/5.2),step=(w-2)/count;
     for(let k=0;k<count;k++){
       let a=(k-(count-1)/2)*step;
       if(round&&Math.abs(a)<6.8)continue;
       q(a,(d/2-4)*side,3.5,.27,3.4,glass,y+1.93);
       q(a,(d/2-3.82)*side,.18,.16,3.46,iv,y+1.93);
       q(a,-d/2*side,3.36,.3,3.28,glass,y+1.91);
       q(a,-(d/2+.18)*side,.17,.2,3.3,white,y+1.91);
     }
     for(let k=0;k<=Math.round(w/11);k++){
       let a=(k/Math.round(w/11)-.5)*(w-1);
       q(a,(d/2-.36)*side,1.03,.95,6.06,white,y);
     }
   }
   q(0,0,w+1.5,d+1.6,.7,white,h+.56);
   q(0,0,w+.6,d+.7,.26,'#868788',h+1.26);
   q(0,side*d/2,w+1,.68,1.33,white,h+1.14);
 }
 layer('一中 · 篮球场三层外廊');
 wing(-7,-61,84,21,3,14,1,false);
 layer('一中 · 六层回廊与圆窗');
 wing(79,-58.5,88,24,6,14,1,false);
 wing(111,-15.3,63,25,6,104,1,true);
 wing(94,24,56,18,6,14,-1,false);
 p(100,-11,6,12.5,37.5,white,.56);
 for(let k=1;k<6;k++)for(let v of [-14,-8]){
   const y=4.4+k*6.05;
   stamp(lens,...pt(96.9,v),y,.4,1.31,1.31,14,shadow);
   stamp(lens,...pt(96.63,v),y,.23,1.12,1.12,14,'#233941');
 }
 // 朝西的黑色显示屏和下方公告窗。
 p(65.8,24,1.2,18.6,37.7,'#f3e4dc',.5);
 p(60.8,24,10.2,19,6.7,'#e0c2bc',.52);
 p(60.8,24,11,19.6,.6,'#ae897f',7.16);
 for(let v of [18,30])p(60,v,.65,.62,4,steel,7);
 for(let u of [-43,-31,-19,-7,5,17,29])p(u,-61,.67,21,.42,'#45454a',19.68);
 for(let j=0;j<0;j++){
   const q=axis(...pt(...[[79,-58.5],[111,-15.3],[94,24]][j]),j===1?104:14);
   let w=[87,62,54][j],d=[19,20,17][j];
   q(0,0,w,d,.45,'#4b5667',38.6);
   for(let u=-w/2;u<=w/2;u+=3.9)q(u,0,.17,d,.1,'#97a4b0',39.06);
   for(let v=-d/2;v<=d/2;v+=4)q(0,v,w,.17,.1,'#acb7bf',39.06);
 }
 p(60,24,.68,17.8,8.5,steel,8.5);
 p(59.6,24,.26,17,7.8,'#202a34',8.85);
 p(59,24,3.9,19,.7,white,7.3);
 // 转角楼梯的半层平台和交错梯段。
 layer('一中 · 折返楼梯塔');
 const to=(u,v,w,d,h,c,y)=>p(u-10,v-3.6,w,d,h,c,y);
 for(let u of [69,80.2])for(let v of [-42,-33.6])to(u,v,.91,.92,38,white,.5);
 for(let k=0;k<6;k++){
   const y=.65+k*6.05;
   disk(...pt(59.7,-41.5),3.24,1.88,white,y);
   for(let i of [-1,1])disk(...pt(58,-41.5+i*2.28),.35,6.08,white,y);
   to(69.8,-37.9,3.4,9.5,.6,iv,y);
   to(79.5,-37.9,3.4,9.5,.6,iv,y+3.02);
   to(68.2,-37.9,.63,9.5,1.84,white,y+.25);
   to(80.8,-37.9,.6,9.5,1.84,white,y+3.23);
   stamp(slope,...pt(64.55,-3.6-39.84),y+1.82,1,1,1,14,iv);
   stamp(slope2,...pt(64.55,-3.6-35.87),y+4.83,1,1,1,14,white);
   stamp(slope2,...pt(64.55,-3.6-34.13),y+5.60,1,.97,.13,14,white);
 }
 to(74.6,-38,14,11,.75,white,38.42);
 // 近端宣传栏与低矮栏杆，保留侧边进出空隙。
 layer('一中 · 球场边栏与告示栏');
 p(-6,-42,98,13,.32,'#7e858c',.29);
 p(59,0,11,70,.32,'#7e858c',.29);
 for(let v of [-34.5,34.5]){
   for(let k=-12;k<=12;k++)p(4*k,v,.18,.18,2.1,steel,.62);
   for(let h of [1.18,2.55])p(0,v,96,.16,.16,steel,h);
 }
 for(let u=-48;u<=48;u+=1.25)p(u,-34.5,.12,.1,1.94,steel,.69);
 for(let v=-33;v<14;v+=1.27)p(53,v,.15,.16,3.3,steel,.69);
 for(let y of [1,3.8])p(53,-10,.14,48,.14,steel,y);
 for(let u of [-31,0,32]){
   p(u,37.3,.33,.33,10.7,white,.78);
   p(u,37.3,6.8,.32,.35,white,11.35);
   for(let i of [-1,1])p(u+i*3.14,37.3,1.98,.78,.44,iv,11.52);
 }
 for(let v of [-26,-13,0,13,26]){
   for(let t of [-4.7,4.7])p(-54,v+t,.48,.48,4.2,steel,.52);
   p(-54,v,.6,10.57,3.4,'#75858a',1.6);
   p(-54.35,v,.22,9.8,2.95,'#e8e2d2',1.82);
   p(-54.49,v,.17,9.7,.51,v===0?'#477592':'#9b4847',4.17);
   p(-54,v,2.4,11.7,.34,iv,5.1);
 }
}
function courtTrees(){
 const p=axis(399,507,14),pt=(u,v)=>move(399,507,u,v,14);
 layer('一中 · 球场银杏与绿篱');
 for(const v of [-36.1,38.6]){
   for(let u of [-34,0,34])p(u,v,29,2.8,.49,'#83905c',.54);
   for(let j=-4;j<=4;j++){
     let [x,z]=pt(12*j,v);
     disk(x,z,.37,9.9,'#7a684f',.91);
     plant(x,z,3.33+.43*S(j*11),.25,.62);for(let k=0;k<0;k++)stamp(ball,x,z,7.85+k*2.1,1.74-k*.14,1.82-k*.12,2.25,k*31,k===2?'#889a55':k?'#6f893c':'#69864b');
   }
 }

 for(let v of [-29,-21,-13,-5,3,11])tree(...pt(85,v),4.25);
 for(let u=-47;u<=33;u+=3.4)if(Math.abs(u+29)>2)stamp(ball,...pt(u,-48.3),1.84,1.94,1.48,1.31,24,'#64824d');
}





layer('本部 · 球场');active.floorOnly=true;
box(399,507,105,68,sportY-.32,'#b37255',14,.32);
for(let i=-1;i<=1;i++){
 const p=paintAxis(...move(399,507,i*33,0,14),14);
 p(0,0,29,58,'#f4e2c5',2);
 p(0,0,28,57,'#609686',3);
 p(0,0,28,.5,'#fbefd5',4);
 for(const s of [-1,1])p(0,s*23,10,10,'#c78062',4);
}
layer('初中 · 运动场');shape([[536,477],[784,533],[799,573],[751,767],[527,703],[511,599]],.22,'#c9c5b9');
stadium(622,630,155,84,13,'#b15440',65,'#84a766');
box(...move(622,630,-9,-41.7,13),199,10,sportY-.26,'#b15440',13,.26);
layer('初中 · 楼群');
building(562,501,51,22,3,13,0);building(704,560,101,20,6,13,0);building(664,568,38,20,6,103,0);building(742,586,39,18,6,103,0);gymRoof();southernBlock();building(667,756,110,23,3,13,3);building(787,588,80,19,4,106,3);
layer('绿地与步道');box(445,588,164,47,.38,'#91aa74',13,.3);box(432,415,49,24,.34,'#84a878',13,.3);
// All three layers of the freestanding athletics sign share the same rotation.
const fieldSignAngle=67;
const walkTrees=[], walkMix={value:0},walkLeafTips=[];
const isWalkTree=(x,z)=>walkTrees.some(([a,b])=>Math.hypot(x-a,z-b)<.17);
const treeOrigins=[],leafPositions=[];const leafCluster=new T.IcosahedronGeometry(1,0);
const branchGeo=new T.CylinderGeometry(.64,1,1,6).toNonIndexed();
let fseed=7141;
function rng(){fseed=fseed*16807%2147483647;return fseed/2147483647}
function plant(x,z,r,k,d){treeOrigins.push([x,z,r]);
 const storePart=active,onWalk=isWalkTree(x,z);layer(onWalk?'旧校道 · 树冠和树干':'校园绿化 · 树冠和树干');
 const v=r*(.78+.28*k),h=r*(.92+.34*d)+4.4;
 const trunk=0x635343;
 stamp(branchGeo,x,z,h*.42,.335+r*.022,.335+r*.022,h*.84,k*130,trunk);
 const variant=[0x6b863f,0x496936,0x788944,0x4f783c,0x446d48,0x567943][Math.floor(d*5.99)];
 const tint=new T.Color(variant);
 const woody=new T.Vector3(0,1,0),q=new T.Quaternion(),temp=new T.Vector3();
 let sign=0;
 function bough(x1,y1,z1,x2,y2,z2,th){
  let v=new T.Vector3(x2-x1,y2-y1,z2-z1),l=v.length();q.setFromUnitVectors(woody,v.normalize());
  const pos=branchGeo.attributes.position.array,n=branchGeo.attributes.normal.array;
  for(let j=0;j<pos.length;j+=3){temp.set(pos[j]*th,pos[j+1]*l,pos[j+2]*th).applyQuaternion(q);
    active.p.push((x1+x2)*.5+temp.x,(y1+y2)*.5+temp.y,(z1+z2)*.5+temp.z);
    temp.fromArray(n,j).applyQuaternion(q);active.n.push(temp.x,temp.y,temp.z);active.c.push(.102,.062,.033)}
 }
 for(let j=0;j<6;j++){
  let phi=j*2.4+k*12,dx=v*.57*C(phi),dz=v*.57*S(phi);
  bough(x,h*(.36+.22*rng()),z,x+dx,h+v*(rng()-.7),z+dz,.25)
 }
 const p=leafCluster.attributes.position.array;
 for(let j=0;j<15;j++){
  let phi=j*2.399+6*d,ax=j===0?0:(j<=9?.6:.36),u=ax*v*C(phi),w=ax*v*S(phi),b=(j===0?.11:(j<=9?-.23:.35))+.43*rng();
  const rr=v*(j===0?.74:.33+.2*rng()),hh=rr*(.74+.55*rng()),stretch=.8+rng()*.37;
  leafPositions.push([x+u,h+b*v,z+w,rr,hh,stretch,onWalk]);const lum=(.82+.42*rng())*(1+b*.36);
  let prev=-1;
  for(let n=0;n<p.length;n+=3){
   let nx=p[n],ny=p[n+1],nz=p[n+2],t=.95+.16*S(13.5*nx+25*nz+9.6*ny+j*3.76);
   active.p.push(x+u+rr*.76*t*nx,h+b*v+.76*t*ny*hh,z+w+rr*.76*stretch*t*nz);
   temp.set(nx+u/v,ny+b+.19,nz+w/v).normalize();
   active.n.push(temp.x,temp.y,temp.z);
   let exposure=(.61+.47*ny+.17*rng())*lum;
   active.c.push(tint.r*exposure,tint.g*exposure,tint.b*exposure)
  }
 }
 active=storePart
}

function tree(x,z,r){if(z>477&&z<497&&x>266&&x<290)return;if(x<375&&z>400&&z<477){let dx=x-281, dz=z-394, dd=Math.hypot(dx,dz);if(dd<82)return}if(x>508&&x<710&&z>560&&z<695){let u=(x-622)*.974+(z-630)*.225,v=-(x-622)*.225+(z-630)*.974;if(Math.hypot(Math.max(0,Math.abs(u)-36),v)<43||v<0&&v>-49)return}let k=rand(),d=rand();plant(x,z,r,k,d)}
for(let [x,z,X,Z,n] of [[385,394,450,410,8],[368,423,440,441,8],[234,481,294,491,7],[360,555,433,571,9],[378,591,502,620,10],[548,662,683,693,12],[552,479,676,506,12],[730,724,749,728,3],[268,186,341,180,8],[139,384,153,448,7]])for(let j=0;j<n;j++)tree(x+(X-x)*j/n+rand()*3,z+(Z-z)*j/n+rand()*3,4.4+rand()*4.8);
function stripe(x,z,L,W,a,y,c1,c2){
 let p=paintAxis(x,z,a,y),N=x===296?20:14;
 for(let k=0;k<N;k++)p(-L/2+(k+.5)*L/N,0,L/N+.03,W,k%2?c1:c2,2)
}
function track(x,z,A,R,n,step,a,y){
 let p=paintAxis(x,z,a,y),col='#efdcc8';
 for(let j=0;j<=n;j++){
  let r=R-j*step;for(let s of [-1,1]){
  p(0,s*r,A,.34,col);
  for(let i=0;i<40;i++){
   let a1=-1.570796+Math.PI*(i+.5)/40;
   decal(flatRect,...move(x,z,s*(A/2+r*C(a1)),r*S(a1),a),Math.PI*r/40+.03,.34,col,a+90+s*a1/rad,y)
  }}
 }
}
function arc(x,z,r,a,b,y,w=.38,col='#f2eee2',N=36,rim=false){
 for(let i=0;i<N;i++){let t=(a+(b-a)*(i+.5)/N)*rad;const X=x+r*C(t),Z=z+r*S(t),len=r*(b-a)*rad/N+.05;
  if(rim)box(X,Z,len,w,.065,col,90+t/rad,y);
  else decal(flatRect,X,Z,len,w,col,90+t/rad,y);
 }
}

function yxRoundGoal(x,z,a,y,gx,s,span){
  // 以正面门线中心为原点。深度向门外为正，横向为球门宽度。
  const point=(d,u,h)=>{
    const [px,pz]=move(x,z,s*(gx+d),u,a);
    return new T.Vector3(px,y+h,pz);
  };
  const white='#f1f3f1',base='#d6deda',tie='#805741',r=.117,wide=span/2;
  const prev=active;
  layer('一中 · 白色钢管球门');active.obstacleOnly=true;
  function pipe(A,B,radius,color,n=10){
    const P=point(...A),Q=point(...B),vec=Q.clone().sub(P);
    const g=new T.CylinderGeometry(radius,radius,vec.length(),n).toNonIndexed();
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),vec.normalize()));
    P.lerp(Q,.5);
    stamp(g,P.x,P.z,P.y,1,1,1,0,color);g.dispose();
  }
  const beam=4.35+r;
  pipe([0,-wide-r*.8,beam],[0,wide+r*.8,beam],r,white,16);
  pipe([3.36,-wide,.067],[3.36,wide,.067],.05,base);
  for(const sign of [-1,1]){
    const u=sign*wide;
    pipe([0,u,0],[0,u,beam],r,white,16);
    pipe([0,u,.081],[3.39,u,.081],.081,base);
    pipe([0,u,4.08],[1.34,u,4.08],.046,white);
    const chain=[[1.34,4.08],[1.44,4.06],[1.51,4.01],[1.56,3.93],[3.33,.11]];
    for(let i=1;i<chain.length;i++){
      const [a0,h0]=chain[i-1],[a1,h1]=chain[i];
      pipe([a0,u,h0],[a1,u,h1],.046,white);
    }
    pipe([0,u,4.105],[0,u,4.15],r+.006,tie);
    pipe([3.16,u,.081],[3.21,u,.081],.085,tie);
    pipe([0,u,.085],[0,u,.13],r+.007,base);
  }
  active=prev;
  // 一张连续后网，上沿连横梁、底边连地管。两侧网跟随后支架的斜面收口。
  const lines=[];
  function cord(A,B){lines.push(A.x,A.y,A.z,B.x,B.y,B.z)}
  function weave(w,h,fn){
    let last=[];
    for(let j=0;j<=h;j++){
      const row=[];
      for(let i=0;i<=w;i++){
        const q=fn(i/w,j/h);
        if(i)cord(row[i-1],q);
        if(j)cord(last[i],q);
        row.push(q);
      }
      last=row;
    }
  }
  function back(t,u){
    const edge=1-Math.pow(u/wide,2),sag=Math.sin(t*Math.PI)*edge;
    return point(1.46+1.90*t+.23*sag,u,
      4.08-4.01*t-.13*edge*(1-t)-.073*sag);
  }
  weave(58,20,(i,t)=>back(t,span*i-wide));
  weave(58,7,(i,t)=>{
    const u=span*i-wide;
    return point(0,u,beam).lerp(back(0,u),t);
  });
  for(const sign of [-1,1]){
    weave(13,20,(i,t)=>{
      const u=wide*sign;
      return point(0,u,beam+(.067-beam)*t).lerp(back(t,u),i);
    });
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(lines,3));
  const wire=new T.LineSegments(geo,new T.LineBasicMaterial({
    color:0xfffdf1,opacity:.39,transparent:true,depthWrite:false
  }));
  wire.name='一中 · '+(s>0?'南':'北')+'球门织网';
  scene.add(wire);
}
function pitch(x,z,L,W,a,y,big){
 let p=axis(x,z,a),lw=big?.255:.36,clr=big?'#eceddf':'#f6f2de';
 const ink=paintAxis(x,z,a,y),mark=(u,v,dx,dz)=>ink(u,v,dx,dz,clr);
 let rr=big?14:8;
 arc(x,z,rr,0,360,y,lw,clr);mark(0,0,lw,W);
 for(let s of [-1,1]){
  mark(0,s*W/2,L,lw);mark(s*L/2,0,lw,W);
  let depth=big?23:11,b=big?53:26,net=big?13:8;
  for(let t of [-1,1])mark(s*(L-depth)/2,b*t/2,depth,lw);
  mark(s*(L/2-depth),0,lw,b);
  if(big){for(let t of [-1,1])mark(s*(L-9)/2,23*t/2,9,lw);mark(s*(L/2-9),0,lw,23)}
  let gx=L/2;
  if(big){
    yxRoundGoal(x,z,a,y,gx,s,net);
    // 罚球弧和点球点。
    const spot=s*(gx-16),phi=a+(s>0?180:0);
    arc(...move(x,z,spot,0,a),14,phi-60,phi+60,y,.255,clr,24);
    decal(flatCircle,...move(x,z,spot,0,a),.25,.25,clr,0,y);
    continue;
  }
  const prev=active;layer('树德 · 足球门架');active.obstacleOnly=true;
  for(let d of [-1,1]){p(s*gx,net*d/2,.46,.46,big?4.5:3.6,'#fff9ed',y);p(s*(gx+1.5),net*d/2,3,.35,.35,clr,y);p(s*(gx+3),net*d/2,.25,.25,2.5,clr,y)}
  p(s*gx,0,.38,net+.36,.4,clr,y+(big?4.35:3.5));p(s*(gx+3),0,.26,net,.2,clr,y+2.5);
  for(let k=0;k<=net;k+=1.25)p(s*(gx+3),k-net/2,.11,.11,2.5,clr,y)
  active=prev;
 }
}
function hoop(x,z,a,y,s){
 const prev=active;layer('篮球架');active.obstacleOnly=true;
 const foot=y;y=foot===gymY?1.85:1.15;
 let p=axis(x,z,a);p(0,0,2.15,1.35,.61+y-foot,'#46504f',foot);p(0,0,.33,.39,5.5,'#e8e9e6',y);p(0,-s,.31,2.2,.28,'#e9ebea',y+5.32);for(let i of [-1,1]){let g=new T.BoxGeometry(.12,.15,2.83).rotateX(s*.79).toNonIndexed();stamp(g,...move(x,z,i*.1,-s,a),y+4.28,1,1,1,a,'#e3e7e4')}p(0,-s*2,3.5,.24,1.93,'#e9efe4',y+4.98);arc(...move(x,z,0,-s*2.56,a),.51,0,360,y+5.34,.14,'#b75038',10,true);
 active=prev;
}

function fieldDecor(){
 layer('一中 · 跑道与足球场');
 track(296,336,120,80,6,2.08,104,sportY);stripe(296,336,164,114,104,sportY,'#71ae53','#60a34f');pitch(296,336,151,99,104,sportY,true);
 for(let k=-1;k<=1;k++){
  let [x,z]=move(399,507,k*33,0,14);arc(x,z,4.3,0,360,sportY,.4);
  for(let t of [-1,1]){hoop(...move(x,z,0,t*27,14),14,sportY,t);arc(...move(x,z,0,t*24,14),11.4,t>0?194:14,t>0?374:194,sportY,.36);arc(...move(x,z,0,t*18,14),3.8,0,360,sportY,.29)}
 }
 layer('树德 · 田径场与旗台');
 track(622,630,71,41.65,4,2.23,13,sportY);
 stripe(622,630,96,49,13,sportY,'#69a052','#87b45e');pitch(622,630,88,44,13,sportY,false);
 let q=axis(622,630,13);
 for(let j=0;j<3;j++)q(0,-27,10-1.3*j,5.2-.4*j,.42,'#969590',.79+j*.42);
 disk(...move(622,630,0,-27,13),.32,19,'#aeb5b8',1.98);
 const ink=paintAxis(622,630,13);
 for(let i=0;i<5;i++)ink(-9,-37.5-2.1*i,197,.26,'#ebd4bc');
 for(let i=0;i<4;i++)ink(-75+i*3.8,-41.75,.4,8.6,'#ead7c0');
}
function gymRoof(){
 layer('树德 · 风雨球场');
 let a=13,x=742,z=674,p=axis(x,z,a);
 p(0,0,74,68,1,'#a1a2a0',.23);p(0,0,71,65,.3,'#719b86',1.24);
 for(let s of [-1,1]){
  const ink=paintAxis(x,z,a,gymY);
  ink(s*17,0,29,54,'#eee8d0',1);ink(s*17,0,28.1,53.1,'#658c7a',2);
  ink(s*17,0,28.1,.4,'#ece5cd');
  arc(...move(x,z,s*17,0,a),3.4,0,360,gymY,.34);
  for(let v of [-1,1])hoop(...move(x,z,s*17,v*26,a),a,gymY,v)
 }
 let col='#45535c';
 for(let u=-33;u<=33;u+=11){
  for(let s of [-1,1]){p(u,s*29,.94,.94,17.2,'#757c7d',.42);p(u,s*29,1.17,1.17,6.5,'#a54937',1.14)}
  p(u,0,.5,64,.43,col,17.45);
  for(let v=-32;v<=32;v+=4)p(u,v,.24,.24,2+3*(1-Math.pow((Math.abs(v)-17)/17,2)),col,17.54);
 }
 for(let j=-22;j<=22;j++){
  let v=j*1.52,top=19.6+3*(1-Math.pow((Math.abs(v)-17)/17,2));
  p(0,v,74,1.57,.8,j%4?'#854537':'#9e5a48',top);p(0,v,73,1.54,.31,col,top-.29)
 }
 for(let s of [-1,1])p(0,s*30,73,.42,.6,col,17.48)
 for(let i=-19;i<=19;i++){let v=i*1.52;p(-5,v,8.9,1.6,.22,'#dae1df',20.46+3*(1-Math.pow((Math.abs(v)-17)/17,2)))}
}
function southernBlock(){
 layer('树德 · 彩框长楼');let x=620,z=699,p=axis(x,z,13),iv='#eae6de',blue='#567a78';
 p(0,0,167,23,.41,'#cfcec4',.23);p(0,4,166,14,6.4,'#aba89c',.54);p(0,0,166,23,30.55,iv,6.84);
 for(let j=-8;j<=8;j++){p(j*9.85,-10.4,1.48,1.46,6.5,iv,.48);if(j%3!==0){p(j*9.85,-3.2,8.7,.5,4.4,'#993b32',1.49);p(j*9.85,-3.6,7.9,.28,3.3,'#d3c8b6',1.88)}}
 for(let dir of [-1,1]){
  for(let j=1;j<=5;j++){
   let y=6.1*j;
   p(0,11.5*dir,164,.37,3.89,blue,y+2.1);
   p(0,11.5*dir,164,.52,.24,iv,y+4.93);
   for(let v=-11;v<=11;v++)p(v*7.1,dir*11.58,v%2===0?1.67:.51,.52,4.2,iv,y+1.96);
   for(let v=-5;v<=5;v++){
    if(j<=3)p(v*14.2,dir*11.62,7,.47,.44,'#b7604b',y+1.64);
    p(v*14.2+3.5,dir*12.1,1.65,.92,1.21,'#b9bab5',y+1.14)
   }
  }
  for(let i=-3;i<=3;i++){
   const col=['#588cbb','#e6be55','#b36353','#99bada','#bc6053','#e5bd4b','#6499c7'][i+3];let u=i*24.3;
   for(let j of [-1,0,1])p(u+4.8*j,dir*11.91,.84,1.16,12.6,col,25.43);
   for(let j=0;j<3;j++)p(u,dir*11.91,10.45,1.16,.88,col,25+j*6.06);
  }
  p(0,11.51*dir,166,.5,.7,'#b7604a',6.94);
 }
 p(0,0,168,24,.81,'#faf7e8',37.59);p(0,0,165,21.3,.54,'#8e8780',38.42);
 for(let t of [-1,1]){p(t*52,1,10,10,4,iv,38.95);p(t*52,1,11,11,.67,'#dad6c7',42.9)}
}


fieldDecor();


// 2018 西看台重建。06 北侧、07 开学典礼、21 全景，未复制临时横幅。
{
  layer('一中 · 西看台与主席台');
  const p=axis(296,336,14),xy=(u,v)=>move(296,336,u,v,14);
  const white='#f6f7f3',ivory='#eadabe',rail='#929b9d',lip='#d1d2cd',blue='#526f9b';
  // 斜扶手、檐口使用同一个连贯构件，避免分段横杠。
  function bar(a,b,size,col){
    const dir=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const g=new T.BoxGeometry(dir.length(),size,size).toNonIndexed();
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(1,0,0),dir.normalize()));
    stamp(g,...xy((a[0]+b[0])/2,(a[2]+b[2])/2),(a[1]+b[1])/2,1,1,1,14,col);
    g.dispose();
  }
  function fence(u,v0,v1,y){
    const n=Math.ceil((v1-v0)/2.42),v=(v0+v1)/2;
    p(u,v,.105,v1-v0,.112,rail,y+1.19);
    p(u,v,.076,v1-v0,.074,rail,y+.22);
    for(let i=0;i<=n*3;i++){
      const r=i%3===0?.09:.052;
      p(u,v0+(v1-v0)*i/(3*n),r,r,1.2,rail,y);
    }
  }
  // 架空通廊。最前一排柱与后墙分离，斜看可见内外两排柱。
  p(-87.95,0,14.7,171,.33,'#c8c5bc',.24);
  p(-88.22,0,10.91,169.8,.045,'#77746f',.57);
  p(-93.37,0,.42,170,4.77,'#423e40',.55);
  p(-89.08,0,12.14,170,.48,'#d3d1cc',5.29);
  function frontDeck(v,d,stage){
    p(-81.86,v,2.30,d,.48,'#d3d1cc',5.29);
    p(-80.83,v,.28,d,.46,white,5.31);
    if(stage)p(-81.86,v,2.30,d,.105,'#a86259',5.77);
  }
  frontDeck(0,15.94,true);
  for(const s of [-1,1]){
    frontDeck(s*52.5,65,false);
    frontDeck(s*19.17,1.66,true);
    const q=(u,v,w,d,h,c,y)=>p(u,s*v,w,d,h,c,y);
    for(let j=0;j<=7;j++){
      const v=20.38+9.14*j;
      q(-81.86,v,.83,.81,4.77,'#eae9e5',.56);
      q(-89.95,v,.74,.74,4.77,'#aaa39e',.56);
      q(-87.41,v,12.75,.76,.45,'#cdc9c2',4.85);
      q(-81.86,v,.98,.98,.24,white,5.07);
      if(j<7)q(-93.12,v+4.57,.1,7.46,3.62,'#2f3033',.58);
    }
    // 台下实景可见纵梁、柱脚、齐墙灯线与悬挂音箱。保留两排柱之间的净空。
    for(let j=0;j<7;j++){
      const v=24.95+9.14*j;
      q(-86.4,v,12.96,.32,.22,'#a09c92',5.07);
      q(-82.32,v,.065,8.96,.052,'#393637',4.99);
      if(j%3===0){
        q(-82.72,v+2.41,.14,.14,.38,rail,4.8);
        q(-82.72,v+2.41,.52,.71,.83,'#282e31',4.08);
        q(-83.01,v+2.41,.07,.62,.69,'#171d1e',4.16);
      }
      // 开间留出平进跑道的通道，排水槽在通廊地面齐平。
      q(-81.85,v,.87,8.31,.058,'#a29280',.567);
      q(-85.3,v,1.17,7.5,.04,'#403f3c',.616);
      for(let k=-17;k<=17;k++)q(-85.3,v+k*.213,1.16,.11,.022,'#77746c',.658);
      q(-88.4,v,4.38,.06,.017,'#dbd5bd',.616);
    }
    q(-84.65,52.5,.29,64,.36,'#afa99d',4.95);
    q(-81.85,52.5,.075,64,.18,'#928a7c',4.81);
    // 两翼宽阶。红色上下通道在阶梯两边，每一级分为两个半级。
    const run=1.047,rise=.673,front=-82.15,base=5.77;
    for(let i=0;i<12;i++){
      const u=front-run*(i+.5),h=(i+1)*rise;
      q(u,52.5,run,60,h,i%3===0?'#eeeeea':'#f5f5f2',base);
      q(u+run/2,52.5,.048,60,.064,lip,base+h-.071);
      for(const v of [21.42,83.58]){
        for(const k of [-1,1]){
          const z=h-(k>0?rise/2:0);
          q(u+k*run/4,v,run/2,2.16,z,'#963b42',base);
          q(u+k*run/4+.25,v,.035,2.16,.046,'#c16b68',base+z-.049);
        }
      }
    }
    for(const v of [20.17,84.83]){
      bar([front,base+.42,s*v],[front-12*run,base+12*rise+.42,s*v],.41,white);
      bar([front,base+1.54,s*v],[front-12*run,base+12*rise+1.54,s*v],.104,rail);
      for(let i=0;i<=12;i+=2)q(front-i*run,v,.08,.095,1.23,rail,base+i*rise+.32);
    }
    q(-94.87,52.5,.42,65,8.53,'#ebeae6',base);
    q(-94.84,52.5,.5,65,.118,rail,base+8.49);
    fence(-80.81,20.1,84.94,base);
  }
  // 主席台入口及向两侧登台的楼梯。中央台阶前缘让出最外一道。
  p(-89.015,0,12.01,39.98,.105,'#a86259',5.77);
  p(-92.24,0,1.64,39.82,8.47,'#eee5da',5.875);
  p(-91.37,0,.14,39.78,.4,'#ab8173',5.88);
  p(-86.35,0,6.85,39.95,4.74,'#e5ddd2',.56);
  p(-82.86,0,.16,18,1.24,'#464c4c',3.83);
  p(-82.72,0,.22,.21,1.3,white,3.79);
  for(const s of [-1,1]){
    for(const v of [4.5,8.94])p(-82.72,s*v,.22,.21,1.3,white,3.79);
    for(let j=0;j<16;j++){
      const v=s*(8.3+j*.647),h=.57+(j+1)*.3315;
      p(-81.78,v,2.26,.647,h-.56,'#e1dcd3',.56);
      p(-81.78,v,2.27,.65,.058,'#b7b2aa',h-.048);
      if(j%3===0)p(-80.73,v,.098,.098,1.14,rail,h);
    }
    bar([-80.73,2.043,s*8.3],[-80.73,7.015,s*18.005],.112,rail);
    fence(-80.79,18.13,20.06,5.87);
  }
  fence(-80.79,-8.05,8.05,5.875);
  // 以 u-y 剖面拉伸白色挑棚，根部有圆弧过渡，外沿为浅米封边。
  const sh=new T.Shape();
  sh.moveTo(-91.67,11.57);
  sh.bezierCurveTo(-91.35,13.12,-90.21,13.86,-87.74,13.93);
  sh.lineTo(-81.95,13.97);sh.lineTo(-81.95,14.66);
  sh.lineTo(-91.67,14.66);sh.closePath();
  const canopy=new T.ExtrudeGeometry(sh,{depth:40.42,bevelEnabled:false,curveSegments:10});
  stamp(canopy,...xy(0,-20.21),0,1,1,1,14,'#f1ece3');canopy.dispose();
  p(-81.88,0,.24,40.58,1.04,'#ebe2d7',13.93);
  p(-81.88,0,.33,40.76,.084,white,14.96);
  p(-86.82,0,9.44,40.33,.062,'#83858b',14.666);
  for(const v of [-17,-10,0,10,17])p(-86.17,v,6.79,.27,.16,'#e1d9d2',13.81);

  // 浅米色主体、细金属窗框、部分开启的深色扇及蓝边山墙。
  p(-93.62,0,3.35,54.48,4.48,ivory,14.74);
  p(-93.38,0,3.41,54.71,.18,'#fff3da',14.72);
  p(-93.45,0,2.6,54.56,3.13,'#395453',19.22);
  for(let j=0;j<36;j++){
    const v=(j-17.5)*1.51;
    p(-92.064,v,.19,1.494,2.52,['#627d74','#62807a','#2d3e3d','#486564','#71877c','#556e68','#536f6d'][j%7],19.29);
  }
  for(let j=-18;j<=18;j++)p(-91.94,j*1.51,.16,j%3===0?.157:.097,3.1,'#d1d3c6',19.19);
  for(const y of [19.18,21.74,22.23])p(-91.9,0,.16,54.63,.107,'#c9d0c8',y);
  p(-93.42,0,4.31,56.44,.27,'#596b73',22.29);
  const peak=new T.Shape();
  peak.moveTo(-28.16,22.51);peak.lineTo(28.16,22.51);peak.lineTo(28.16,25.32);
  peak.lineTo(0,26.76);peak.lineTo(0,27.83);peak.lineTo(-28.16,25.32);peak.closePath();
  const fascia=new T.ExtrudeGeometry(peak,{depth:4.01,bevelEnabled:false}).rotateY(Math.PI/2);
  stamp(fascia,...xy(-95.35,0),0,1,1,1,14,'#dfe8eb');fascia.dispose();
  for(const s of [-1,1]){
    bar([-91.27,25.35,s*28.25],[-91.27,s>0?27.86:26.8,0],.165,blue);
    p(-91.28,s*28.13,.16,.15,2.91,blue,22.46);
    p(-93.59,s*35.88,3.12,17.24,6.29,ivory,13.57);
    p(-93.59,s*35.88,3.38,17.51,.24,'#f7e9cf',19.83);
    p(-91.91,s*35.88,.31,15.68,3.66,'#a72b38',15.15);
  }
  bar([-91.27,26.7,0],[-91.27,27.92,0],.16,blue);
  // 文字平面只承载笔画。正对球场时画面左侧为 +v，右侧为 -v。
  function lettering(text,u,v,y,width,height,ink,gold=false){
    const c=document.createElement('canvas'),chars=Array.from(text);
    c.height=192;c.width=Math.round(c.height*width/height);
    const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';
    g.font='bold 156px KaiTi, STKaiti, "Microsoft YaHei", serif';
    let fill=ink;
    if(gold){
      fill=g.createLinearGradient(0,16,0,175);
      for(const [t,col] of [[0,'#fce8a5'],[.4,'#dca846'],[.63,'#f5d885'],[1,'#b58937']])fill.addColorStop(t,col);
    }
    chars.forEach((ch,j)=>{
      const x=(j+.5)*c.width/chars.length;
      if(gold){g.fillStyle='#71502a';g.fillText(ch,x+4,105);g.strokeStyle='#97753b';g.lineWidth=4;g.strokeText(ch,x,99)}
      g.fillStyle=fill;g.fillText(ch,x,99);
    });
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const m=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.035,depthWrite:false}));
    const [x,z]=xy(u,v);m.position.set(x,y,z);m.rotation.y=76*rad;
    m.name='一中 · 体艺馆题字 '+text;scene.add(m);
  }
  for(let j=-1;j<=1;j++)lettering('體藝館'[j+1],-91.175,-j*13.57,24.25,3.46,3.39,'#d9b05a',true);
  lettering('自强不息',-91.719,35.88,16.98,14.48,3.11,'#fff5e9');
  lettering('追求卓越',-91.719,-35.88,16.98,14.48,3.11,'#fff5e9');
  lettering('发展体育运动增强人民体质',-91.88,0,17.04,48.87,2.48,'#9b4946');
}

// 在 fieldDecor(); 后插入。f007 参考网格，f024、f028 参考斜面及离屋面高度。尺寸按模型估计。
{
 const previousPVLayer=active;
 const tilt=3.4*rad,ct=Math.cos(tilt),st=Math.sin(tilt);
 const linePV=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2).toNonIndexed();
 function pvRoof(label,x,z,w,d,f,a,stairs){
  layer('一中 · '+label+'光伏阵列');
  const deck=f*6.05+2.18, post=axis(x,z,a);
  // 长向分段避开楼梯间 10 × 9.8 的顶盖，四周另留检修间距。
  function canopy(lo,hi,near,far){
   const width=hi-lo,depth=(far-near)/ct,u=(hi+lo)/2,v=(near+far)/2;
   const y=deck+1.16+depth*st/2;
   const slab=new T.BoxGeometry(width,.24,depth).rotateX(tilt).toNonIndexed();
   stamp(slab,...move(x,z,u,v,a),y,1,1,1,a,'#203755');
   // 实体背板封底。亮边和分格均贴合坡度，顶面法线朝上。
   function stripe(U,V,W,D,col,offset){
    const g=linePV.clone().scale(W,1,D).rotateX(tilt);
    stamp(g,...move(x,z,u+U,v+V*ct,a),y-V*st+offset,1,1,1,a,col);
    g.dispose();
   }
   const cols=Math.round(width/3.2),rows=Math.max(2,Math.round(depth/4));
   for(let i=0;i<=cols;i++){
    const edge=i===0||i===cols;
    stripe((width-.14)*(i/cols-.5),0,edge?.14:.082,depth,edge?'#d1dfed':'#93acc7',.14);
   }
   for(let i=0;i<=rows;i++){
    const edge=i===0||i===rows;
    stripe(0,(depth-.14)*(i/rows-.5),width,edge?.14:.096,edge?'#d1dfed':'#a9c2d8',.15);
   }
   const n=Math.max(1,Math.ceil((width-2.4)/10));
   for(const s of [-1,1]){
    const dv=s*(depth/2-1.05), H=y-deck-dv*st;
    post(u,v+dv*ct,width-.65,.21,.23,'#465364',deck+H-.335);
    for(let j=0;j<=n;j++)post(lo+1.2+(width-2.4)*j/n,v+dv*ct,.19,.19,H-.2,'#647281',deck);
   }
   slab.dispose();
  }
  const end=w/2-.8,edge=d/2-.8,split=stairs.length?d*.16-5.9:0;
  canopy(-end,end,-edge,split-.22);
  let start=-end;
  for(const pos of stairs){canopy(start,pos-5.85,split+.22,edge);start=pos+5.85}
  canopy(start,end,split+.22,edge);
 }
 linePV.dispose();
 active=previousPVLayer;
}


;(()=>{
  // f007、f008 俯视由球门向北是 3、2、1 片，长边与球门线平行。
  // 局部坐标向东为 u，向南为 v。尺寸按现有足球场及弯道内缘等比估算。
  const p=paintAxis(296,336,14), mark='#f5e8da';
  layer('一中 · 北弯道六片羽毛球场');
  for(let row=0;row<3;row++){
    const n=3-row,v=-89.4-13.85*row;
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*24.8;
      const k=1.54,L=6.7*k,W=3.05*k,short=1.98*k,t=.123;
      // 红面沿用原弯道内场，薄色块保留视频中稍浅的场地边界。
      p(u,v,2*L,2*W,(row+j)%2?'#c77160':'#c46f5f',2);
      const stripe=(x,z,w,d)=>p(u+x,v+z,w,d,mark);
      // f058 的中心分区线止于前发球线，两侧之间留空。
      for(const s of [-1,1]){
        for(const z of [W,2.59*k])stripe(0,s*z,2*L+t,t);
        for(const x of [L,5.94*k,short])stripe(s*x,0,t,2*W-t);
        stripe(s*(L+short)/2,0,L-short,t);
      }
    }
  }
})();

{
 layer('一中 · 校门两侧门房与树荫');
 const g=axis(271.26588,588.98806,53);
 g(0,-3,77,34,.47,'#aaa9a5',.44);
 g(0,-20,44,2,.14,'#999d9a',.75);
 for(let i of [-1,1]){
  const x=i*35.6;
  g(x,-1.2,15,12,7.5,'#edeae1',.81);
  g(x,4.88,9.1,.46,3.3,'#344756',3.21);
  for(let u of [-3,-1,1,3])g(x+u,5.15,.13,.16,3.4,'#dfdfd7',3.18);
  g(x,5.12,9.4,.65,.24,'#bfbeba',3.04);
  // 2018 门房与 2026 沿街照片都能辨认的弧顶窗，右侧保留门洞。
  const center=i>0?38.28:x,span=i>0?5.95:9.11;
  g(center,5.49,span,.16,3.38,'#2c3a3c',3.15);
  for(let k=-3;k<=3;k++)g(center+k*span/7,5.62,.083,.084,3.38,'#848e88',3.15);
  for(let k=0;k<=26;k++){
    const t=k/13-1,h=.17+.74*t*t;
    g(center+span*.482*t,5.74,span/26.7,.22,h,'#ccc6b9',6.83-h);
  }
  for(const y of [3.21,5.91])g(center,5.64,span,.12,.088,'#a8aaa1',y);
  g(center,5.64,span+.41,.62,.17,'#b5b0a5',3.04);
  g(x,0,16.45,13.5,.38,'#f3f0e6',8.1);
  for(let j=0;j<3;j++){let [xx,zz]=i>0?[[291,600],[302,576],[318,575]][j]:move(271.26588,588.98806,i*(24+j*4.4),-22-11*j,53);tree(xx,zz,12+j*.9)}
 }
 layer('一中 · 教学楼内院');
 const h=axis(509,356,103);
 h(0,13.2,12,3.5,30.95,'#e3e4e1',.68);
 for(let k=0;k<5;k++)for(let j of [-1,1]){
  h(j*4.25,15,1.47,.22,3.8,'#465768',2.1+k*6.05);
  h(j*4.25,15.12,.085,.07,3.8,'#f2f2f2',2.1+k*6.05)
 }
 const a=axis(399,330,103);
 for(let i of [-1,1]){
  a(i*20.5,6.55,5,2.8,.75,'#bbb8ab',.59);
  for(let j of [-1,1])stamp(ball,...move(399,330,i*20.5+j,6.55,103),2,1.64,1.42,1.42,0,'#456333')
 }
 for(let j=0;j<3;j++)a(0,8+j*.57,35,1.2,.34,'#afa8a4',1.01-.28*j);
 for(let j of [-1,1])tree(...move(430,240,-25,j*5,13),j>0?5.65:6.62);
}
{
 layer('一中 · 门前校务栏、护栏与值班室');
 const g=axis(271.26588,588.98806,53),b=axis(...move(271.26588,588.98806,-34.1,7.5,53),71);
 g(32.5,5.18,3.4,.42,6.25,'#323e45',.96);
 for(let i of [-1,1])g(32.5+i*1.75,5.23,.29,.39,6.58,'#e7e5df',.86);
 g(29.85,5.26,1.31,.42,2.34,'#d7d7cd',3.64);
 g(0,2.74,23.07,.6,1.67,'#332f33',15.66);
 g(-5.46,5.76,3.26,1.52,3.29,'#a42d22',.94);
 g(-5.46,6.57,2.82,.09,2.77,'#dde3e4',1.23);
 for(let j=0;j<3;j++)g(-5.46,6.61,2.39,.10,.08,'#6f7b81',2.24+.42*j);
 for(let s of [-1,1]){
 }
 for(let t=0;t<13;t++)g(-18+3*t,-11,1.21,.38,.06,'#e4ddcb',.94);
 g(0,-20,24,19,.17,'#a5a7a7',.82);
}


courtTrees();
// 旧校图书馆。局部 (-u,+v) 角为斜向主入口，调用者给定位置、长宽与朝向。
function oldLibrary(x,z,w,d,a){
  layer('一中 · 旧图书馆');
  const L=w/2,D=d/2,M=Math.min(w,d),c=.355*M,H=24.65;
  const at=(u,v)=>move(x,z,u,v,a),p=axis(x,z,a);
  const tile='#f2f1e9',trim='#d9dcd9',blue='#164f87',green='#244b42',jade='#385c50';
  const corner=at(-L+c/2,D-c/2),A=a+45,f=axis(...corner,A);
  const F=c*Math.SQRT2,plaque=Math.min(4.1,F*.29),gw=F-plaque-1.08,mid=plaque/2;
  const edge=(t)=>[[-L-t,-D-t],[-2+t,-D-t],[-2+t,-6-t],[3+t,-1-t],[L+t,-1-t],[L+t,D+t],[-L+c-t*.41421356,D+t],[-L-t,D-c+t*.41421356]];
  const shell=(t,y,h,col)=>shape(edge(t).map(q=>at(...q)),h,col,y);
  shell(.52,.32,.4,'#9d9e98');
  shell(-1.45,.7,5.85,'#c7c9c5');
  shell(0,6.52,H-6.52,tile);
  shell(.18,6.2,.56,trim);
  for(const b of [12.55,18.6,24.4])shell(.07,b,.19,'#d9dbd5');
  // 四壁分段开窗，底部退让，保留首层廊柱。
  const perimeter=edge(0);
  for(let k=0;k<perimeter.length-1;k++){
    const [u,v]=perimeter[k],[U,V]=perimeter[k+1];
    const len=Math.hypot(U-u,V-v),n=Math.max(2,Math.round(len/6.2)),step=len/n;
    const wall=axis(...at((u+U)/2,(v+V)/2),a+Math.atan2(V-v,U-u)/rad);
    // 多边形沿顺时针在平面上排列，外侧为局部负 v。
    for(let j=0;j<=n;j++){
      const q=j*step-len/2;
      wall(q,.48,.78,.83,5.57,tile,.7);
      wall(q,.48,.94,.94,.52,'#a6a8a5',.71);
      if(j===n)continue;
      const m=q+step/2;
      wall(m,1.405,step*.82,.18,3.86,'#516572',1.17);
      for(let r=0;r<3;r++){
        const b=8.01+6.05*r,ww=step*.68;
        wall(m,-.047,ww+.2,.16,3.48,trim,b-.1);
        wall(m,-.16,ww,.11,3.22,'#487087',b);
        wall(m,-.23,ww,.075,.10,'#c2cdd0',b+2.31);
        for(const t of [-1,0,1])wall(m+.25*ww*t,-.231,.096,.08,3.22,'#cbd3d3',b);
        wall(m,-.17,ww+.43,.48,.15,'#dcddd4',b-.17);
      }
    }
  }
  // 墨绿坡檐沿五条边等距退台，细叠瓦和白色檐口。
  shell(1.05,H-.17,.39,'#d6d9cf');
  shell(1.29,H+.18,.33,'#193932');
  const depth=Math.min(3.8,M*.13);
  for(let j=0;j<11;j++)shell(1.27-depth*j/10,H+.51+j*.155,.164,j%3===0?jade:green);
  shell(1.32-depth,H+2.2,.18,'#678176');
  shell(.94-depth,H+2.38,.08,'#d7d4ca');
  // 斜面右侧蓝色幕墙，八列十二行。
  const bottom=6.92,top=24.26,dh=(top-bottom)/12;
  f(mid,.11,gw+.33,.32,top-bottom+.33,'#344a57',bottom-.16);
  const colors=['#135090','#184b80','#205b99','#1d5287','#184575','#2c649b'];
  for(let i=0;i<8;i++)for(let j=0;j<12;j++){
    f(mid+(i-3.5)*gw/8,.286,gw/8-.064,.085,dh-.056,colors[(i*3+j+Math.floor(j/4))%6],bottom+j*dh+.028);
  }
  for(let i=0;i<=8;i++)f(mid+(i-4)*gw/8,.352,.055,.083,top-bottom,'#75919e',bottom);
  for(let j=0;j<=12;j++)f(mid,.346,gw,.088,.055,j%4===0?'#9fb1b9':'#597a93',bottom+j*dh);
  const sx=-F/2+plaque/2+.16;
  f(sx,.225,plaque,.57,17.86,tile,6.67);
  f(sx+plaque/2,.52,.095,.14,17.82,trim,6.68);
  oldInk('图书馆',move(...corner,sx,.55,A),17.99,A,2.0,9.64,'#161d24',true);
  // 入口后退，浅色不锈钢折叠门与小坡檐。
  f(mid,-.66,gw+.42,.21,5.66,'#233740',.74);
  const gate=gw*.94,n=Math.max(8,Math.round(gate/.83)),ds=gate/n;
  for(let j=0;j<=n;j++){
    const q=mid-gate/2+ds*j;
    f(q,-.45,.104,.14,4.56,'#b7c2c2',.78);
    if(j===n)continue;
    for(const t of [-1,1]){
      const bar=new T.BoxGeometry(.066,Math.hypot(ds,2.01),.066).toNonIndexed().rotateZ(t*Math.atan2(ds,2.01));
      stamp(bar,...move(...corner,q+ds/2,-.335,A),3.03,1,1,1,A,'#cbd0cb');
    }
  }
  for(const h of [.79,1.5,4.64,5.22])f(mid,-.39,gate,.14,.103,'#bcc9cb',h);
  for(const s of [-1,1])f(mid+s*(gw/2+.12),-.11,.54,1.17,5.64,tile,.71);
  f(mid,1.04,gw+1.85,3.24,.27,'#c2c7bb',5.43);
  for(let k=0;k<7;k++)f(mid,1.08-.226*k,gw+2.03-.2*k,3.53-.44*k,.176,k%2?jade:green,5.7+.161*k);
  for(let k=0;k<3;k++)f(mid,.63+k*.56,gw+1.06+.36*k,.57,.15,'#b8bab4',.72-k*.15);
  // 转角旁的楼梯塔，高出屋面，三道竖向长窗。
  const tw=Math.min(6.5,M*.18),tz=D-c-tw*.54,tx=-L+tw*.27;
  p(tx,tz,tw,tw,28.35,tile,.68);
  p(tx,tz,tw+.33,tw+.33,.45,trim,29.02);
  p(tx,tz,tw+.08,tw+.08,.15,'#726f68',29.47);
  for(const k of [-1,1]){
    p(tx+k*tw/2,tz,.31,tw,1.04,tile,29.44);
    p(tx,tz+k*tw/2,tw,.31,1.04,tile,29.44);
  }
  p(tx-tw/2-.08,tz,.19,tw*.14,7.75,'#122844',17.21);
  for(let j=0;j<6;j++)for(let s of [-1,1])p(tx-tw/2-.08,tz,.2,tw*(.15+j*.031),.117,'#122844',21.09+s*(3.82+.11*j));
  for(let j=-12;j<=12;j++){
    const bar=new T.BoxGeometry(.087,1.74,.105).toNonIndexed().rotateX(-1.08);
    stamp(bar,...move(...corner,mid+j*gw/23,1.68,A),6.30,1,1,1,A,'#4c7166');
  }

  // B046、B049的两个低翼与后院，A055的白色空中露台。
  function wing(u,v,len,dep,turn,solar){
    const b=axis(...at(u,v),a+turn),h=12.74;
    b(0,0,len,dep,h-.57,tile,.57);
    for(const j of [-1,1]){
      for(let k=0;k<2;k++){
        const floor=1.97+6.04*k;
        for(let i=-1;i<=1;i++){
          const t=i*len*.289;
          b(t,j*(dep/2+.06),len*.205,.21,3.46,blue,floor);
          b(t,j*(dep/2+.19),.12,.10,3.47,trim,floor);
          b(t,j*(dep/2+.21),len*.21,.12,.15,trim,floor+2.38);
        }
      }
      b(0,j*dep/2,len+.62,.34,.84,tile,h);
      b(j*len/2,0,.34,dep,.84,tile,h);
    }
    b(0,0,len-.08,dep-.08,.18,'#686965',h);
    for(let j=0;j<6;j++)b(0,dep/2+.73-.19*j,len+1.2,.28,.18,j%2?green:jade,h-.13+j*.16);
    if(solar){
      b(0,0,len-.4,dep-.4,.18,'#394a5d',h+.92);
      for(let i=-5;i<=5;i++)b(i*len/11,0,.06,dep-.4,.07,'#a5b7bf',h+1.10);
      for(let i=-4;i<=4;i++)b(0,i*dep/9,len-.4,.075,.07,'#acb6bc',h+1.11);
    }
  }
  wing(L+7.85,7.45,16.35,16.35,0,true);
  wing(-9.75,-D-6.45,13.44,15.5,90,false);
  // 退台内侧从底层到四层的开放连廊。
  for(let j=0;j<4;j++){
    const y=.64+6.04*j;
    for(const [u,v,len,rot] of [[1,-11.6,8.75,90],[3.05,-6.06,6.5,45],[11.05,-3.12,13.1,0]]){
      const q=axis(...at(u,v),a+rot);
      q(0,0,len,3.26,.32,tile,y);
      q(0,-1.52,len,.25,1.24,tile,y+.21);
      q(len/2-.19,-1.31,.4,.42,6.05,tile,y);
    }
  }
  // 光伏局部覆盖，楼梯井与另一侧平台保持露天。
  p(3.05,7.3,22.32,11.85,.22,'#324359',27.04);
  for(let i=-6;i<=6;i++)p(3.05+1.73*i,7.3,.074,11.88,.06,'#acb2b3',27.26);
  for(let i=-4;i<=4;i++)p(3.05,7.3+1.39*i,22.31,.07,.058,'#acb2b3',27.27);
}
function oldInk(txt,pt,y,a,w,h,color,vertical=false){
  const c=document.createElement('canvas');c.width=vertical?192:1152;c.height=vertical?960:200;
  const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';g.font='bold 164px KaiTi,STKaiti,serif';g.fillStyle=color;
  Array.from(txt).forEach((t,i)=>g.fillText(t,vertical?96:144+288*i,vertical?160+320*i:102));
  const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;
  const ink=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:m,transparent:true,depthWrite:false,alphaTest:.09}));
  ink.name=txt;ink.position.set(pt[0],y,pt[1]);ink.rotation.y=-a*rad;scene.add(ink);
}
const cliffCrowns=[];
function oldCliff(){
  /* north-cliff-17-27 */
  // 17 远景用于定轮廓与字距，27 近景用于观察红褐岩缝、石栏和分层。尺度依原模型估计。
  layer('一中 · 勤实严活石壁与古树');
  const a=40,pt=(u,v)=>move(363,212,u,v,a),p=axis(363,212,a);
  let state=537;
  const R=()=>((state=state*16807%2147483647)/2147483647);
  const pick=arr=>arr[Math.floor(arr.length*R())];
  const rock=['#95877c','#a69787','#998779','#a38d7d','#8a7b71','#88796e'];
  const granite=['#7d746b','#877f75','#756b63','#87786d','#796f66'];
  const face=(xy,start,end,col)=>{
    const sh=new T.Shape(xy.map(([u,y])=>new T.Vector2(u,y)));
    const geo=new T.ExtrudeGeometry(sh,{depth:end-start,bevelEnabled:false});
    stamp(geo,...pt(0,start),0,1,1,1,a,col);
    geo.dispose();
  };
  // The rear embankment recedes on both sides. The two steps stop before lane one.
  const base=[[-20,-8],[-16,-14],[8,-15],[16,-10],[16,-4],[12,-1.65],[-14,-1.65],[-19,-4.6]];
  shape(base.map(q=>pt(...q)),5.58,'#82776a',.23);
  shape(base.map(q=>pt(...q)),.24,'#526243',5.81);
  for(let j=0;j<2;j++){
    const y=.26+j*.82,v=2.65-.93*j;
    p(-1,v-2,36.2,4,.81,j?'#908477':'#82786c',y);
    for(let t=0;t<12;t++){
      const u=-17.5+t*3;
      p(u,v-.55,2.989,1.16,.77,pick(granite),y);
      p(u,v-.58,2.994,1.32,.077,'#ada396',y+.744);
      for(let k=0;k<6;k++)p(u+R()*2.8-1.4,v+.036,.025+.16*R(),.026,.13+.37*R(),pick(['#786f60','#70675c','#665f55']),y);
    }
  }
  const ledge=[[-19,2.24],[-17.4,2.55],[-16.9,3.2],[-15,3.69],[-14.4,4.4],[-12.4,4.52],
    [-11.9,6.94],[-10.1,7.57],[-9.33,8.28],[-7.55,7.54],[-6.73,7.11],[-6.24,5.96],
    [-4.7,6.21],[-3.75,6.05],[-2.78,6.52],[-.12,6.82],[1.49,6.59],[2.08,7.95],
    [2.68,8.02],[3.1,6.27],[4.9,6.34],[5.42,6.77],[6.82,6.32],[8.12,6.76],[9.72,6.09],
    [11,5.55],[11.76,4.35],[13.72,4.05],[14.35,3.41],[15.5,3.37],[16.97,2.28]];
  const topAt=u=>{
    for(let i=1;i<ledge.length;i++){
      const [x,y]=ledge[i-1],[X,Y]=ledge[i];
      if(u<=X)return y+(Y-y)*(u-x)/(X-x);
    }
    return 2.28;
  };
  // A fine, uneven relief carries the lettering itself. No picture or separate text plane.
  const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=512;
  const cx=canvas.getContext('2d'),sx=2048/36,sy=512/9;
  const field=cx.createImageData(2048,512),buf=field.data;
  const n=new Float32Array(65536);
  for(let i=0;i<n.length;i++)n[i]=R()-.5;
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y),s=x-i,t=y-j;
    const k=((j&255)<<8)+(i&255);
    return (1-t)*((1-s)*n[k]+s*n[(k+1)&65535])+t*((1-s)*n[(k+256)&65535]+s*n[(k+257)&65535]);
  }
  for(let j=0,k=0;j<512;j++)for(let i=0;i<2048;i++){
    const x=i/sx-19,y=9-j/sy,drift=noise(x*.9,y*.64)*.25;
    const q=x+drift,oxide=Math.max(0,1-Math.min(Math.abs(q+8.77),Math.abs(q+6.56)*1.8,
       Math.abs(q+.93)*1.9,Math.abs(q-2.57),Math.abs(q-5.5),Math.abs(q-10.7))/.68);
    const tint=noise(x*.88+13,y*.36)*28+noise(q*3.9,y*1.25)*21+noise(x*13,y*9)*19+
        noise(x*37,y*31)*16+R()*16-8+noise(x*2,y*8)*9;
    const light=153+tint-20*Math.max(0,2.86-y)-Math.max(0,y-5.4)*12;
    buf[k++]=light+16+oxide*9;buf[k++]=light-oxide*27;buf[k++]=light-14-oxide*23;buf[k++]=255;
  }
  cx.putImageData(field,0,0);
  cx.scale(sx,sy);
  function seam(points,width){
    cx.beginPath();for(const [x,y] of points)cx.lineTo(x+19,9-y);
    cx.lineJoin='round';cx.strokeStyle='#533c325a';cx.lineWidth=width;cx.stroke();
    cx.strokeStyle='#422f2bc0';cx.lineWidth=width*.34;cx.stroke();
  }
  for(let i=0;i<124;i++){
    let x=R()*35-18.5,y=1.95+R()*5.3;const pts=[[x,y]],vert=R()>.51;
    for(let j=0;j<2+R()*4;j++){
      x+=vert?.24*(R()-.5):.35*R();y+=vert?-.35*R():.21*(R()-.43);pts.push([x,y]);
    }
    seam(pts,.018+R()*.052);
  }
  for(const s of [[[-12,6.45],[-10,6.48],[-9.14,6.51],[-8.86,6.45],[-8.72,5.14],[-8.87,4.92],[-8.72,3.32]],
    [[-6.28,5.3],[-5.75,5.41],[-4.12,5.48],[-3.82,5.46],[-3.18,5.52]],
    [[-5.39,5.29],[-5.5,4.21],[-5.42,3.67],[-5.55,3.41],[-5.59,2.1]],
    [[1.42,5.57],[1.63,4.63],[1.42,4.34],[1.46,3.46],[1.26,2.14]]])seam(s,.097);
  cx.textAlign='center';cx.textBaseline='middle';
  cx.shadowColor='#503b30b0';cx.shadowOffsetX=1.4;cx.shadowOffsetY=2.2;cx.shadowBlur=2;
  // Draw with a large type size in physical pixels to keep KaiTi strokes smooth.
  cx.setTransform(1,0,0,1,0,0);cx.font='bold 119px KaiTi,STKaiti,FangSong,serif';
  cx.fillStyle='#fffdf0';
  for(const [ch,x,y] of [['勤',-10.45,4.22],['实',-7.35,4.17],['严',-3.24,4.12],['活',-.09,4.23]])
    cx.fillText(ch,(x+19)*sx,(9-y)*sy);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const geo=new T.BufferGeometry(),pos=[],uv=[],idx=[];
  const cols=186,rows=31;
  for(let i=0;i<=cols;i++){
    const u=-19+35.97*i/cols,cap=topAt(u);
    for(let j=0;j<=rows;j++){
      const y=1.76+(cap-1.76)*j/rows;
      const v=.83+.18*noise(u*2.7,y*.91)+.18*noise(u*1.3,y*.53)+.09*noise(u*5,y*4);
      pos.push(u,y,v);uv.push((u+19)/36,y/9);
      if(i<cols&&j<rows){
        const m=i*(rows+1)+j,l=m+rows+1;idx.push(m,l,m+1,m+1,l,l+1);
      }
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);geo.computeVertexNormals();
  const wall=new T.Mesh(geo,new T.MeshStandardMaterial({map:tex,roughness:1}));
  wall.position.set(363,0,212);wall.rotation.y=-a*rad;wall.name='一中 · 勤实严活摩崖题字';
  wall.castShadow=wall.receiveShadow=true;scene.add(wall);
  face([[-19,1.65],[16.97,1.65],...ledge.slice().reverse()],-3.32,.55,'#786b60');
  // Overhanging dark caps, then the fracture stacks on the two shoulders.
  for(const [x,X,y,Y] of [[-12.16,-10.04,6.45,7.45],[-10.09,-8.63,6.51,8.13],[-8.72,-6.66,6.48,7.35],
    [-6.5,-4.54,5.59,6.02],[-4.58,-2.74,5.64,6.1],[-2.84,.89,5.73,6.47],[.89,1.91,5.55,6.52],
    [1.89,2.94,3.2,7.99],[2.94,4.61,4.95,6.25],[4.47,6.75,5.01,6.39],[6.67,8.54,4.61,6.54]]){
    const t=X-x;
    face([[x,y],[X-.08,y+.07],[X,y+(Y-y)*.63],[X-.18*t,Y],[x+.28*t,Y-.09],[x-.06,y+(Y-y)*.73]],
      -.48,1.02+.32*R(),pick(granite));
  }
  for(const [lo,hi] of [[-18.9,-11.73],[3.02,16.78]]){
    for(let row=0;row<5;row++){
      let x=lo;while(x<hi-.16){
        const w=Math.min(hi-x,.4+R()**1.4*1.75),y=1.94+.78*row+.16*R(),h=Math.min(.34+.56*R(),topAt(x+w/2)-y);
        if(h>.23&&R()>.22)face([[x,y+.17],[x+.2*w,y],[x+.97*w,y+.08],[x+w,y+.84*h],[x+w*.68,y+h],[x+.08*w,y+h*.87]],
          .38,.98+.47*R(),pick(row>2?granite:rock));
        x+=w+.028;
      }
    }
  }
  // Fieldstone masonry under the pale balustrade.
  p(4.52,-6.37,13.36,10.25,2.96,'#69635e',5.95);
  p(4.52,-6.37,13.57,10.39,.15,'#928b81',8.89);
  for(let j=0;j<5;j++){
    let x=-2.14;
    while(x<11.08){
      const w=Math.min(11.19-x,.38+.6*R()),y=6.05+j*.565;
      face([[x+.02,y+.13],[x+.25*w,y+.02],[x+w*.88,y+.045],[x+w-.018,y+.31],[x+.8*w,y+.54],[x+w*.21,y+.48],[x,y+.36]],
        -1.5,-1.16+R()*.09,pick(['#8a8580','#ada699','#958d84','#9d9387','#b6afa5']));
      x+=w;
    }
  }
  for(let j=0;j<=7;j++){
    const x=-2.08+1.86*j;
    p(x,-1.38,.216,.27,1.38,'#d5d1c6',9);
    p(x,-1.38,.27,.33,.07,'#b5b1a9',10.33);
    stamp(ball,...pt(x,-1.38),10.47,.135,.146,.126,a,'#dedbce');
    if(j===7)break;
    p(x+.93,-1.39,1.72,.162,.64,'#c6c3bb',9.04);
    p(x+.93,-1.38,1.76,.205,.105,'#e0ddd1',10.07);
    for(const dx of [-.11,0,.11])stamp(ball,...pt(x+.93+dx,-1.39),9.69,.13,.09,dx?.061:.12,a,'#d7d2c4');
  }
  for(let j=0;j<20;j++)p(18,1-j*.62,4.2,.68,.36*(j+1),'#b5afa4',.26);
  p(15,-12.3,10,4,.37,'#bbb7ac',7.2);
  // Recessed six-sided pavilion, with a low skirt and red columns behind the branches.
  const cen=pt(2.54,-7.86);
  disk(...cen,3.44,.26,'#b2aba0',9.01);
  for(let t=0;t<6;t++){
    const b=t*Math.PI/3;
    disk(...pt(2.54+2.88*C(b),-7.86+2.88*S(b)),.145,3.69,'#873e32',9.26);
  }
  for(let j=0;j<10;j++){
    const r=4.16-j*.399;
    shape(Array.from({length:6},(_,t)=>pt(2.54+r*C(t*Math.PI/3),-7.86+r*S(t*Math.PI/3))),.24,
       j===0?'#602f25':j%3?'#34453c':'#46524a',12.9+j*.217);
  }
  disk(...cen,.19,.72,'#51493d',15.03);
  const crownGeo=new T.IcosahedronGeometry(1,0);
  function leaves(u,v,y,r,h,d,col){
    const [x,z]=pt(u,v);
    const size=r>1?.79:1;
    stamp(crownGeo,x,z,y,r*size,d*size,h*size,360*R(),col);
    if(r>1)cliffCrowns.push([x,y,z,r,h,d,col,23]);
    if(typeof leafPositions!=='undefined')leafPositions.push([x,y,z,r*.93,h,d/r]);
  }
  const greens=['#4c7042','#45673d','#537b41','#40623b','#658246'];
  for(const [x,length,count] of [[-15.64,2.33,8],[-13.32,2.49,9],[-6.2,1.04,4],[-3.96,.68,3],
      [1.25,1.04,3],[8.9,1.34,4],[11.1,2.7,9],[13.65,1.68,7]]){
    for(let n=0;n<count;n++){
      const u=x+.35*(n-count*.5),yt=topAt(u)+.42,N=2+Math.floor(R()*length*4.8);
      for(let k=0;k<N;k++){
        const y=yt-k*.218,r=.22+.2*R();
        if(y<2.04||(y<5.44&&u>-11.7&&u<1.13))continue;
        leaves(u+.1*S(k+n),1.29+.09*R(),y,r,.31,.28,pick(greens));
      }
    }
  }
  function branch(q,r,b,tip){
    const A=new T.Vector3(...q),B=new T.Vector3(...r),axis=B.clone().sub(A);
    const g=new T.CylinderGeometry(tip,b,axis.length(),8).toNonIndexed();
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()));
    const mid=A.add(B).multiplyScalar(.5);stamp(g,...pt(mid.x,mid.z),mid.y,1,1,1,a,'#554234');g.dispose();
  }
  // One wide ancient canopy on the left, a lower, darker group on the right.
  for(const [u,v,y,baseY,r,h,tone] of [[-2.9,-8.85,23.8,6,11.45,6.2,1],
    [-8.52,-4.17,16.32,6,7.64,5.46,1],[12.95,-6.05,16.32,6,6.03,6.1,0],
    [17.61,-8.68,19.31,6.4,6.06,5.72,1],[22,-5.41,12.56,.32,5.17,6.12,1]]){
    const bend=[u-.52,baseY+(y-baseY)*.38,v+.23];
    branch([u,baseY-.24,v],bend,r*.082,r*.057);
    branch(bend,[u+.6,y,v-.72],r*.058,r*.023);
    for(let j=0;j<9;j++){
      const b=j*2.4,dx=C(b)*r,dz=S(b)*r*.8,fy=y-h*(.34+.18*R());
      const fork=[u+dx*.34,fy-1.13,v+dz*.34];
      branch(bend,fork,r*.031,r*.021);
      branch(fork,[u+dx*.793,fy+.73,v+dz*.78],r*.023,r*.01);
    }
    for(let j=0;j<54;j++){
      const b=j*2.4,l=j===0?0:R()**.46,sz=.214+.203*R(),cy=(1.17*Math.sqrt(1-l*l)-.66)+.65*(R()-.5);
      const color=tone?pick(['#50763c','#638947','#5b833b','#678c47','#476c37']):pick(['#304d31','#476039','#385438']);
      leaves(u+r*l*C(b),v+r*.75*l*S(b),y+cy*h,sz*r,sz*h*1.39,sz*r*.83,color);
    }
  }
  crownGeo.dispose();
}
oldLibrary(430,240,35,32,13);oldCliff();

// 树德北侧连廊。参照永兴新闻网 12225170 第五、六图和 16290870 第二图，尺寸为估计。

;(()=>{
  layer('树德 · 临场连廊');
  const p=axis(704,560,13),pt=(u,v)=>move(704,560,u,v,13);
  const white='#f4f3ed',tile='#e6e4df',edge='#b65b48',brick='#bb6453',metal='#727d83',glass='#3f545c';
  const levels=[.64,6.69,12.74,18.79];
  // 两段通透的外廊，共五跨。柱距与大屏按现场照片比例近似。
  p(0,28.25,59.8,5.45,.21,'#9a9b95',.43);
  for(const x of [-24,-14.8,-5.6,5.6,14.8,24]){
    p(x,30.14,.82,1.04,18.44,white,.64);
    p(x,26.05,.65,.69,18.26,tile,.64);
    p(x,30.14,.94,1.1,.57,'#a8a69e',.64);
  }
  for(let i=1;i<=3;i++){
    const y=levels[i];
    p(0,28.22,59.85,5.16,.45,white,y-.45);
    p(0,30.43,50.45,.53,.41,tile,y-.82);
    p(0,30.75,49,.1,.21,edge,y-.51);
    if(i===3)break;
    for(const s of [-1,1]){
      const x=s*14.86;
      p(x,30.35,18.55,.48,1.34,white,y);
      p(x,30.35,18.57,.58,.11,tile,y+1.33);
      p(x,30.36,18.55,.13,.11,metal,y+1.77);
      for(let t=-9;t<=9;t++)p(x+t,30.36,.065,.09,.43,metal,y+1.37);
      p(x,26.06,18.42,.22,.97,tile,y);
      p(x,26.06,18.42,.12,.094,metal,y+1.54);
    }
  }
  p(0,28.2,59.6,4.87,.085,'#969992',18.79);
  for(const v of [25.78,30.65])p(0,v,59.8,.26,.58,white,18.81);
  for(let i=0;i<2;i++){
    for(let j=0;j<19;j++){
      const x=(i===0?1:-1)*(j-9)*.534;
      p(x,27.54+i*1.52,.565,1.5,.36,'#c1c1bb',levels[i]+(j+1)*6.05/19-.36);
    }
  }
  p(0,30.36,10.67,.5,1.32,white,6.68);
  p(0,30.72,10.37,.25,1.23,'#24272c',6.78);
  p(0,30.38,10.72,.68,6.42,white,12.62);
  p(0,30.79,10.22,.29,5.83,'#282d32',12.82);
  p(0,30.95,9.93,.054,5.51,'#273640',12.98);
  // 翼楼内侧收口，外侧沿用主体的红色端墙。
  for(const s of [-1,1]){
    const x=27.15*s;
    p(x,28.11,5.57,4.33,30.38,brick,6.53);
    p(x,28.2,5.67,4.61,.48,white,36.91);
    p(x,28.11,5.72,4.57,.41,tile,6.2);
    p(x,29.2,.76,.85,5.68,tile,.61);
    p(24.46*s,30.28,.29,.35,30.45,white,6.51);
    for(let k=1;k<=5;k++){
      const h=2.11+6.05*k;
      p(x,30.35,3.79,.17,3.12,glass,h);
      p(x,30.48,3.97,.29,.14,tile,h-.11);
      p(x,30.47,3.83,.12,.095,'#cbd0cd',h+2.27);
      for(const j of [-1,0,1])p(x+j*.94,30.48,.085,.11,3.16,'#bcc4c0',h);
    }
  }
  // 一层檐口灯笼与二、三层栏板上的校训文字。
  const lantern=new T.SphereGeometry(1,10,6).toNonIndexed();
  for(let i=-12;i<=12;i++){
    const x=1.88*i;
    p(x,30.94,.042,.042,.3,'#a99b78',5.72);
    stamp(lantern,...pt(x,30.94),5.51,.33,.33,.245,13,'#c3392b');
    p(x,30.94,.075,.075,.2,'#daa24e',5.11);
  }
  if(typeof sign==='function'){
    for(const [x,y,text] of [[14.86,7.39,'自 强 不 息　追 求 卓 越'],[14.86,13.44,'用 文 明 语　做 文 明 人']])
      sign(text,...pt(x,30.64),y,13,14.35,1.08,'#a64338',white);
  }
})();

layer('庭院 · 道路');
const pale='#dcd8ca',gray='#a6aaa4',moss='#729667',dark='#496a48';
function way(pts,w,col=gray,y=.24){for(let i=1;i<pts.length;i++)line(...pts[i-1],...pts[i],w,col,.07,y);for(let t of pts.slice(1,-1))disk(...t,w/2,.06,col,y)}
way([[109,264],[264,155],[394,184],[414,260],[540,292],[518,418],[533,466],[790,531],[807,548],[751,790],[523,736],[371,665],[255,594],[167,459],[132,389],[109,264]],16,'#dfdbca',.09);
way([[98,259],[262,145],[399,173]],12,'#888f8b',.16);
way([[165,476],[293,654],[391,706],[759,802],[826,506]],18,'#8b918d',.21);
way([[224,482],[329,536],[529,590],[520,635],[351,591],[348,541],[371,447],[408,275]],11,gray);
way([[336,532],[424,553],[496,574],[530,579],[563,486],[782,540],[780,620],[509,558]],7,gray);
way([[180,457],[220,469],[278,490],[345,479],[363,447]],8,gray);
way([[528,640],[533,707],[702,743],[774,750],[798,645],[799,646]],9,gray);
way([[279,628],[316,619],[385,607],[501,642],[568,725]],12,gray);
way([[416,260],[525,288],[542,310],[510,443],[382,415]],7,gray);
roadStripes.push([[[293,654],[391,706],[610,763]],1.1,'#eee6c9']);
shape([[253,530],[303,537],[348,561],[338,578],[265,581]],.32,'#96ad76',.26);
shape([[379,399],[395,400],[459,416],[449,444],[376,428]],.21,moss,.32);
for(let [x,z,X,Z,n] of [[417,268,526,294,11],[399,429,448,439,5],[400,410,431,419,4],[380,582,409,592,4],[349,180,391,204,6],[280,178,209,207,7],[125,338,145,418,8],[154,448,196,456,5],[584,472,723,502,12],[532,546,516,579,5],[529,565,576,575,6],[701,732,748,742,5],[567,730,605,739,4],[783,679,770,729,5],[404,652,485,674,7],[119,261,185,211,8]])for(let i=0;i<n;i++){let f=i/n;tree(x+(X-x)*f+rand()*6,z+(Z-z)*f+rand()*5,5+rand()*5.8)}
layer('一中 · 校门及拱廊');
// 门楣、侧墙为实景，通行状态和开启宽度为漫游示意。建筑和所有射线、碰撞共用同一组网格。
let arch=axis(399,330,103);
arch(0,0,46,9,6.35,'#d4d4d6',7.86);
arch(0,0,47,10,.8,'#faf1dd',14.21);
for(let i of [-1,1]){
  arch(14.25*i,0,17.5,9,7.46,'#dad9d6',.4);
  arch(14.25*i,4.6,15.5,.45,3.8,'#415963',2.1);
  for(let j=2;j<=5;j++)arch(i*j*3.8,4.9,.29,.5,4.5,'#c1b9a7',2);
  arch(5.58*i,4.81,.44,1.21,6.84,'#e2e1dc',1.08);
  arch(5.44*i,0,.18,9.06,1.48,'#8d8780',1.02);
  arch(5.35*i,0,.12,9,.12,'#736e68',2.5);
  arch(5.32*i,4.85,.15,.53,6.56,'#3d4345',1.32);
  // Partially retracted steel grilles along the wall.
  for(let j=0;j<19;j++)arch(5.22*i,4.42-j*.367,.081,.076,5.42,'#434845',1.29);
  for(let j of [1.36,1.74,4.72,6.50])arch(5.22*i,1.13,.093,6.81,.11,'#686f71',j);
  arch(i*13.98,-4.57,13.4,.48,3.48,'#45565b',2.2);
  arch(i*13.98,-4.82,13.73,.32,.22,'#b1b6af',2.08);
  for(let j=0;j<10;j++)arch(i*(7.65+1.42*j),-4.87,.094,.16,3.52,'#d0d4d3',2.18);
  arch(i*14,-4.86,13,.18,.12,'#d9dddf',4.75)
}
arch(0,4.6,42,.45,3.8,'#415963',8.25);
for(let j=-5;j<=5;j++)arch(j*3.8,4.9,.29,.5,4.5,'#c1b9a7',8.15);
arch(0,0,11,15.58,.87,'#a6a29b',.42);
for(let j=-4;j<=4;j++)for(let k=-6;k<=6;k++)arch(j*1.196,k*1.19,1.173,1.17,.048,Math.abs(j)===4?'#969087':(j+k)%3?'#c5c0b5':'#c1bab0',1.286);
for(let i=0;i<3;i++)arch(0,-7.9-i*.65,11,.75,.23,'#b1aca2',.876-.24*i);
arch(0,4.91,11.23,1.01,.25,'#868d8d',7.8);
arch(0,0,10.98,8.93,.12,'#e8e5d9',7.74);
for(const j of [-2.88,2.88])for(const k of [-2.05,2.05]){
  arch(j,k,2.27,.45,.12,'#878f8e',7.6);
  arch(j,k,2.12,.318,.085,'#fffcec',7.52)
}
for(let j=-4;j<=4;j++)arch(j*4.21,-4.59,3.34,.28,3.1,'#486775',8.61);

let ribbon=new T.Shape();
for(let i=0;i<=48;i++){let u=(i-24)*.7875,y=3.1+8.4*(1-u*u/357.21);i===0?ribbon.moveTo(u,y):ribbon.lineTo(u,y)}
for(let i=48;i>=0;i--){let u=(i-24)*.7875;ribbon.lineTo(u,4.08+8.4*(1-u*u/357.21))}
ribbon.closePath();
const archgeo=new T.ExtrudeGeometry(ribbon,{depth:1.61,bevelEnabled:false});
stamp(archgeo,...move(399,330,0,6.3,103),0,1,1,1,103,'#733634');
for(let s of [-1,1])arch(s*18.9,7.1,1.12,1.55,3.45,'#713833',.5);
let north=axis(467,309,13),south=axis(441,377,13);
north(-63.5,0,1,27.8,36.6,'#ede6d6',.4);south(-50.2,0,1.25,23,30.6,'#efe9da',.44);
for(let s of [-1,1])north(-64.1,s*2.7,.56,2.3,26.5,'#536475',4.7);
// YX_GATE_FROM_PITCH_LEFT 5 m
let gate=axis(271.26588,588.98806,53);

// 正门双扇内开。门外 v 为正，绕两侧铰轴各旋转 90°，略让开外凸柱脚。
function openGatePose(u,v,s=Math.sign(u)){
 return [...move(271.26588,588.98806,s*(10.70-v),s*u-10.925,53),53+s*90];
}
function openGateBox(u,v,w,d,h,col,y){
 for(const s of [-1,1]){
   const lo=Math.max(0,s*u-w/2),hi=s*u+w/2;
   if(hi-lo<.00001)continue;
   const [x,z,a]=openGatePose(s*(lo+hi)/2,v,s);
   box(x,z,hi-lo,d,h,col,a,y);
 }
}
function openGateOval(u,v,y,w,d,h,col){
 for(const s of (Math.abs(u)<1e-5?[-1,1]:[Math.sign(u)])){
   const [x,z,a]=openGatePose(u,v,s);
   stamp(ball,x,z,y,w,d,h,a,col);
 }
}

{
 const oldGatePreviousPart=active;
 layer('一中 · 白石三开间门楼');
 const xy=(u,v)=>move(271.26588,588.98806,u,v,53), stone='#eeece5',shade='#bcbdb7',iron='#23282b',jade='#1a433d',gold='#ddac49';
 const oval=(u,v,y,w,d,h,c)=>stamp(ball,...xy(u,v),y,w,d,h,53,c);
 // 曲面瓦垄和翼角沿前后坡分别放样，每条瓦垄均有独立顶面和侧面。
 function tileRoof(cx,half,run,base,rise,N){
   const g=new T.BufferGeometry(), verts=[],cols=[];
   function face(a,b,c,d,col,rev){
    const k=paint(col);
    for(const v of rev?[a,d,c,a,c,b]:[a,b,c,a,c,d]){verts.push(...v);cols.push(k.r,k.g,k.b)}
   }
   for(const s of [-1,1]){
    function pt(x,t,dy=0){
     const tip=cx*x<0?0:Math.pow(Math.abs(x),10);
     return [cx+x*half*(.875+.125*t),base+rise*(1-t)**1.52+tip*(.32+1.08*t*t)+dy,s*run*t]
    }
    for(let j=0;j<9;j++){
     const t=j/9,b=(j+1)/9;
     for(let i=0;i<N;i++){
      let u=-1+2*i/N,v=-1+(2*i+2)/N,m=(u+v)*.5,l=m-.20*(v-u),r=m+.20*(v-u);
      const fs=[[u,0],[l,0],[m,.19],[r,0],[v,0]];
      for(let h=0;h<4;h++){
       let [x,y]=fs[h],[X,Y]=fs[h+1];
       face(pt(x,t,y),pt(X,t,Y),pt(X,b,Y),pt(x,b,y),[jade,'#416f64','#305449','#234e47'][h],s>0);
      }
      face(pt(u,t,-.27),pt(v,t,-.27),pt(v,b,-.27),pt(u,b,-.27),'#414540',s<0);
      if(j===8){
       face(pt(u,1),pt(v,1),pt(v,1,-.28),pt(u,1,-.28),'#29483d',s>0);
       oval(cx+m*half,s*run,pt(m,1)[1]+.008,.22,.18,.21,'#305047');
      }
     }
     for(let a of [-1,1]){
      if(cx*a<0)continue;
      let x=a*.966, y=a;
      face(pt(x,t,.49),pt(y,t,.49),pt(y,b,.49),pt(x,b,.49),'#467266',a*s>0);
      face(pt(y,t,-.32),pt(y,b,-.32),pt(y,b,.49),pt(y,t,.49),jade,a*s>0);
      face(pt(x,t,0),pt(x,b,0),pt(x,b,.49),pt(x,t,.49),jade,a*s<0);
     }
    }
   }
   g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();
   const start=active.c.length;stamp(g,271.26588,588.98806,0,1,1,1,53,jade);
   for(let i=0;i<cols.length;i++)active.c[start+i]=cols[i];
   gate(cx,0,half*1.77,.66,.73,jade,base+rise-.17);
   gate(cx,0,half*1.79,.74,.13,'#52766b',base+rise+.38);
   for(let a of [-1,1]){
    if(cx*a<0)continue;
    for(let i=0;i<5;i++)oval(cx+a*half*(.855+i*.009),0,base+rise+.46+i*.2,.4-i*.04,.39-i*.035,.32,jade);
    for(let s of [-1,1]){
     gate(cx,s*(run-.38),half*1.84,.42,.43,stone,base-.62);
     for(let i=0;i<3;i++)oval(cx+a*(half-.22+i*.09),s*(run-.22),base+1.39+i*.24,.3,.31,.34,jade);
    }
   }
 }
 for(let s of [-1,1]){
  for(let c of [13,26]){
   const H=c===13?23.55:15.35,u=c*s,w=c===13?3.04:2.67;
   gate(u,0,w,4.2,H-.45,stone,.45);
   for(let i=0;i<3;i++)gate(u,0,w+1.04-.27*i,5.13-.29*i,.44,shade,.39+.44*i);
   for(let i=1;i<8;i++)gate(u,0,w+.03,4.23,.048,'#c3c1b9',i*1.74);
   gate(u,0,w+.8,4.73,.63,stone,13.76);
   gate(u,0,w+.36,4.57,.47,shade,14.38);
   if(c===26){
    gate(u,2.16,1.82,.14,10.83,gold,2.58);gate(u,2.26,1.62,.12,10.62,'#b42c20',2.69);
    for(let i=0;i<10;i++){gate(u,2.34,.72,.09,.13,gold,3.12+i);gate(u,2.34,.15,.09,.65,gold,2.9+i)}
   }
  }
  gate(s*20,0,16.4,6.2,1.7,stone,14.83);
  gate(s*20,0,16.9,7.3,.39,shade,16.46);
  for(let k=0;k<3;k++)for(let a of [-1,1])gate(s*19.55+a*(5.34-k*.39),0,2.46+.73*k,5.7,.43,stone,13.62+.43*k);
  tileRoof(s*25.06,11.79,6.35,17.08,5.02,25);
 }
 gate(13,2.27,1.93,.3,10.9,'#252b28',1.5);
 gate(0,0,24,4.36,1,'#312e30',16.25);
 gate(0,0,28,6.35,5.33,stone,17.2);
 gate(0,0,27.86,5.4,2.21,stone,22.56);
 gate(0,0,30.1,7.41,.67,shade,22.51);
 for(let a of [-1,1]){
  for(let j=0;j<3;j++)gate(a*(12.38-.51*j),0,3.4+1.02*j,5.04,.53,stone,15.75+.53*j);
  for(let i=0;i<8;i++){
   let x=(i-3.5)*3.08;
   gate(x,a*3.21,2.04,.15,1.48,'#253738',19.19);
   for(let h=-1;h<=1;h++)gate(x+h*.51,a*3.3,.071,.1,1.44,'#475453',19.2);
   gate(x,a*3.3,2,.1,.069,'#58625e',19.92);
  }
 }
 tileRoof(0,21.22,8.32,23.63,5.12,47);
 layer('一中 · 灯笼、铁艺与门前石狮');
 for(let s of [-1,1]){
  for(let i of [4.42,19.74]){
   let u=s*i, y=i<10?13.87:12.67;
   disk(...xy(u,.8),.065,2.78,iron,y);
   oval(u,.8,y,1.69,1.48,1.17,'#bd241d');
   for(let j=-2;j<=2;j++)oval(u+j*.43,.8,y,.64,1.55-.102*j*j,1.16-.083*j*j,'#df3628');
   for(let k of [-1,1])disk(...xy(u,.8),.5,.22,gold,y+k*1.09-.11);
   disk(...xy(u,.8),.082,.56,'#b21a19',y-1.74);
  }
  let u=s*13;
  for(let k=0;k<3;k++)gate(u,5.1,2.98-k*.21,3.02-k*.2,.58,k===1?'#999c93':'#bebfb4',.5+k*.58);
  oval(u,4.93,3.29,1.03,.81,1.26,'#a5a69c');
  for(let j of [-1,1]){
   oval(u+j*.56,5.48,3.06,.34,.42,.87,'#bbbcb4');
   oval(u+j*.58,5.86,2.5,.43,.5,.29,'#bebfb6');
  }
  for(let j=0;j<9;j++)oval(u+Math.cos(j*.698)*.85,5.06,4.65+Math.sin(j*.698)*.83,.42,.51,.44,'#a7a99e');
  oval(u,5.35,4.62,1,.89,.91,'#cbccc1');
  oval(u,6,4.45,.68,.48,.42,'#b3b4aa');
  for(let j of [-1,1])oval(u+j*.4,6.13,4.88,.13,.1,.1,'#54564c');

 }
 function barrier(cx,w,ht,N){
  const place=cx===0?openGateBox:gate;
  const ornament=cx===0?openGateOval:oval;
  const cap=x=>ht-1.96*Math.sin((x-cx)/w*3.14159)**2;
  for(let x of [cx-w/2,cx+w/2]){
   place(x,0,.53,.64,ht-1.15,iron,.45);
   ornament(x,0,ht-.58,.32,.32,.35,iron);
  }
  for(let j=0;j<=N;j++){
   let x=cx-w/2+w*j/N, h=cap(x);
   place(x,0,.099,.2,h-.42,iron,.55);
   place(x,0,w/N+.06,.19,.17,iron,h);
   if(j%2===0){
    ornament(x,0,h+.23,.134,.145,.26,iron);
    if(j>0&&j<N)for(let a of [-1,1])for(let k=0;k<5;k++){
     const t=k*Math.PI/4;
     place(x+a*.25*Math.sin(t),0,.12,.18,.24,iron,ht-4.13+.43*Math.cos(t));
    }
   }
  }
  for(let y of [.63,1.13,3.36,3.77,5.69])place(cx,0,w,.24,.15,iron,y);
  place(cx,0,.31,.25,ht-.46,iron,.49);
  place(cx,.16,w*.26,.18,.79,iron,3.12);
 }
 barrier(0,21.85,10.48,36);
 for(let s of [-1,1])barrier(s*19.49,9.68,8.56,18);
 active=oldGatePreviousPart;
}

for(let i of [-1,0,1])disk(...move(320,567,i*6,-5,18),.24,19-Math.abs(i), '#d5d8d6',.4);
layer('树德 · 圆顶及北院');
for(let s of [-1,1])for(let i=0;i<6;i++){
 let pn=axis(...(s===-1?[664,568]:[742,586]),103);
 pn(19.32,0,1.6,18,5.91,'#ba6049',.8+i*6.05);pn(20.17,0,.22,14,2.68,'#546975',2.4+i*6.05);
 for(let j=-2;j<=2;j++)pn(20.35,j*2.5,.24,.29,2.72,'#dbc7b5',2.4+i*6.05)
}
let west=axis(620,699,13);
for(let s of [-1,1]){
 if(s===1)for(let t of [-1,1]){
  for(let i=-1;i<=1;i++)west(-83.25,t*7.4+i*3.36,.6,.57,12.6,'#5574a2',24.9);
  for(let i=0;i<=2;i++)west(-83.25,t*7.4,.6,7.3,.75,'#5574a2',24.73+i*6.05)
 }
 for(let i=0;i<3;i++)west(s*83.2,0,.43,23,.39,'#ac614b',7+i*6.08);
 for(let i=0;i<4;i++)disk(...move(620,699,s*(14+17*i),-5,13),1.79,3,'#cdcfce',39);
}
let mainGate=axis(789,652,-77);
mainGate(0,0,50,5.5,3.7,'#53463e',10.9);
for(let i of [-1,1]){mainGate(i*21,0,7,6,11,'#b9c3c3',.4);mainGate(i*18,0,1,6.4,11,'#d9dfdd',.4)}
for(let i=-8;i<=8;i++)mainGate(i*2,0,.23,.6,3.9,'#798587',.36);
for(let j=-3;j<=3;j++)mainGate(j*4.2,2,.72,.8,.2,'#f9e5b0',10.7);
function sign(txt,x,z,y,a,w,h,ink,bg,vertical=false){
 const c=document.createElement('canvas');c.width=vertical?90:1024;c.height=vertical?1060:145;
 const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='bold '+(vertical?79:116)+'px KaiTi, Microsoft YaHei, sans-serif';
 if(vertical)Array.from(txt).forEach((ch,i)=>ctx.fillText(ch,45,(i+.5)*c.height/txt.length,86));else ctx.fillText(txt,512,75,996);
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
 let mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));mesh.rotation.y=-a*rad;mesh.position.set(x,y,z);scene.add(mesh)
}
sign('湖南省永兴县第一中学',...move(271.26588,588.98806,13,2.5,53),7.31,53,1.48,10.28,'#ffd17a','#25261f',true);
sign('永兴县树德中学',...move(789,652,0,2.89,-77),12.82,-77,33,3.45,'#ff6a47','#321c29');

layer('树德 · 前庭与门廊');
for(let side of [-1,1]){
 mainGate(21*side,3.2,2.3,.43,9.5,'#9e372b',1.35);
 mainGate(21*side,3.32,.44,.21,8.5,'#d6af5e',1.85);
 disk(...move(789,652,side*18,6,-77),1.52,2.28,'#aaa59b',.41);
 stamp(new T.SphereGeometry(1,14,8).toNonIndexed(),...move(789,652,side*18,6,-77),3.68,1.38,1.38,1.38,0,'#bbb4a6');
}
for(let k=-16;k<=16;k++) mainGate(k,0,.4,.42,6.9-.006*k*k,'#433f38',.33);
for(let i=0;i<7;i++){
 let q=axis(620,699,13);q((i-3)*20.6,6,7,7,2,'#eee9df',38.92);
 q((i-3)*20.6,6,7.8,7.4,.34,'#fefcf5',40.8)
}
for(let j=0;j<7;j++){let a=axis(522,630,13);a(-5,-20+j*5,2,.65,3.4,'#9f9e8f',.6)}
for(let x of [-1,1]){
 let p=paintAxis(622,630,13);
 for(let i of [-1,1])p(x*35,i*11,13,.26,'#f4f0d5');
 p(x*35,0,.28,22,'#f4f0d5');
}

layer('一中 · 进校步道');
way([[257.26588,599.98806],[271.26588,588.98806],[294.26588,571.98806],[329,539]],17,'#d5cabb',.7);
roadStripes.push([[[255.26588,596.98806],[268.26588,586.98806],[290.26588,567.98806],[325,535]],.6,'#eae4d6']);
roadStripes.push([[[260.26588,607.98806],[277.26588,595.98806],[300.26588,577.98806],[334,546]],.6,'#eae4d6']);


;(()=>{
  // A050、B081、B084、B088 估计的宿舍、停车场及庭园。
  layer('一中 · 南侧粉墙楼');
  const p=axis(459,646,14),pink='#e7bfbb',light='#f8ded5',glass='#536270';
  p(0,0,99,20,41.8,pink,.5);
  p(0,0,99.8,20.8,.68,light,42.29);
  p(0,0,98.6,19.6,.25,'#776e69',42.98);
  p(0,-11,100,3,.6,light,6.28);
  for(let i=-2;i<=2;i++){
    const x=18*i;
    p(x,-10.33,16.6,.8,35.5,light,6.81);
    for(let k=0;k<7;k++){
      for(const h of [-5,0,5]){
        p(x+h,-10.8,4.13,.2,3.26,glass,1.96+6*k);
        p(x+h,-10.96,.16,.16,3.27,light,1.96+6*k);
        p(x+h,-10.96,4.14,.16,.13,light,4.36+6*k);
      }
      p(x,10,12,.3,3.1,glass,1.98+k*6);
    }
    // 五道浅弧粉白女儿墙和内退的枣红色屋面
    for(let j=-8;j<=8;j++){
      const u=j*1.04,h=3.58-.039*u*u;
      p(x+u,-4.53,1.052,11.06,h+.2,j<0?'#ab6064':'#be8b81',42.89);
      p(x+u,-10.27,1.055,.67,h+.61,light,42.37);
    }
  }
  for(let s of [-1,1]){
    p(s*47.21,-10.32,4.65,1.07,36,light,6.69);
    for(let k=0;k<7;k++){
      for(let t of [-6,-3,3,6])p(s*49.56,t,1,1.65,3.32,glass,2+k*6);
      p(s*49.56,0,.66,3.17,4.37,'#584b48',1.04+k*6);
      p(s*49.68,0,1.2,3.7,1.14,light,1.04+k*6);
      if(k) p(s*47.2,-10.91,1.38,.27,1.61,glass,2.65+6*k);
    }
  }
  layer('一中 · 校门旁五层楼');
  const b=axis(323,592,-6);
  b(0,0,55,15,30.3,'#f0ede3',.5);
  b(0,0,56.1,16.2,.78,'#d9d6cf',30.79);
  b(0,0,54.4,14.3,.3,'#827e79',31.58);
  for(let s of [-1,1])for(let k=0;k<5;k++)for(let j=-5;j<=5;j++){
    const x=j*4.82,y=2.05+6.04*k;
    b(x,s*7.56,j===-1?1.67:3.43,.21,3.24,'#537077',y);
    b(x,s*7.71,.14,.15,3.29,light,y);
    b(x,s*7.71,3.53,.15,.14,light,y+2.21);
  }
  b(-5,-9,38,3.4,.5,'#458585',5.91);
  layer('一中 · 南面车位');
  const lot=axis(360,620,13);
  lot(0,0,76,29,.32,'#989b9d',.25);
  for(let i=-6;i<=6;i++){
    lot(i*4.65,0,.15,17,.079,'#ecebe1',.59);
    if(i<6&&(i+11)%4!==0){
      const x=i*4.65+2.32,v=i%3?4:-4;
      lot(x,v,3.16,6.76,1.29,['#34475b','#e0e1db','#716f70','#f2eee8'][(i+8)%4],.72);
      lot(x,v,2.84,3.61,.92,'#425057',2.01);
    }
  }
  lot(0,0,56,.14,.075,'#f3efe0',.59);
  layer('一中 · 南园');
  const g=axis(445,588,13),at=(u,v)=>move(445,588,u,v,13);
  g(0,0,161,2.71,.14,'#eee7d9',.75);
  for(const v of [-1,1])g(39,10*v,2.92,19.8,.15,'#eee7d9',.74);
  for(const v of [-1,1])for(let i=0;i<17;i++){
    const u=i*9-73;if(Math.abs(u-39)<15)continue;
    tree(...at(u,v*(13+2*S(i*2))),2.9+(i%4)*.56);
    // Keep the clipped hedges and stone entrances of the two detailed garden beds clear.
    if(u<-17||u>21&&u<51)
      stamp(ball,...at(u+2,v*6),1.61,2.45,2,1.77,13,i%3?'#66884b':'#8da561');
  }
})();

;{
 // B078、B081、B084。东端红色转角，西段退台避让三层连廊。u 沿操场长轴。
 const p=axis(613,538,13),xy=(u,v)=>move(613,538,u,v,13);
 const wall='#ebe9e8',red='#bf574c',glass='#546879',roof='#928e84',white='#f6f5ed';
 layer('树德 · 长楼与观测圆顶');
 p(-24.5,1,89,26,36.3,wall,.55);
 p(23.5,-2.5,7,19,36.3,wall,.55);
 disk(...xy(20,7),7.65,36.3,wall,.55);
 p(-1,-17,56,10,36.3,wall,.55);
 p(-24.5,1,90,27,.67,white,36.85);
 p(-24.5,1,88.8,25.6,.29,roof,37.53);
 p(23.5,-2.5,7.8,19,.67,white,36.85);
 p(23.5,-2.5,7.2,18.9,.28,roof,37.53);
 disk(...xy(20,7),7.74,.92,roof,36.85);
 p(-1,-17,57,10.3,.67,white,36.85);
 p(-1,-17,55.8,9.6,.29,roof,37.53);
 for(let u=-66;u<27;u+=9)p(u,u<-29?1:-4,.62,u<-29?25:35,.12,'#777365',37.85);
 for(let v of [-17,-7,3,11])p(v<-12?-1:-21,v,v<-12?55:94,.5,.14,'#aaa394',37.84);
 p(-56,1,9,9,3.35,white,37.82);p(-56,1,9.5,9.5,.56,'#91cccc',41.18);
 for(let j=0;j<6;j++){
   const y=j*6.05+.7;
   p(-24,14.1,88,.45,3.72,glass,y+1.55);
   p(-24,14.34,88,.18,.18,white,y+4.1);
   p(-24,14.3,89,.53,.44,'#c4c7c8',y+1.13);
   for(let i=0;i<=21;i++){
     let u=-68+4.17*i;
     p(u,14.35,i%3?.28:1.55,.48,4.8,white,y+1.1);
     if(i%4===1){
       p(u-.82,14.72,1.55,1.1,1.15,'#c3c5c1',y+.96);
       p(u-.82,15.29,1.13,.09,.67,'#8a9497',y+1.28);
     }
     p(u,u<-29?-12:-22,2.56,.45,3.4,glass,y+1.72);
   }
   for(let v of [-7,-2,3,8])p(-69.1,v,.28,3.1,3.42,glass,y+1.74);
   for(let v of [-7,-2,3])p(27.43,v,.25,3.1,3.2,glass,y+1.74);
 }
 // 红色东立面在南端转圆，圆弧中心与观测台相邻。
 p(27.1,-1.75,.52,17.5,36.5,red,.51);
 for(let j=0;j<6;j++)for(let v of [-7,-2,3])p(27.48,v,.27,3,3.24,glass,2.35+6.05*j);
 for(let i=0;i<9;i++){
   let a=(i+.5)*10,r=a*rad;
   let q=axis(...xy(20+8*C(r),7+8*S(r)),13+a);
   q(0,0,1.12,1.55,37.23,red,.55);
   for(let k=1;k<6;k++)q(.62,0,.22,1.55,1.44,glass,2.59+6.05*k);
   q(.5,0,.48,1.62,.5,white,37.67);
 }
 const [cx,cz]=xy(18.2,5.1);
 disk(cx,cz,7.33,2.59,white,37.83);
 disk(cx,cz,7.56,.69,'#5c5b60',40.42);
 stamp(new T.SphereGeometry(1,32,12,0,Math.PI*2,0,Math.PI/2).toNonIndexed(),cx,cz,41.1,7.32,7.32,7.1,0,'#d1cdca');
 const slit=new T.SphereGeometry(1,5,22,1.432,.274,0,Math.PI/2).toNonIndexed();
 for(let a of [38,218])stamp(slit,cx,cz,41.1,7.38,7.42,7.17,a,'#86584c');
 layer('树德 · 蓝色运动区与沿场树列');
 p(-27,25.3,80,20,.36,'#527888',.48);
 for(let u of [-47,-7]){
   for(let v of [-1,1]){
     p(u,25.3+v*8.9,38,.22,.08,'#becfcf',.86);
     p(u+v*19,25.3,.22,18,.08,'#becfcf',.86);
   }
   p(u,25.3,.22,18,.08,'#cadada',.86);
 }
 p(-26,38.1,84,3.3,.35,'#687c56',.48);
 for(let n=0;n<9;n++){
   const [x,z]=xy(-64+n*9.55,38.1);
   plant(x,z,4.65,.58+.36*S(n),.55+.22*C(n)); continue; disk(x,z,.45,6.55,'#725c4b',.66);
   stamp(ball,x,z,8.6,5.22,4.08,5.1,19*n,['#5c8c45','#598043','#75984a'][n%3]);
   stamp(ball,x-1,z,11,3.91,3.7,4.3,26*n,'#7d9e50');
 }
}

;{
 // A054 朝东看内院。以植床、圆池及四个独立种植钵定位；雕塑为轮廓估计。
 layer('一中 · 内院花池与雕塑');
 const xy=(u,v)=>move(448,341,u,v,13),p=axis(448,341,13);
 const white='#e4e0d5',bark='#75593e',iv='#d6cbbe',leaf='#456540';
 p(0,0,84,36,.2,'#c9bfb4',.32);
 for(let j=-6;j<=6;j++)p(j*6.16,0,.085,35,.027,'#b8aea6',.528);
 for(let j=-3;j<=3;j++)p(0,j*5.2,83,.085,.027,'#b8aea6',.528);
 for(let s of [-1,1])for(let t of [-1,1]){
   const u=s*25,v=t*9.35;
   p(u,v,14,10.8,.56,white,.52);
   p(u,v,13.1,10.1,.27,'#75925d',1.09);
   for(let i=-1;i<=1;i++){
     stamp(ball,...xy(u-5.2*s,v+3.35*i),1.95,1.47,1.86,1,7,'#537243');
     stamp(ball,...xy(u+4.4*i,v+4.23*t),2.01,2.61,1.16,1.05,16,leaf);
   }
   stamp(ball,...xy(u+3*s,v+2*t),2.46,2.52,2.41,1.62,21,(s===t)?'#824c47':'#4f7043');
   let [x,z]=xy(7.2*s,12.3*t);
   disk(x,z,2.35,.71,white,.55);disk(x,z,2,.19,'#635943',1.28);
   disk(x,z,.26,2.55,bark,1.45);
   stamp(ball,x,z,4.07,2.02,2.08,2.13,16,leaf);
   stamp(ball,x+.46,z,5,1.41,1.46,1.72,0,'#63844b');
 }
 disk(448,341,9.15,.66,white,.56);
 disk(448,341,8.61,.29,'#729461',1.24);
 for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   stamp(ball,...xy(7*C(a),7*S(a)),2.3,2.25,2,1.67,16,leaf);
 }
 disk(448,341,3.18,1.22,white,1.53);
 disk(448,341,2.68,.76,'#71645d',2.76);
 // 环形造型只表现视频中的青铜色轮廓。
 const ring=new T.TorusGeometry(1,.23,7,24).toNonIndexed();
 stamp(ring,448,341,7.58,2.55,2.41,4.84,103,'#736656');
 stamp(ring,448,341,6.34,1.78,1.67,3.34,58,'#96826c');
}
{
 layer('树德 · 两端羽毛球线');
 const q=paintAxis(622,630,13),lw=.2;
 for(let s of [-1,1]){
   const mark=(u,v,w,d)=>q(55.2*s+u,v,w,d,'#e0edd7');
   for(let t of [-1,1]){
     for(let u of [5.58,4.72])mark(t*u,0,lw,24.58);
     for(let v of [12.22,10.84,3.62])mark(0,t*v,11.22,lw);
     mark(0,t*7.92,lw,8.6);
   }
   mark(0,0,11.22,lw);
 }
 layer('一中 · 三片篮球场红色中圈');
 for(let i=-1;i<=1;i++){
   decal(flatCircle,...move(399,507,i*33,0,14),4.09,4.09,'#b95153',0,sportY,5);
 }
}
{
 layer('一中 · 南弯道草地与外侧车道');
 const xy=(u,v)=>move(296,336,u,v,14),p=axis(296,336,14);
 const ink=paintAxis(296,336,14);
 const segment=(data,c)=>{
   const g=new T.ShapeGeometry(new T.Shape(data.map(a=>new T.Vector2(a[0],-a[1])))).rotateX(-Math.PI/2).toNonIndexed();
   decal(g,296,336,1,1,c,14,sportY,2);
 };
 // 双三角所有顶点均位于内道半径67.52之内。
 for(let s of [-1,1]){
   segment([[0,99],[s*44,99],[s*13,123],[0,110]],'#75a246');
   ink(s*36.5,90,18,10,'#cba18b',2);
   ink(s*36.5,90,16.5,8.5,'#ddbaa1',3);
 }
 const curve=(theta,r)=>xy(r*C(rad*theta),60+r*S(rad*theta));
 function ribbonRoad(r1,r2,y,col){
   const pts=[];
   for(let a=11;a<=171;a+=2)pts.push(curve(a,r1));
   for(let a=171;a>=11;a-=2)pts.push(curve(a,r2));
   shape(pts,.057,col,y);
 }
 ribbonRoad(80.9,94.3,.407,'#747b85');
 for(const [r,w] of [[81.25,.5],[93.8,.4]])
   roadStripes.push([Array.from({length:81},(_,i)=>curve(11+i*2,r)),w,'#deded7']);
 for(let a=15;a<=162;a+=7){
   const [x,z]=curve(a,82.52),r=a<60?3.35:a<90?5.23:7.3;if(a>67&&a<86)continue;if(a>=60)plant(x,z,r,.51,.46+.24*C(a));
   if(isWalkTree(x,z))layer('旧校道 · 附加树干');
   disk(x,z,.46,7.86,'#6c5946',.56);
   if(isWalkTree(x,z))layer('一中 · 南弯道草地与外侧车道');
 }
 layer('一中 · 三角树池与沥青路口');
 shape([[253,491],[280,477],[332,470],[347,473],[330,540],[325,542],[278,517]],.086,'#747b85',.472);
 shape([[282,493],[286,490],[331,483],[334,487],[322,526],[318,527]],.28,'#e0ddd5',.58);
 disk(309,507,9.12,.35,'#7b9658',.86);
 layer('旧校道 · 附加树干');
 disk(309,507,1.04,9.5,'#695845',1.18);
 layer('一中 · 三角树池与沥青路口');
 plant(309,507,10.42,.87,.52);for(let j=0;j<0;j++){
   const a=j*2.4,r=j<7?6.6:2.85;
   stamp(ball,309+r*C(a),507+r*S(a),11+j*.91,7.75,7.91,7.94,31*j,['#547938','#688942','#759744','#638543'][j%4]);
 }
}

;{
 // 2018 年县一中照片 02，左为跑道，右为篮球场西北角及三层走廊。
 const prev=active,p=axis(296,336,14),xy=(u,v)=>move(296,336,u,v,14);
 const white='#ecede7',green='#285c49',asphalt='#646b71',curb='#acada6',steel='#626f70';
 const arc=(a,r=81.13)=>[r*C(a*rad),60+r*S(a*rad)];
 const poly=(ls,h,col,y)=>shape(ls.map(u=>xy(...u)),h,col,y);
 function link(points,w){roadStripes.push([points.map(a=>xy(...a)),w,white])}
 layer('一中 · 东校道及球场岔路');
 p(86.94,-6,11.94,132,.14,asphalt,.436);
 const rim=[[81,60]],outer=[[92.91,60],[92.91,89],[95,91],[103,92],[138,92],[138,106],[92.3,106],[89.4,106.4],[86.4,108.4],[85.1,111.1],[85.1,172],[73.6,172],[73.6,137],[71,133],[54,136],[47,138]];
 for(let a=2;a<=56;a+=2)rim.push(arc(a,81));
 poly([...outer,...rim.slice().reverse()],.15,asphalt,.433);
 p(139,98.92,102,12.7,.055,asphalt,.608);
 link([[82.99,-72],[82.99,60],...Array.from({length:29},(_,i)=>arc(2*i+2,82.99))],.21);
 for(const [a,b] of [[-72,-42],[-21,7],[16,54],[66,87]])link([[91.35,a],[91.35,b]],.19);
 link([[91.35,87],[91.75,89.64],[93,91.15],[95.8,92.88],[172,92.88]],.21);
 link([[172,104.44],[91.5,104.44],[88,105.26],[85.86,106.86],[84.32,110.38],[84.32,170]],.215);
 link([[74.55,170],[74.55,136.8],[73.57,134.35],[70.2,132.43],[67.22,132.4],[50.7,138.2]],.21);
 layer('一中 · 2018绿白圆管护栏');
 // 圆管用六边形截面，开口留在门厅和弯道入口。
 const tube=new T.CylinderGeometry(1,1,1,6,1,true).toNonIndexed();
 const upright=(q,y,h,r,c)=>stamp(tube,...xy(...q),y+h/2,r,r,h,14,c);
 function rail(a,b){
   const [x,z]=xy(...a),[X,Z]=xy(...b);
   line(x,z,X,Z,.46,curb,.31,.57);
   const mid=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
   const rod=(t,r,y,h,c)=>line(...xy(...mid(t)),...xy(...mid(r)),h,c,h,y);
   rod(.036,.964,1.056,.103,green);
   rod(.036,.964,2.84,.114,white);
   for(let j=0;j<=11;j++){
     const t=.037+j*.926/11,edge=j===0||j===11;
     const q=mid(t),y=edge?.85:1.11,r=edge?.067:.045;
     upright(q,y,1.98-y,r,green);upright(q,1.98,.91,r,white);
   }
 }
 for(const [a,b,n] of [[-71,-54,4],[-51,-38,3],[-24,-5,4],[-2,12,3],[16,34,4],[38,60,5]])
   for(let i=0;i<n;i++)rail([81.19,a+i*(b-a)/n],[81.19,a+(i+1)*(b-a)/n]);
 layer('旧校道 · 弧段护栏');
 for(let i=0;i<22;i++)if(i!==12)rail(arc(i*3),arc(i*3+3));
 layer('一中 · 2018绿白圆管护栏');
 const wash=(q,r)=>upright(q,.58,2.09,r,'#d5d4c9');
 const fork=new T.CylinderGeometry(.12,.26,5,6,1,true).toNonIndexed().rotateZ(-.55);
 function leaves(q,k){
   for(let j=0;j<3;j++){
     const a=k*31+j*120,c=C(a*rad),s=S(a*rad),u=q[0]+c*1.31,v=q[1]+s*1.31;
     stamp(fork,...xy(u,v),5.33+j*.72,1,1,1,a+14,'#68533f');
     for(let i=0;i<4;i++)stamp(ball,...xy(u+c*(1.35+i*.49)+s*S(i*4),v+s*(1.35+i*.49)-c*S(i*4)),7.56+j*.78+i*.93,2.45,2.22,2.36,a+i*41,['#466544','#527443','#628342','#74954c'][i]);
   }
 }
 for(let a=15;a<=162;a+=7)if(a<=67||a>=86){
   if(isWalkTree(...xy(...arc(a,82.52))))layer('旧校道 · 附加树干');
   wash(arc(a,82.52),.556);layer('一中 · 2018绿白圆管护栏');
 }
 for(let a=15;a<60;a+=7)plant(...xy(...arc(a,82.52)),5.7+.58*C(a),.6,.5+.22*S(a));
 for(const v of [-57,-49,-40,-20,-6,9,20,32,43,54,65,74]){
   const q=[82.06,v],x=xy(...q);
   if(isWalkTree(...x))layer('旧校道 · 附加树干');
   upright(q,.59,v===-40||v===-20?5.2:7.76,.342,'#68533f');wash(q,.511);layer('一中 · 2018绿白圆管护栏');
   // 拱廊前两株树低于两侧林带，保留门厅和拱券的视线。
   const byEntry=v===-40||v===-20;
   plant(...x,byEntry?2.58:v===-49||v===-57||v===-6||v===9?3.42:4.78+.82*S(.3*v),.74,.35+.224*C(v));
 }
 layer('一中 · 三层楼西端和宣传栏路口');
 const q=axis(399,507,14),at=(u,v)=>move(399,507,u,v,14);
 // 西端实墙及一楼红边公告窗口，走廊末跨通透。
 q(-49.13,-63.1,.28,16.99,18.14,'#efece5',.56);
 for(const t of [2.12,4.95])q(-49.44,-63.07,.41,14.2,.18,'#954e49',t);
 q(-49.37,-63.07,.23,14,2.7,'#e3e2db',2.21);
 for(let i=-3;i<=3;i++)q(-49.51,-63.07+2*i,.18,.088,2.79,'#99564b',2.21);
 q(-49.48,-63.07,.48,14.53,.22,steel,5.17);
 // 西端落水管、卡箍和重刷的墙裙按旧楼常见构造估排。
 for(const v of [-70.91,-55.19]){
   const [X,Z]=at(-49.52,v);
   disk(X,Z,.116,17.65,'#c0bdb0',1.02);
   for(const h of [1.74,4.38,7.44,10.13,13.43,16.08,18.33]){
     disk(X,Z,.144,.112,'#837768',h);
     q(-49.36,v,.34,.087,.081,'#736b62',h);
   }
   disk(X,Z,.16,.45,'#b5b1a9',18.32);
   q(-49.64,v,.46,.25,.26,'#a8a697',.97);
   q(-49.88,v,.032,.17,.146,'#474c47',1.01);
   q(-49.82,v,.94,.68,.078,'#575d58',.78);
   for(let f=-2;f<=2;f++)q(-49.83,v+.117*f,.79,.048,.035,'#92928c',.86);
 }
 for(let i=0;i<34;i++){
   q(-49.29,-71.33+.499*i,.071,.489,.51,i%7===0?'#908f84':'#a6a398',.83);
 }
 q(-49.34,-63.1,.094,16.99,.09,'#817c75',1.34);
 for(let j=0;j<3;j++){
   const y=.58+6.05*j;
   q(-47.32,-54.18,1.92,.21,4.43,'#40524e',y+.47);
   q(-47.32,-54.01,1.62,.12,.74,'#283a39',y+3.94);
   q(-47.32,-53.96,.092,.1,3.74,steel,y+.46);
   q(-47.32,-54.05,1.62,.16,.57,'#715446',y+5.12);
   if(j){
     q(-49.16,-52.53,.54,4.36,1.82,white,y+.35);
     q(-49.16,-52.53,.64,4.44,.12,curb,y+2.15);
   }
 }
 q(-49.18,-58,.68,24,.32,'#dad8cf',.54);
 q(-45.6,-48.15,8,2.33,.61,white,.6);
 layer('旧校道 · 西端绿篱');
 for(let k=0;k<4;k++)stamp(ball,...at(-48.1+1.92*k,-48.15),1.74,1.49,1.17,.91,22,'#52753e');
 layer('一中 · 三层楼西端和宣传栏路口');
 const u=-55.05,v=-32.65;
 // 垃圾桶及斜放的红色指示牌。没有转录不可辨认的文字。
 q(u,v,1.28,1.48,1.81,'#98978a',.69);
 q(u,v,1.56,1.63,.18,'#45504a',2.47);
 for(const a of [-1,1])q(u-.66,v+.56*a,.15,.13,1.93,'#44514c',.66);
 q(u-.7,v,.098,1.12,.41,'#222c2c',1.91);
 const panel=new T.BoxGeometry(1.34,2.86,.12).toNonIndexed().rotateX(-.28);
 stamp(panel,...at(u-1.64,v),2.16,1,1,1,fieldSignAngle,'#ce503f');
 const stand=axis(...at(u-1.64,v),fieldSignAngle);
 for(const a of [-1,1]){
   stand(a*.62,-.42,.075,.076,2.88,steel,.66);
   stand(a*.62,0,.083,.94,.083,steel,.66);
 }
 for(const v0 of [-36.1,38.6])for(let j=-4;j<=4;j++)stamp(tube,...at(j*12,v0),1.94,.44,.44,2.07,14,'#d8d7cc');
 active=prev;
}


// 南园后方粉墙楼。正面参考窗间与雨篷照片，背廊、寝室开间和晾晒位置为推估。
;(()=>{
 const old=active,p=axis(459,646,14),at=(u,v)=>move(459,646,u,v,14);
 const cream='#e6cfc1',frame='#a4a49d',steel='#5f6766',pink='#dcb7a9';
 layer('一中 · 宿舍粉砖和窗套');
 for(let bay=-2;bay<=2;bay++){
   const x=bay*18;
   for(let k=0;k<7;k++){
     const y=6*k;
     for(const h of [-5,0,5]){
       const u=x+h;
       p(u,-11.11,4.36,.49,.135,'#bab6ad',y+1.88);
       for(const s of [-1,1])p(u+s*2.045,-11.09,.108,.15,3.29,frame,y+1.96);
       if(k<2){
         for(let n=-6;n<=6;n++)p(u+n*.315,-11.31,.044,.06,3.25,steel,y+1.96);
         for(const height of [2.04,3.33,5.13])p(u,-11.31,4.04,.09,.064,steel,y+height);
       }else{
         p(u,-11.38,4.18,.09,.08,'#9eaba9',y+2.96);
         for(let j=-2;j<=2;j++)p(u+j*.94,-11.38,.054,.086,.93,frame,y+2.05);
         if((bay+h+k)%3===0)p(u-.92,-11.034,1.58,.041,2.18,'#929b9a',y+2.12);
       }
     }
     if(k>0){
       const u=x+(bay%2?6.34:-6.34);
       p(u,-11.73,1.59,.91,.96,'#c7c5ba',y+1.08);
       for(let j=0;j<6;j++)p(u,-12.21,1.21,.054,.059,'#737778',y+1.22+.12*j);
       for(let s of [-1,1])p(u+s*.55,-11.65,.084,1.18,.11,steel,y+.99);
     }
   }
   const t=x+8.72;
   disk(...at(t,-11),.134,40.71,'#b5b1a6',.68);
   for(let k=0;k<7;k++)p(t,-11,.38,.38,.099,'#896b5d',1.53+6*k);
   p(x,-11.95,17.64,3.93,.43,pink,5.99);
   p(x,-13.96,17.7,.21,.12,'#b48f83',6.26);
   for(const s of [-1,1])p(x+s*7.83,-12.98,.69,.73,5.4,'#ccafa0',.62);
   p(x,-11.37,4.82,.26,4.89,'#3f4b4a',.7);
   for(const s of [-1,1]){
     p(x+s*1.03,-11.54,1.98,.14,4.27,'#4e635e',.74);
     for(let j=0;j<7;j++)p(x+s*(.18+j*.285),-11.65,.057,.075,2.19,'#96958b',2.48);
     p(x+s*.24,-11.77,.1,.18,.64,'#cec5ae',2.14);
   }
   p(x,-11.61,4.86,.11,.17,steel,4.92);
   p(x,-12.13,6.12,1.74,.19,'#acaaa1',.6);
   p(x,-13.08,6.56,.54,.14,'#a09e98',.54);
   p(x,-12.62,2.19,.46,.085,'#f7f0d7',5.86);
 }
 layer('一中 · 宿舍背廊');
 const fabrics=['#b4cad6','#3b5268','#dddcca','#835855','#798987','#9394ac'];
 for(let k=1;k<7;k++){
   const y=k*6+.62;
   for(let j=-2;j<=2;j++){
     const x=18*j;
     p(x,11.62,18.03,3.3,.38,'#b5a599',y);
     p(x,13.25,16.33,.36,1.79,cream,y+.32);
     p(x,13.28,16.48,.49,.11,'#ad9b91',y+2.11);
     p(x,12.14,15.83,.068,.064,steel,y+4.53);
     for(let s of [-1,1]){
       p(x+8.48*s,11.94,1.12,3.62,.38,pink,y);
       p(x+8.43*s,13.54,1.07,.27,1.79,pink,y+.32);
       p(x+s*7.26,10.1,1.91,.28,4.82,'#56594d',y+.33);
       p(x+s*7.27,10.31,1.65,.16,4.33,'#785546',y+.37);
       p(x+s*7.27,10.39,1.38,.06,1.13,'#485853',y+3.12);
     }
     for(let n=0;n<3;n++){
       if((k+j+n)%4===0)continue;
       const u=x-5+n*4.06+.96*S(13*j+5*n+k),color=fabrics[(n+2*j+k+6)%6];
       p(u,12.14,.046,.051,.45,steel,y+4.12);
       for(let s of [-1,1]){
         const wire=new T.BoxGeometry(.78,.047,.055).rotateZ(-s*.26).toNonIndexed();
         stamp(wire,...at(u+s*.36,12.14),y+4.17,1,1,1,14,steel);wire.dispose();
       }
       if((k+j+2*n)%3===0){
         // 一条对折的毛巾，棉布底边保留两道色线。
         p(u,12.14,1.32,.16,1.64,color,y+2.92);
         for(let h of [3,3.16])p(u,12.25,1.31,.083,.045,'#e4dac2',y+h);
         continue;
       }
       p(u,12.14,1.77,.16,.59,color,y+3.51);
       p(u,12.13,1.16,.18,1.32,color,y+2.77);
       for(let f of [-1,0,1])p(u+f*.34,12.26,.054,.07,1.08,color,y+2.77);
     }
   }
 }
 layer('一中 · 宿舍校道');
 p(0,-19.24,103,10.96,.046,'#797a77',.554);
 for(let s of [-1,1]){
   for(let i=-8;i<=8;i++)p(i*6,-19.24+s*4.67,4.42,.137,.021,'#dbd6bd',.604);
   for(let i=-20;i<=20;i++)p(i*2.49,-19.25+s*5.36,2.45,.46,.26,'#a6a296',.54);
 }
 for(let i=-7;i<=7;i++){
   const x=i*6.46;
   p(x,-14.51,2.16,.74,.055,'#484949',.62);
   for(let j=0;j<11;j++)p(x+(j-5)*.19,-14.51,.084,.755,.04,'#898983',.68);
 }
 active=old;
})();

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

;(()=>{
  // 以 2018 教学楼与球场照片为主。短片仅辅助辨认走廊、框架和灯具构造。
  const p=axis(399,507,14),at=(u,v)=>move(399,507,u,v,14);
  const chalk='#f0efea',sill='#c6c9c5',alum='#c8ceca',iron='#525f64',lead='#444b4c';
  layer('一中 · 球场西侧五组橱窗');
  for(const v of [-26,-13,0,13,26]){
    for(const s of [-1,1]){
      p(-54.22,v+s*5.02,.83,.5,4.39,'#75746e',.64);
      p(-54.65,v+s*5.02,.09,.27,4.01,'#a29f97',.82);
      p(-54.13,v+s*5.02,1.04,.72,.33,'#898881',.55);
      p(-54.26,v+s*5.02,.98,.81,.37,lead,4.74);
      p(-54.68,v+s*4.77,.16,.135,3.04,iron,1.76);
    }
    p(-54.34,v,1.12,10.77,.25,lead,4.81);
    p(-54.14,v,2.27,11.48,.25,'#686961',5.02);
    p(-54.13,v,2.55,11.91,.16,'#969791',5.43);
    p(-54.14,v,2.33,11.62,.12,'#787c79',5.59);
    for(const h of [1.78,4.78])p(-54.55,v,.32,9.55,.145,iron,h);
    p(-54.6,v,.1,9.47,2.87,'#dad7cc',1.85);
    p(-54.72,v,.055,.05,2.81,'#bcbfb8',1.87);
  }
  p(-55.7,0,.65,64,.44,'#c6c1b9',.53);
  layer('旧校道 · 橱窗绿篱');
  for(let j=-16;j<=16;j++)stamp(ball,...at(-55.13,j*1.96),1.13,1.11,1.52,.84,14,j%3?'#5b7848':'#50683d');
  for(const v of [-19.5,-6.5,6.5,19.5])stamp(ball,...at(-54.23,v),1.98,1.59,1.46,1.35,14,'#76484f');
  layer('一中 · 电视支架与山墙');
  p(65.09,24,.23,18.64,.76,sill,37.74);
  p(65.77,24,3.15,20.14,.44,chalk,38.41);
  p(65.66,24,3.42,20.37,.24,'#919895',38.86);
  for(let k=1;k<=22;k++)p(65.175,24,.072,17.88,.035,'#d7c9bd',7.93+1.32*k);
  for(const v of [15.26,32.74]){
    p(65.05,v,.4,.42,29.9,chalk,7.84);
    p(59.36,v,.27,.3,8.52,'#677375',8.52);
  }
  for(const y of [8.59,16.95])p(59.35,24,.27,17.94,.24,'#717777',y);
  for(const v of [17.3,24,30.6]){
    p(60.33,v,.93,.54,1.71,'#584e44',7.43);
    p(60.38,v,1.26,1.09,.18,'#3f484c',7.81);
  }
  p(55.61,24,.32,18.91,6.4,'#e5d6cc',.58);
  p(55.46,24,.42,19,.44,'#aaa7a1',.6);
  for(const v of [16.17,31.83])p(55.46,v,.36,.44,6.24,'#d0c3b9',.79);
  p(55.34,23.1,.32,1.77,1.14,iron,4.04);
  for(let k=0;k<6;k++)p(55.14,23.1,.12,1.7,.06,'#9a978b',4.13+.16*k);
  // 圆窗的压框与进深，保留原立面的五对实心深色玻璃。
  layer('一中 · 圆窗与回廊窗格');
  const torus=new T.TorusGeometry(1.18,.102,7,32).toNonIndexed();
  for(let j=1;j<6;j++)for(const v of [-14,-8]){
    const y=4.4+j*6.05;
    stamp(torus,...at(96.49,v),y,1,1,1,104,'#858e91');
    p(96.48,v,.09,.052,2.17,'#47565c',y-1.08);
  }
  for(const [u,v,w,d,n,a,side] of [[-7,-61,84,21,3,14,1],[79,-58.5,88,24,6,14,1],[111,-15.3,63,25,6,104,1],[94,24,56,18,6,14,-1]]){
    const t=axis(...at(u,v),a),count=Math.round(w/5.2),step=(w-2)/count;
    const q=(x,z,W,D,H,col,h)=>t(x,z*side,W,D,H,col,h);
    const z=d/2-3.73;
    q(0,d/2+.46,w+1,.61,.25,'#acb2b0',n*6.05+2.31);
    for(let j=0;j<n;j++){
      const y=.58+6.05*j;
      if(j){
        q(0,d/2+.32,w+.24,.63,.115,sill,y+1.99);
        q(0,d/2+.53,w+.34,.095,.086,'#d2d3cb',y+.28);
      }
      for(let k=0;k<count;k++){
        const x=(k-(count-1)/2)*step;
        if(u===111&&Math.abs(x)<6.8)continue;
        const door=(k+2*j)%5===0||(n===3&&k%3===1);
        if(door){
          q(x,z,3.65,.24,5.04,chalk,y+.39);
          q(x,z+.16,2.1,.17,4.87,iron,y+.42);
          q(x,z+.26,1.85,.09,3.92,['#876345','#775340','#4f6d64','#5c5148'][(j+k)%4],y+.44);
          q(x,z+.26,1.86,.11,.59,'#3c525b',y+4.53);
          q(x-.74,z+.33,.12,.12,.21,'#bcbcb3',y+2.12);
        }else{
          q(x,z,3.78,.35,.13,sill,y+1.82);
          q(x,z,3.54,.106,.103,alum,y+4.46);
          for(const h of [-1,1]){
            q(x+h*1.73,z,.097,.113,3.48,alum,y+1.86);
            q(x+h*.85,z,.068,.097,2.54,alum,y+1.92);
          }
          if((k+j*3)%4===2)q(x+.447,z-.061,.76,.09,2.34,'#799599',y+2.01);
        }
        q(x,-d/2-.275,3.44,.073,.087,alum,y+4.46);
        if(u===79&&j>0&&k>=3&&k<11&&(k+j)%3!==0){
          const h=y+4.66-(k%2)*.17,x0=x+.27;
          const fabric=['#465561','#f1eee3','#918f91','#657c91','#3e414c'][(j*3+k)%5];
          q(x,d/2-.96,step,.07,.065,'#8f918c',h+.31);
          q(x0,d/2-.96,.072,.083,.41,'#86827b',h-.07);
          q(x0,d/2-.96,1.05,.13,1.52,fabric,h-1.54);
          q(x0,d/2-.96,1.61,.14,.56,fabric,h-.64);
        }
      }
    }
    for(const s of [-1,1]){
      q(s*(w/2-1.23),d/2+.62,.18,.22,n*6.05-.65,'#b5b9b5',.97);
      for(let i=1;i<n;i++)q(s*(w/2-1.23),d/2+.66,.24,.28,.137,iron,1.24+6.05*i);
    }
  }
})();

;const stoneX=310,stoneZ=549,stoneYaw=53;
const mottoProfile=[[319,382],[333,340],[314,282],[330,211],[325,138],[309,93],[337,84],[394,71],[390,117],[401,123],[431,119],[460,88],[480,85],[477,146],[464,186],[471,211],[498,231],[516,217],[556,210],[583,185],[596,185],[609,226],[633,216],[649,176],[662,161],[680,111],[732,114],[773,109],[786,88],[809,83],[834,91],[864,113],[895,97],[915,98],[927,119],[944,109],[963,145],[982,113],[1011,119],[1023,132],[1038,119],[1058,124],[1058,163],[1046,206],[1036,255],[1017,282],[985,294],[958,312],[947,348],[949,390],[815,393],[618,390],[477,387]];
const mottoShape=new T.Shape(mottoProfile.map(([u,v])=>new T.Vector2((u-658)*.023,(393-v)*.023)));
{
 layer('老本部 · 勤实严活校训石');
 const x=stoneX,z=stoneZ,a=stoneYaw;
 const p=axis(x,z,a),loc=(u,v)=>move(x,z,u,v,a);
 p(-.33,0,35,16,.39,'#719849',.61);
 p(-.33,0,17.57,5.4,2.74,'#a04f47',.68);
 p(-.33,0,17.7,5.54,.09,'#ac756e',3.4);
 const rock=new T.ExtrudeGeometry(mottoShape,{depth:3.53,bevelEnabled:true,bevelThickness:.14,bevelSize:.115,bevelSegments:2});
 stamp(rock,...loc(0,-1.69),3.46,1,1,1,a,'#9b938b');
 p(0,-5.3,36,.6,1.3,'#9c9f98',.61);
 for(let k=-18;k<=18;k++)p(k,-5.3,.095,.14,3.6,'#494646',1.91);
 for(let h of [2.07,5.45])p(0,-5.3,36,.21,.15,'#494646',h);
 for(let i of [-16,-11,11,16])tree(...loc(i,-7.4),6.3+Math.cos(i)*1.59);
 for(let side of [-1,1]){
  tree(...loc(14.5*side,-2),5.2);
  for(let j=0;j<5;j++)stamp(ball,...loc(side*(10+j*1.55),-2.1+S(j)),1.39,.99,1.2,1.2,20*j,'#507232');
 }
 for(let k=0;k<210;k++){
  const u=16.3*S(k*43),v=6.4*C(k*11.3);
  if(Math.abs(u)<9&&Math.abs(v)<2.93)continue;
  stamp(ball,...loc(u,v),1.012,.15+.095*C(k),.19,.14+.06*C(k),k*27,['#86ac54','#94b05e','#709840','#6e8b44'][k%4]);
 }
}

;{
 const prev=active,g=axis(271.26588,588.98806,53),p=(x,v)=>move(271.26588,588.98806,x,v,53);
 const stone='#ece9e2', shadow='#bbb9b9', ink='#223737';
 layer('一中 · 门房青瓦与白灰封檐');
 const pitch=Math.atan(2.78/7.08),slope=Math.hypot(2.78,7.08);
 for(const d of [-1,1]){
   const slab=new T.BoxGeometry(1,.33,slope).toNonIndexed().rotateX(d*pitch);
   const roll=new T.CylinderGeometry(.135,.135,slope+.14,8).toNonIndexed().rotateX(Math.PI/2+d*pitch);
   const edge=new T.BoxGeometry(.31,.59,slope+.1).toNonIndexed().rotateX(d*pitch);
   for(const x of [-35.6,35.6]){
     stamp(slab,...p(x,d*3.54),9.78,16.77,1,1,53,'#244d47');
     for(let n=-17;n<=17;n++){
       const u=x+n*.465;
       stamp(roll,...p(u,d*3.54),9.99,1,1,1,53,['#436e65','#396558','#456961'][(n+18)%3]);
       stamp(ball,...p(u,d*7.14),8.59,.146,.103,.154,53,'#365650');
       if(n%2===0)g(u,d*6.85,.32,.42,.21,stone,8.15);
     }
     for(const s of [-1,1])stamp(edge,...p(x+s*8.28,d*3.54),9.91,1,1,1,53,stone);
     if(d>0){
       g(x,0,16.88,.54,.48,'#254942',11.13);
       g(x,0,16.94,.48,.10,'#537369',11.59);
       g(x,5.12,10.02,.58,.24,stone,6.54);
       g(x,5.11,9.78,.56,.19,'#d0ccc4',3.04);
     }
   }
 }
 layer('一中 · 檐下斗拱及椽头');
 function corbels(cx,span,d,y,n){
   for(const a of [-1,1]){
     g(cx,a*(d-.19),span,.36,.29,'#a8a8a1',y-.21);
     for(let k=0;k<n;k++){
       const u=cx+span*((k+.5)/n-.5);
       g(u,a*d,.48,.52,.22,shadow,y-.44);
       g(u,a*(d+.08),.72,.63,.18,stone,y-.23);
       g(u,a*(d+.14),.95,.78,.17,'#d5d3ca',y-.055);
       g(u,a*(d+.23),.59,.97,.14,stone,y+.10);
     }
   }
 }
 corbels(0,28,3.86,22.69,9);
 for(const a of [-1,1]){
   corbels(a*20,16.38,3.81,16.56,5);
   for(const [cx,n,d,y] of [[0,39,8.15,23.07],[24.75,22,6.20,16.52],[-24.75,22,6.20,16.52]]){
     for(let k=0;k<n;k++)g(cx+k-(n-1)/2,d*a,.31,.73,.22,stone,y-.16);
   }
 }
 layer('一中 · 校门广场石材铺装');
 const stoneTiles=['#c6c5c0','#c2c3bf','#c5c4c0','#c0c1bc','#c3c3c0'];
 for(let row=0;row<9;row++){
   const lo=-38.4,hi=38.4;
   for(let i=0;i<25;i++){
     const u=lo+i*3.2-(row%2)*1.6,L=Math.max(lo,u),R=Math.min(hi,u+3.2);
     if(R>L)g((L+R)/2,.74+1.55*row,R-L-.047,1.503,.043,stoneTiles[(i*7+row*3+row*i)%5],.91);
   }
 }
 for(const a of [-1,1]){
   g(0,13.6+.22*a,76.8,.12,.029,'#949a99',.956);
   g(a*13.6,10.2,.27,6.17,.031,'#a2a6a5',.955);
 }
 layer('一中 · 黄底反光路锥和收放护栏');
 for(const s of [-1,1]){
   for(let j=0;j<2;j++){
     const x=s*(11.95+1.72*j),v=7.33+5.08*j;
     g(x,v,1.17,1.17,.25,'#bb8f29',.957);
     for(const [y,h,r,R,col] of [[1.19,.48,.41,.54,'#e7b52e'],[1.67,.33,.32,.41,'#de6572'],[2,.35,.22,.32,'#f6c234']]){
       const part=new T.CylinderGeometry(r,R,h,8).toNonIndexed();
       stamp(part,...p(x,v),y+h/2,1,1,1,53,col);
     }
   }
   line(...p(s*11.95,7.33),...p(s*13.67,12.41),.081,ink,.082,1.86);
 }
 const rail=new T.BoxGeometry(.131,9.4,.13).toNonIndexed().rotateZ(-.015);
 stamp(rail,...p(10.28,2.7),6.6,1,1,1,53,'#f2f3ee');
 for(let i=0;i<8;i++)g(10.22+.016*i,2.7,.153,.158,.51,'#c53741',2.54+i*1.10);
 g(10.22,2.72,.82,.82,2.26,'#242e33',.96);
 g(10.22,3.16,.45,.07,.18,'#87b7b9',2.69);
 active=prev;
}

;{
 layer('一中 · 2018 校门值勤与公告栏');
 const g=axis(271.26588,588.98806,53),at=(u,v)=>move(271.26588,588.98806,u,v,53);
 g(0,3.25,22.65,.38,2.36,'#27252a',14.94);
 for(let t of [-1,1]){
  openGateBox(2.84*t,.47,4.76,.17,2.09,'#254472',5.24);
  openGateBox(2.84*t,.56,4.82,.08,.12,'#7c8485',7.33);
  g(12.93*t,2.3,1.36,.34,9.54,'#3b302b',3.34);
  for(let j of [-1,1])g(-9.49+j*1.83,7.39,.12,.49,4.17,'#a59073',.95);
  g(10.3*t,1.59,.84,.86,3.16,'#de9e38',.97);
 }
 g(-9.49,7.6,3.91,.25,4.2,'#a03639',1.18);
 for(let i=0;i<16;i++)g(-6.7+i*.89,3.02,.045,.1,1.27,'#30322e',17.52);
 for(let i=-6;i<=6;i++)openGateBox(i*1.407,.35,.124,.24,3.5,'#1f2224',1.45);
 for(let s of [-1,1]){
  for(let j=0;j<4;j++){
   let u=s*(16.11+j*2.36);
   g(u,0,.32,.47,7.72,'#232927',.53)
  }
 }
 for(let t=0;t<4;t++)g(0,3+2.7*t,.22,1.88,.018,'#dad9cc',.964);
 layer('一中 · 2018 校训石前花台与旗台');
 const h=axis(stoneX,stoneZ,53),loc=(u,v)=>move(stoneX,stoneZ,u,v,53);
 const f=(u,v,y,w,d,a,c)=>stamp(ball,...loc(u,v),y,w,d,a,37*u,c);
 h(0,0,38,16,.17,'#7a9859',.83);
 h(0,-5.77,12.1,2.4,1.06,'#aaaba7',.78);
 for(let i=-1;i<=1;i++)disk(...loc(i*3.34,-5.68),.095,i?28.6:30.1,'#c4c6c6',1.84);

 layer('旧校道 · 花台');
 for(let i=-8;i<=8;i++)for(let v=0;v<2;v++) f(i*1.19,7+v*1.18,1.38+.22*C(i),1.37,1.66,.91,v===0&&Math.abs(i)<5?'#6f4244':i%2?'#496538':'#506d3f');
 layer('一中 · 2018 校训石前花台与旗台');
 for(let i of [-1,1]){
  h(i*9,10.8,2.92,.24,4.72,'#aaa59a',1.19);h(i*9,10.95,2.69,.12,4.45,'#c03738',1.33);
  for(let j of [-1,1])h(i*9+j*1.32,10.81,.135,.4,2.18,'#62574a',.81)
 }
}

{
 layer('一中 · 广场与树池交界');
 const g=axis(271.26588,588.98806,53),k=axis(399,507,14);
 g(0,50.5,87.3,75.5,.52,'#949694',.36);
 g(0,89,87.3,1.6,.51,'#868988',.36);
 for(const t of [-1,1]){
  for(let j=0;j<=2;j++){
   const x=t*(14.8+1.63*j),v=17.6+4.82*j;
   g(x,v,1.49,1.41,.55,'#c69b26',.89);
   g(x,v,1.04,.99,.49,'#b05344',1.44);
   g(x,v,.71,.61,.48,'#e6a839',1.93);
   line(...move(271.26588,588.98806,x,v,53),...move(271.26588,588.98806,x-1.68*t,v-4.89,53),.097,'#573b2e',.11,1.78);
  }
  for(let i=0;i<11;i++)g(t*18.1+i*.126,26.31,.08,2.46,.06,'#646967',.884);
 }
 g(0,-24,36,29,.09,'#666b70',.97);
 g(0,-32,44,13,.085,'#666b70',.964);
 k(-65.9,1.3,19.1,77,.087,'#62696e',.622);
 k(-66.5,29.1,18.41,25,.07,'#62696e',.603);
 k(-79.3,8,15.8,56,.13,'#62696e',.634);
 k(-65.1,4,17.72,54,.123,'#62696e',.642);
 k(-66,42.6,17.67,4,.06,'#62696e',.582);
 const drain=paintAxis(399,507,14);
 for(let n=-14;n<=14;n++){
  for(let d of [-1,1])drain(3.45*n,32.8*d,3.42,.78,'#624e45',2);
  for(let d of [-1,1])for(let i=-4;i<=4;i++)drain(3.45*n+.35*i,32.8*d,.131,.65,'#3b332e',3)
 }
}


// 老一中 · 按照片中可见构件建模，位置参照既有园地。

;(()=>{
 const A=13,pt=(u,v)=>move(445,588,u,v,A),g=axis(445,588,A);
 let seed=1828;function rr(){seed=seed*16807%2147483647;return seed/2147483647}
 layer('老一中 · 花廊和庭院');
 const leaf=new T.IcosahedronGeometry(1,0);
 function bush(u,v,y,dx,dz,dy,col,n=30){
  stamp(ball,...pt(u,v),y,dx*.93,dz*.91,dy*.89,13,col[0]);
  for(let i=0;i<n;i++){
   let a=i*2.397, yy=rr()*1.5-.56,L=Math.sqrt(1-yy*yy);
   stamp(leaf,...pt(u+dx*.94*L*C(a),v+dz*.93*L*S(a)),y+dy*yy,(.13+rr()*.21)*dx,(.15+rr()*.19)*dz,(.13+rr()*.25)*dy,360*rr(),col[Math.floor(rr()*col.length)]);
  }
 }
 const leafcols=['#6e8d44','#618336','#4d7731','#658b39','#729749','#45642d'], plum=['#81414a','#71313c','#973f50','#703848'];
 const dark='#77695f',cream='#e7ceb3';
 // 排柱、水平横梁、混凝土长凳和攀缘藤蔓。
 g(-39,0,50,5.6,.17,'#98958f',.855);
 for(let s of [-1,1]){
  g(-39,s*2.69,49.6,.48,.64,'#95806b',5.56);
  g(-39,s*2.69,49.8,.5,.15,'#af9b81',6.2);
  g(-39,s*2.64,48,.65,.17,'#bdb1a2',1.53);
  for(let j=0;j<=8;j++){
   const u=-63+j*6;
   g(u,s*2.7,.56,.58,4.91,cream,.99);
   g(u,s*2.7,.63,.64,.52,'#928375',1.02);
   g(u,s*2.7,.85,.87,.17,'#b89776',5.44);
   g(u,s*2.7,.72,.75,.16,'#c49e7d',5.28);
  }
  for(let j=0;j<40;j++){
   let u=-63.1+1.25*j;
   bush(u,s*(2.5+rr()*.74),6.43+.16*S(j),1.55,.91+rr(),.45+.67*rr(),leafcols,14);
   if(j%3===0)bush(u,s*3.16,5.72,.47,.32,rr()+.34,leafcols,10);
  }
 }
 for(let i=0;i<34;i++){
  let x=-63.72+i*1.51;
  g(x,0,.34,6.96,.35,i%2?'#c4ae97':'#b0a18c',5.93);
  g(x,0,.36,6.97,.08,dark,5.87);
  if(i%4===0)bush(x,0,6.48,1.87,2.55,.52,leafcols,24);
 }
 // 2026 年 7 月的廊内照片。弯藤在两侧攀升，横梁间保留透光的空隙。
 layer('一中 · 藤廊枝蔓');
 function vine(u,v,h,U,V,H,r){
   const d=new T.Vector3(U-u,H-h,V-v);
   const rod=new T.CylinderGeometry(r*.78,r,d.length(),5,1,true).toNonIndexed();
   rod.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
   stamp(rod,...pt((u+U)/2,(v+V)/2),(H+h)/2,1,1,1,A,'#49382c');
   rod.dispose();
 }
 for(let s of [-1,1])for(let i=0;i<=8;i++){
   const u=-63+i*6;
   for(let b=0;b<3;b++){
    let last=[u+.6*b,s*3.18,1];
    for(let j=1;j<=13;j++){
     const t=j/13,next=[u+.41*C(9*t+b)+t*t*(b-1)*2,s*(3.08-.14*S(11*t)-t**5*(1.4+.56*b)),1+5.16*t];
     vine(...last,...next,.105-.051*t);last=next;
    }
   }
 }
 for(let i=0;i<78;i++){
   const u=-62+rr()*46,z=rr()*4.9-2.45,y=.1+rr()*.63;
   let last=[u-1.6,z,6.1];
   for(let j=1;j<=7;j++){
     let next=[u-1.6+j*.45,z+.48*S(j+i),6.12-y*S(j*Math.PI/7)];
     vine(...last,...next,.047);last=next;
   }
 }
 // 梁上交错的老藤和垂须。避开廊中步行空间。
 for(let i=0;i<33;i++){
   const u=-62.96+1.51*i;
   stamp(ball,...pt(u,.3*S(i)),6.39,1.24,3.21,.54,0,i%2?'#223e1e':'#2e4520');
   for(let b=0;b<8;b++){
     const v=rr()*5.2-2.6,l=rr()*.49+.11;
     let last=[u-.61,v,6.12];
     for(let j=1;j<=5;j++){
       const next=[u-.61+j*.26,v+.37*S(j+b),6.1-l*S(j*.62)-.15*rr()];
       vine(...last,...next,.018+rr()*.016);last=next;
     }
     if(b%2)vine(u,v,5.96,u+.19,v+.07,5.47-rr()*.71,.012);
   }
 }
 for(let j=0;j<44;j++)for(let k=-2;k<=2;k++)
   g(-63.5+j*1.13,k*1.04,1.116,1.022,.028,['#989589','#99998f','#999387'][(j+k+3)%3],1.026);
 layer('老一中 · 花廊和庭院');
 // 石板路和园内小景。
 for(let i=0;i<15;i++){
  for(let j=0;j<3;j++)g(-12+2.48*i,(j-1)*1.42,2.45,1.39,.175,['#bdbcb4','#ccc7bc','#c3c1b6'][Math.floor(rr()*3)],.79);
  for(let s of [-1,1]){g(-12+2.48*i,s*2.81,2.47,1.28,.25,'#aca99e',.83);
    if(i%2===0)g(-12+2.48*i,s*2.82,.62,.62,.91,'#aaa798',1.08)}
 }
 for(const s of [-1,1]){
  for(let j=0;j<9;j++)bush(-12.1+4*j,s*(6.45+rr()*1.24),1.93,2.32,1.65,1.64,j%4===0?plum:leafcols,27);
 }
 for(let i=0;i<2;i++){
  const u=-64.9,v=i===0?-5:5;
  g(u,v,1.08,3.57,2.08,'#838279',1.85);
  g(u-.55,v,.06,3.25,1.81,'#819b9f',1.99);
  for(let s of [-1,1])g(u,v+1.67*s,.23,.22,3.65,'#736e66',.69);
  g(u,v,1.55,4.23,.23,'#565453',4.29);
  for(let k=0;k<6;k++)g(u-.61,v,.04,2.77,.052,k?'#c7dbd3':'#ae5d48',3.61-k*.25)
 }
 // 东端的花池、假山及水面在 rockery.js 里统一建立。
 layer('一中 · 操场南侧环形树池');
 disk(309,507,9.23,.37,'#666760',.65);
 disk(309,507,9.14,.18,'#96948d',1.022);
 layer('旧校道 · 树池绿篱');
 disk(309,507,1.10,3.42,'#ddddce',1.17);
 for(let i=0;i<58;i++){
  let a=i*2*Math.PI/58;
  for(let j=0;j<2;j++){
   let r=j?4.58:7.16,y=j?2.27:1.67;
   let colors=j?plum:leafcols;
   stamp(ball,309+r*S(a),507+r*C(a),y,1.66,1.56,.81+rr()*.35,i*33,colors[i%colors.length]);
   for(let k=0;k<11;k++){
    let t=r+(rr()-.5)*2;
    stamp(leaf,309+t*S(a)+rr(),507+t*C(a)+rr(),y+.65+rr()*.37,.34,.39,.41,i*k,colors[(i+k)%colors.length])
   }
  }
 }

 // 两端留口的低栏杆。沿东直道及南侧弧线外缘，避开跑道。
 layer('老一中 · 操场外沿分段白栏杆');
 function fence(x,z,a,w){
  const f=axis(x,z,a),white='#d9dad5',dark='#9b9d94';
  const count=Math.ceil(w/.58);
  f(0,0,w,.12,.12,white,2.65);f(0,0,w,.107,.083,dark,1.04);
  for(let i=0;i<=count;i++)f(w*(i/count-.5),0,i%count===0?.118:.071,.079,1.70,white,.97);
  for(let t of [-1,1])f(t*(w/2-.08),0,.34,.77,.13,dark,.76)
 }

 for(let i=15;i<41;i++){
  const t=(i+.5)*Math.PI/41;
  if(i===6||i===18||i===19||i===31)continue;
  fence(...move(296,336,82.35*C(t),60+82.35*S(t),14),104+t/rad,6.18);
 }
 // 旗杆顶部球饰、系绳和旗座，旗布用带褶的双面网格。
 layer('老一中 · 校门旗台细部');
 const v=(x,z)=>move(stoneX,stoneZ,x,z,53);
 for(let t=-1;t<=1;t++){
  let y=t?30.44:31.94;
  const x=t*3.34;
  stamp(ball,...v(x,-5.68),y,.194,.194,.206,0,'#adaca0');
  disk(...v(x,-5.68),.163,5.47,'#c4c5bf',1.87);
  disk(...v(x,-5.68),.26,.53,'#92958e',1.87);
  disk(...v(x+.19,-5.68),.02,y-3.64,'#8e8b78',3.1);
 }
 const fabric=new T.PlaneGeometry(1,1,22,12);
 const vec=fabric.attributes.position;
 for(let i=0;i<vec.count;i++){
  let u=vec.getX(i)+.5,v=vec.getY(i)-.5;
  vec.setXYZ(i,u*(4.58+v*.79),v*3.12-u*1.5-.46*S(u*2.6)+.15*u*C(5*u),u*.59*S(u*8+v*1.2)+.28*S(u*16+v)*u);
 }
 fabric.computeVertexNormals();
 const flag=new T.Mesh(fabric,new T.MeshStandardMaterial({side:T.DoubleSide,color:'#b41923',roughness:.78}));
 const [cx,cz]=v(0,-5.7);flag.rotation.y=-53*rad;flag.position.set(cx,31.41,cz);flag.castShadow=true;flag.receiveShadow=true;flag.name='一中 · 旗面';scene.add(flag);
})();



// 球场一侧山墙与门厅。用独立窗格、凹缝和字牌替换带树影的视频整墙贴片。
;(()=>{
 const old=active,limestone='#eeeae0',trim='#b8b5a9',dark='#414446';
 const a=axis(399,330,103),q=(u,v)=>move(399,330,u,v,103);
 const wall=(x,z,u)=>axis(...move(x,z,u,0,13),103);
 const north=wall(467,309,-64.48),south=wall(441,377,-50.94);
 layer('一中 · 勤学楼勤思楼瓷砖山墙');
 north(0,0,27.9,.21,36.53,limestone,.52);
 south(0,0,22.96,.21,30.46,limestone,.52);
 for(const [g,w,h] of [[north,27.9,37.05],[south,22.96,30.98]]){
   g(0,.03,w+.23,.54,.32,'#d1cec3',h);
   g(0,.06,w+.46,.66,.13,limestone,h+.32);
   g(0,.13,w,.13,.5,'#9d9b90',.58);
   for(let s of [-1,1])g(s*(w/2-.16),.12,.21,.17,h-.8,'#d6d1c7',.8);
 }
 // 竖窗和折线装饰。局部坐标正向朝画面右侧。
 const apex=5.3;
 north(apex,.23,.52,.23,8.1,'#dbd6cb',28.91);
 for(let s of [-1,1]){
   const beam=new T.BoxGeometry(1,1,1).toNonIndexed();
   beam.scale(7.47,1.14,.27).rotateZ(-s*.817);
   stamp(beam,...move(467,309,-64.69,apex+s*2.41,13),26.57,1,1,1,103,'#e6e1d6');
   beam.dispose();
   const u=apex+s*4.68;
   north(u,.188,1.94,.19,18.8,'#263544',1.13);
   for(let j=0;j<6;j++){
     north(u,.3,1.68,.086,2.98,j%2?'#24465e':'#284760',1.23+3.09*j);
     north(u,.35,1.91,.1,.095,'#394148',1.14+3.09*j);
   }
   north(u,.38,.057,.09,18.59,dark,1.2);
   const cap=new T.Shape([new T.Vector2(-.97,0),new T.Vector2(.97,0),new T.Vector2(s*.97,1.4)]);
   stamp(new T.ExtrudeGeometry(cap,{depth:.18,bevelEnabled:false}),...move(467,309,-64.61,u,13),19.89,1,1,1,103,'#293d4b');
 }
 // 用原有山墙上能辨认的文字，保留瓷砖接缝。未核实的临时宣传横幅不重绘。
 function letters(text,x,z,u,v,y,w,h,ink){
   const cv=document.createElement('canvas');cv.width=text.length*132;cv.height=146;
   const p=cv.getContext('2d');p.font='bold 114px KaiTi,STKaiti,serif';p.textAlign='center';p.textBaseline='middle';
   p.shadowColor='#341e1959';p.shadowBlur=3;p.shadowOffsetX=2;p.shadowOffsetY=4;p.fillStyle=ink;
   Array.from(text).forEach((ch,i)=>p.fillText(ch,66+132*i,77,123));
   const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({transparent:true,map:tex,depthWrite:false}));
   const [X,Z]=move(x,z,u,v,13);mesh.position.set(X,y,Z);mesh.rotation.y=-103*rad;
   mesh.name='一中 · 山墙字牌 '+text;scene.add(mesh);
 }
 for(let j=0;j<3;j++){
   letters('勤学楼'[j],467,309,-64.71,-9.83+3.47*j,27.91,2.36,2.29,'#393439');
   letters('勤思楼'[j],441,377,-51.13,-4.24+4.24*j,27.45,2.62,2.31,'#393439');
   letters(['富强 民主 文明 和谐','自由 平等 公正 法治','爱国 敬业 诚信 友善'][j],441,377,-51.13,0,24.13-j*3.14,19.43,1.97,'#983630');
 }
 layer('一中 · 拱廊蓝窗与瓷砖');
 a(0,5.17,45.98,.2,6.69,limestone,7.71);
 function strip(x,y,w,h,n,curtain){
   a(x,5.31,w+.26,.17,h+.23,'#aaa79d',y-.11);
   a(x,5.44,w+.33,.46,.102,trim,y-.14);
   for(let j=0;j<n;j++){
     const u=x-w/2+w/n*(j+.5),blue=curtain&&j%5!==1;
     a(u,5.429,w/n-.068,.085,h,blue?['#306890','#2d5e83','#2c5d80'][j%3]:['#233745','#344857','#243d52'][j%3],y);
     if(blue)for(let k=0;k<6;k++)a(u+(k-2.5)*w/n/6,5.48,.05,.036,h-.06,'#487998',y+.03);
     a(u-w/n*.5,5.486,.074,.12,h+.1,dark,y-.06);
   }
   for(let t of [y,y+h])a(x,5.49,w+.1,.14,.086,dark,t-.043);
 }
 for(let s of [-1,1]){
   a(s*14.35,5.17,17.25,.23,6.9,limestone,1.02);
   strip(s*18.1,10.94,7.45,1.77,5,true);
   strip(s*18.1,8.21,7.45,1.93,5,true);
   strip(s*18.1,2.29,7.45,3.52,5,false);
   strip(s*6.7,11.09,12.7,1.58,8,false);
   for(let j=0;j<20;j++)a(s*(14.51+j*.38),5.58,.034,.052,3.55,'#817e76',2.29);
   a(s*9.57,5.31,7.59,.35,5.96,'#363838',1.41);
   for(let j=0;j<29;j++)a(s*(5.89+j*.26),5.52,.059,.12,5.81,'#68645c',1.48);
   for(let y of [1.58,2.88,5.47,6.84])a(s*9.57,5.54,7.42,.1,.095,'#858071',y);
 }
 // 雨篷下不封门，保持校道到内院的通行净宽。
 a(0,7.35,25.28,4.1,.52,limestone,7.27);
 a(0,9.33,25.45,.25,.57,'#d7cbbb',7.24);
 a(0,9.46,25.48,.22,.085,'#9d7670',7.21);
 for(let x of [-8.4,0,8.4])a(x,7.69,2.55,.64,.085,'#fdf9dd',7.17);
 for(let s of [-1,1]){
   const x=s*9.35;
   a(x,7.81,.052,.052,1.17,'#493b34',6.11);
   stamp(ball,...q(x,7.81),6.09,.64,.64,.69,0,'#ad322b');
   a(x,7.82,.08,.09,.42,'#e4b650',5.06);
   a(s*20.39,7.03,5.5,3.42,.52,'#d9d5c5',.93);
   stamp(ball,...q(s*20.39,7.03),3.09,2.43,1.93,2.1,0,'#3c6037');
 }
 for(let j=-3;j<=3;j++){
   const u=j*2.48;
   a(u,8.41,.055,.057,3.46,'#86857b',7.83);
   const flag=new T.Shape([new T.Vector2(0,0),new T.Vector2(.75,.33),new T.Vector2(.42,.89),new T.Vector2(0,1.48)]);
   stamp(new T.ExtrudeGeometry(flag,{depth:.045,bevelEnabled:false}),...q(u,8.41),9.47,1,1,1,103,['#c34453','#dd9b32','#85a756','#d34f45','#deac34','#498462','#bc4656'][j+3]);
 }
 active=old;
})();

// 教学内院：在旧窗带外重建间隔竖框、不锈钢栏杆、走廊天花、照明和落水管。
;(()=>{
 layer('一中 · 内院外廊栏杆与窗扇');
 for(const [cx,cz,w,d,a,N,sg] of [[467,309,126,28,13,6,1],[441,377,99,23,13,5,-1],[509,356,68,20,103,5,1]]){
  const p=axis(cx,cz,a),edge=sg*d/2,span=(w-2)/Math.round((w-2)/7.4),nn=Math.round((w-2)/span);
  const glass=['#526f78','#405764','#405664','#3e5564','#53717b','#3f535e'];
  for(let j=0;j<nn;j++){
   const u=1-w/2+span*(j+.5);
   if(cx===467&&Math.abs(Math.abs(u)-39.06)<5.8||cx===509&&Math.abs(u)<7.8)continue;
   for(let i=0;i<N;i++){
    const y=i*6.05;
    for(let k of [-1.5,-.5,.5,1.5]){
     const x=u+k*span/4;
     p(x,edge+sg*.312,span*.238,.081,2.69,glass[(3*j+2*i+Math.round(k+1.5))%6],y+2.27);
     p(x-span/8,edge+sg*.443,.087,.135,3.51,'#b7c4c6',y+2.28);
    }
    p(u,edge+sg*.443,span-.13,.153,.112,'#ced0ca',y+4.94);
    p(u,edge+sg*1.56,2.15,.125,.081,'#f8f9e6',y+7.39);
    if(j%3===1){
     for(let k=-4;k<=4;k++)p(u+k*.474,edge+sg*.484,.032,.057,2.73,'#71807c',y+2.28);
    }
   }
  }
  if(cx!==509){
   for(let i=0;i<N;i++){
     p(0,edge+sg*2.82,w,.105,.102,'#737f80',3.54+i*6.05);
     for(let k=0;k<=nn*2;k++)p((k-nn)*span/2,edge+sg*2.82,.094,.12,.58,'#9ba7a7',3.02+i*6.05);
   }
   for(let sign of [-1,1]){
     const x=(w/2-1.52)*sign;
     p(x,edge+sg*3.04,.23,.24,N*6.04,'#c6c8bf',.84);
     for(let k=0;k<2*N;k++)p(x,edge+sg*3.04,.31,.31,.16,'#939a97',1.73+k*3.01)
   }
  }
 }
 layer('一中 · 教学内院楼梯口');
 const panel=axis(467,309,13);
 // Keep the doorway in front of the ground-floor balustrade, below the canopy.
 const p=(x,v,...args)=>panel(x,v+.96,...args);
 for(const side of [-1,1]){
  const x=side*39.06;
  p(x,15.97,6.3,.34,4.49,'#85877f',1.62);
  p(x,16.22,5.87,.26,4.12,'#354549',1.68);
  for(let sign of [-1,1]){
   p(x+sign*1.478,16.389,2.75,.1,3.24,'#4e6867',1.75);
   p(x+sign*.139,16.483,.19,.1,3.48,'#b6bcb4',1.7);
   p(x+sign*.43,16.53,.07,.187,.91,'#d1d4cf',2.83);
   p(x+sign*1.48,16.49,3,.13,.21,'#a6afac',2.03);
  }
  p(x,16.49,5.91,.106,.16,'#b4b8b0',5.08);
  p(x,18.3,6.2,.297,.114,'#faffef',5.95);
 }
})();


// 内院三面墙沿用原有开间。仅加贴墙细部，避开真实可进出的楼梯洞口。
;(()=>{
 const prev=active;
 layer('一中 · 教学内院窗台及管线');
 for(const [x,z,w,d,angle,floors,sign] of [[467,309,126,28,13,6,1],[441,377,99,23,13,5,-1],[509,356,68,20,103,5,1]]){
   const place=axis(x,z,angle),count=Math.round((w-2)/7.4),pitch=(w-2)/count;
   const p=(u,v,W,D,H,col,y)=>place(u,sign*(d/2+v),W,D,H,col,y);
   for(let floor=0;floor<floors;floor++){
     const y=floor*6.05;
     if(x!==509){
       p(0,2.79,w,.48,.098,'#a59e92',y+3.14);
       p(0,2.96,w,.067,.077,'#bdbaad',y+1.9);
       p(0,1.19,w,.06,.074,'#8a887e',y+6.56);
       p(0,.88,w,.075,.047,'#9b9990',y+6.41);
     }
     for(let i=0;i<count;i++){
       const u=-w/2+1+pitch*(i+.5);
       if((x===467&&Math.abs(Math.abs(u)-39.06)<5.8)||(x===509&&Math.abs(u)<7.8))continue;
       const door=x!==509 && i%4===1;
       p(u,.58,pitch-.59,.58,.121,'#d5d4cd',y+2.23);
       p(u,.56,pitch-.68,.27,.11,'#a4a29c',y+5.79);
       if(door){
         const t=u-pitch*.247;
         p(t,.65,2.11,.11,3.9,'#5c554c',y+1.98);
         p(t,.74,1.92,.085,3.66,i%3?'#775141':'#45665d',y+2.02);
         p(t,.8,1.64,.06,.66,'#374e54',y+4.83);
         p(t,.81,.61,.055,.19,'#d8bf84',y+4.29);
         p(t+.76,.88,.08,.145,.27,'#b3b4ad',y+3.4);
       }
       if(x===509)continue;
       for(const s of [-1,1]){
         p(u+s*1.15,1.57,.082,.085,.37,'#91948e',y+6.94);
         p(u+s*1.22,1.57,.14,.33,.14,'#8e9797',y+6.9);
       }
       p(u,1.57,2.41,.22,.12,'#f1f2e7',y+6.92);
       if((i+floor*2)%5===2){
         const t=u+1.71;
         p(t,.71,1.58,.76,.97,'#c7c7bf',y+5.04);
         for(let k=0;k<5;k++)p(t,1.1,1.26,.052,.064,'#797f7e',y+5.21+k*.14);
       }
     }
   }
   for(const side of [-1,1]){
     const u=side*(w/2-1.45),v=x===509?1:3.26;
     disk(...move(x,z,u,sign*(d/2+v),angle),.133,6.05*floors,'#d4d4c9',1.18);
     for(let j=0;j<floors;j++)p(u,v,.32,.34,.104,'#807264',3.14+6.05*j);
   }
 }
 active=prev;
})();

// 树德中学室外补件。尺寸、间距按既有模型及照片比例估计，不推断未拍清的题字。
;(()=>{
 const saved=active;
 const A=13,p=axis(620,699,A),at=(u,v)=>move(620,699,u,v,A);
 const shell='#e8e6e1',silver='#a9b4b3',slate='#546a75',sill='#d3d4ce';
 const round=new T.CylinderGeometry(1,1,1,12).toNonIndexed();
 const pole=(pt,r,h,col,y)=>stamp(round,...pt,y+h/2,r,r,h,0,col);
 // shude-front.png：中部并列两座蓝灰色凸窗，白色屋顶框架敞开。
 layer('树德 · 彩框楼屋顶空架及弧窗');
 for(const side of [-1,1]){
   const c=side*5.78;
   p(c,-10.77,8.02,4.4,.35,sill,38.32);
   for(const u of [-3.65,0,3.65])for(const v of [-12.58,-8.91])
     p(c+u,v,.53,.52,3.66,shell,38.66);
   for(const v of [-12.58,-8.91])p(c,v,7.88,.54,.55,shell,42.29);
   for(const u of [-3.65,0,3.65])p(c+u,-10.74,.53,3.22,.55,shell,42.29);
   // 楼顶留空窗沿和弧状横窗，保留原始透视贴图的彩色开间。
   for(const x of [13.85,36.15,60.4]){
     const u=x*side;
     p(u,-10.81,6.1,4.31,.53,shell,38.12);
     p(u,-9.21,6.01,.41,2.81,'#9da2a0',38.55);
     p(u,-10.81,6.1,4.28,.57,shell,41.07);
     for(const d of [-2.81,2.81])p(u+d,-10.8,.48,4.26,2.55,shell,38.6);
     const R=6.85;
     for(let k=-3;k<=3;k++){
       const a=k*7.8,z=a*rad;
       const arc=axis(...at(u+R*S(z),-6.77-R*C(z)),A+a);
       for(const j of [0,1]){
         const y=25.04+j*6.42;
         arc(0,.78,.98,1.76,1.46,shell,y);
         arc(0,.65,.963,1.51,3.94,k%3===0?'#697e82':'#627883',y+1.46);
         arc(-.469,-.13,.117,.15,3.94,'#c7d0ca',y+1.46);
         arc(0,-.123,.959,.09,.115,'#c3c8c4',y+4.25);
         arc(0,.78,.98,1.76,1.035,shell,y+5.396);
       }
       arc(0,.74,1,1.92,.67,'#f1f0ef',37.88);
     }
   }
 }
 // sports.jpg：西端墙蓝色方格内是浅色面板；中央一列深色双扇窗。
 for(const v of [-7.4,7.4]){
   for(const t of [-1,1])for(const j of [0,1])
     p(-83.11,v+t*1.68,.165,2.73,5.1,'#ebe9e7',25.565+j*6.05);
 }
 for(let j=0;j<6;j++){
   const y=2.48+6.05*j;
   p(-83.1,0,.29,2.94,2.6,slate,y);
   p(-83.28,0,.15,.123,2.66,shell,y);
   p(-83.29,0,.13,2.96,.12,shell,y+1.76);
   p(-83.29,0,.43,3.19,.16,sill,y-.14);
 }
 // 正面照片的外机原为平面。白色机壳、风扇、托架突出外墙。
 layer('树德 · 彩框楼机架与屋顶管线');
 const rotor=new T.CylinderGeometry(1,1,1,12).rotateX(Math.PI/2).toNonIndexed();
 for(let j=0;j<3;j++)for(let k=-7;k<=7;k++){
   if(!k)continue;
   const u=k*(166/15)-2.45,y=7.78+5.785*j;
   p(u,-12.99,1.56,.85,1.05,'#cdccc4',y);
   stamp(rotor,...at(u+.24,-13.442),y+.54,.423,.076,.423,A,'#647178');
   for(let t=-1;t<=1;t++)p(u+.24,-13.495,.755,.038,.042,silver,y+.54+t*.19);
   for(const t of [-1,1])p(u+.52*t,-12.78,.115,1.42,.13,'#7b807d',y-.13);
 }
 for(const s of [-1,1]){
   for(let i=0;i<4;i++){
     const u=s*(14+17*i);
     pole(at(u,-5),1.837,.14,silver,41.94);
     pole(at(u,-5),.63,.17,'#85888b',42.08);
     pole(at(u,-5),.48,.135,'#bfc7c5',42.25);
     for(let j=0;j<3;j++)pole(at(u,-5),1.825,.064,'#a5abaa',39.32+1.07*j);
     p(u,-2.96,.16,1.64,.17,silver,39.19);
   }
   p(s*35.1,-2.19,62.7,.2,.186,'#b5b7ae',39.17);
   for(let i=0;i<10;i++)p(s*(4.5+6.69*i),-2.19,.25,.54,.22,'#747d82',38.955);
 }
 // shude-gate-night.png：门下四盏可见灯笼与前后排灯。装饰在门楣背面，留出通行净高。
 layer('树德 · 校门灯笼与檐灯');
 const gate=axis(789,652,-77),pos=(x,z)=>move(789,652,x,z,-77);
 const globe=new T.SphereGeometry(1,20,10).toNonIndexed();
 for(const x of [-12.6,-4.2,4.2,12.6]){
   const anchor=pos(x,1.42);
   pole(anchor,.041,.61,'#715233',10.27);
   stamp(globe,...anchor,9.36,1.26,1.26,.934,0,'#c53926');
   for(const y of [8.39,10.19])pole(anchor,.475,.151,'#eec272',y);
   for(let j=0;j<10;j++){
     const a=Math.PI*j/5;
     const pts=[];
     for(let k=0;k<=8;k++){
       const t=.42+k*(Math.PI-.84)/8;
       pts.push(new T.Vector3(1.248*S(t)*C(a),.93*C(t),1.248*S(t)*S(a)));
     }
     const rib=new T.TubeGeometry(new T.CatmullRomCurve3(pts),8,.023,3,false).toNonIndexed();
     stamp(rib,...anchor,9.36,1,1,1,0,'#ffb052');
     rib.dispose();
   }
   pole(anchor,.092,.39,'#c9402d',8.02);
   pole(anchor,.13,.64,'#a52b24',7.39);
   pole(anchor,.15,.075,'#e9af52',7.98);
 }
 for(let j=-3;j<=3;j++){
   gate(j*4.2,-1.7,1.02,.91,.14,'#7b807f',10.76);
   gate(j*4.2,-1.7,.87,.77,.05,'#fff3d7',10.71);
 }
 for(const q of [-1,1]){
   for(let j=0;j<10;j++)gate(q*21,3.044,6.92,.067,.043,'#919c9d',1.1+j*.99);
   for(const u of [19.5,22.5])gate(q*u,3.03,.052,.086,10.39,'#8d999b',.445);
 }
 // sports.jpg：蓝场西端乒乓案，留足长跑道和楼边通道的间距。
 layer('树德 · 蓝场西端球台');
 const q=axis(613,538,13);
 q(-72.7,25.3,11.31,20,.35,'#5f838c',.48);
 for(const z of [19.65,25.3,30.95]){
   const x=-72.63;
   for(const s of [-1,1]){
     q(x+s*1.208,z,2.385,2.66,.106,'#3f77b0',2.085);
     q(x+s*2.37,z,.049,2.66,.026,'#e1e8e7',2.192);
     q(x,z+s*1.302,4.79,.041,.026,'#e2eae9',2.192);
     q(x+s*1.63,z,.13,1.93,.089,'#5b676f',1.26);
     q(x,z+s*1.39,.084,.098,.48,'#35485d',1.99);
     for(const t of [-1,1])q(x+s*1.63,z+t*.91,.148,.15,1.252,'#455962',.835);
   }
   q(x,z,4.79,.047,.025,'#dde6da',2.192);
   q(x,z,.045,2.78,.257,'#344961',2.22);
   q(x,z,.05,2.78,.042,'#e6e7e5',2.48);
 }
 active=saved;
})();



// 园林照片 16、19、20 的题石和绿瓦书法墙。原片仅作局部 UV，未补写文字。
// 园石按轮廓放样，三个位置在南园按已有花廊、石路与绿篱估排。
;(()=>{
 const A=13,G=axis(445,588,A),pos=(u,v)=>move(445,588,u,v,A);
 let seed=161920;
 const r=()=>((seed=seed*16807%2147483647)/2147483647),pick=xs=>xs[Math.floor(r()*xs.length)];
 const LL=['#a9c846','#97c235','#89af33','#a9c649','#c2d95c','#80a039'];
 const red=['#844454','#673b46','#84444d','#9e555c','#74454d','#8c485a'];
 const green=['#5b7838','#627e40','#769246','#68813e','#95ab4c'];
 const paintStone=['#655847','#817161','#837a68','#736657','#76695c','#978675'];
 const small=new T.IcosahedronGeometry(1,0),TAU=2*Math.PI;
 const src={16:'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=',19:'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=',20:'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs='};
 const maps={};
 function material(k){
   if(maps[k])return maps[k];
   const m=new T.TextureLoader().load(src[k],()=>requestAnimationFrame(()=>{if(typeof draw==='function')draw()}));
   m.colorSpace=T.SRGBColorSpace;m.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
   return maps[k]=new T.MeshStandardMaterial({map:m,roughness:1});
 }
 function surface(name,k,verts,uv,ix){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
   const obj=new T.Mesh(g,material(k));
   obj.name='老一中 · '+name;obj.userData.src='南园原照'+k;obj.receiveShadow=true;obj.castShadow=true;scene.add(obj);
 }
 function stone(k,u,v,a,base,w,h,depth,cx,width,rows){
   const coords=[],uv=[],ix=[],N=32;
   const [x,z]=pos(u,v),Y=rows[0][0],D=Y-rows.at(-1)[0];
   for(let i=0;i<rows.length;i++){
     const [py,lo,hi,weight]=rows[i],end=i===rows.length-1;
     for(let j=0;j<=N;j++){
       const t=(j/N-.5)*TAU,ct=C(t),st=S(t);
       const along=(lo+hi)/2+st*(hi-lo)*.5;
       const X=w*(along-cx)/width;
       const Z=depth*weight*(ct>=0?ct**.52:-((-ct)**.76))*(.5+.018*S(3*t+.6*i)+.014*C(7*t-.65*i));
       const [Xw,Zw]=move(x,z,X,Z,a);
       coords.push(Xw,base+(Y-py)/D*h,Zw);
       // The reverse side uses only an unlettered strip of the same stone.
       const px=ct>=-1e-7?(k===19&&py>353&&along<445?400+(along-326)*.38:along):(k===16?372:k===19?502:202)+st*7;
       uv.push(px/750,1-(ct>=-1e-7?(k===19&&py>353&&along<445?342:py):k===16?400+ct*34:k===19?307+ct*63:388+ct*7)/(k===16?563:500));
       if(i&&j<N){
         let p=i*(N+1)+j,q=p-N-1;
         ix.push(q,q+1,p,p,q+1,p+1)
       }
     }
   }
   const f=(rows.length-1)*(N+1);
   for(let j=1;j<N-1;j++)ix.push(f,f+j,f+j+1,0,j+1,j);
   surface('园石 '+k,k,coords,uv,ix);
 }
 function foliage(u,v,y,x,z,h,p,n){
    const p0=pos(u,v);
    stamp(ball,...p0,y,x*.93,z*.94,h*.93,A,p[1]);
    for(let i=0;i<n;i++){
      const a=i*2.399,L=.12+.99*r()-.2,c=Math.sqrt(Math.max(.01,1-L*L)),f=.12+.21*r();
      stamp(small,...pos(u+x*.88*c*C(a),v+z*.89*c*S(a)),y+h*.92*L,
            f*x,f*z,(f+.04)*h,360*r(),pick(p))
    }
 }
 // 圆形石砌台基、黄绿小叶外圈和紫红内圈，留出园石正面。
 layer('老一中 · 南园砌石与红叶丛');
 const u=58.4,v=7.95,rc=3.83;
 const [x,z]=pos(u,v);
 disk(x,z,rc,.67,'#706454',.65);disk(x,z,rc-.1,.06,'#665340',1.31);
 for(let row=0;row<3;row++){
   for(let j=0;j<24;j++){
     const a=(j+row*.5)*TAU/24;
     box(...pos(u+rc*C(a),v+rc*S(a)),.994,.18,.20,pick(paintStone),A+90+a/rad,.686+row*.217);
   }
 }
 for(let i=0;i<29;i++){
    const a=i*TAU/29;
    foliage(u+3.25*C(a),v+3.25*S(a),1.76,.78,.76,.48+.12*r(),LL,10);
    if(i%2===0&&S(a)>-.47)foliage(u+2.69*C(a),v+2.12*S(a),2.09,.98,.93,.64+r()*.23,red,13)
 }
 for(const [a,b,c,t] of [[55,6,red,3],[64,6,LL,3],[62.55,8.11,red,3.68],[54.6,8.28,green,3.35],[64,-6,red,3.25],[73,-6,red,3]]){
    for(let j=0;j<45;j++){
      const angle=j*2.4,H=r()*1.18-.18,R=Math.sqrt(1-H*H);
      stamp(ball,...pos(a+1.98*R*C(angle),b+1.59*R*S(angle)),1.49+H*(t-1.43)*.84,.28+r()*.36,.38+r()*.22,.31+r()*.16,r()*360,pick(c))
    }
 }
 stone(16,u,v,A+180,1.55,3.39,3.42,2.11,423,150,
 [[449,354,491,.74],[439,349,496,.92],[407,348,500,1],[376,353,497,.97],
 [355,358,474,.84],[333,375,454,.63],[314,397,430,.46],[304,408,421,.2],[303,412,415,.05]]);
 // 绿瓦墙在原有树列之后，不截断通往东西园路的岔道。
 layer('老一中 · 绿瓦书法墙');
 const mid=60.3,V=20.7;
 G(mid,V,34,.44,3.8,'#e1d8c1',.61);
 G(mid,V,34.4,.7,.42,'#9d927d',.67);
 G(mid,V,34.15,.65,.18,'#aa9b82',4.16);
 for(let i=-4;i<=4;i++){
   G(mid+i*4.16,V,.37,.56,3.38,'#cec3a8',.87);
   G(mid+i*4.16,V,.48,.72,.12,'#c5b79e',4.08);
 }
 for(const d of [-1,1]){
   const a=new T.BoxGeometry(34.69,.14,.92).rotateX(d*.39).toNonIndexed();
   stamp(a,...pos(mid,V+d*.36),4.58,1,1,1,A,'#214a3c');
   const tile=new T.CylinderGeometry(.071,.088,.97,6).rotateX(d*1.18).toNonIndexed();
   for(let i=-65;i<=65;i++)stamp(tile,...pos(mid+i*.264,V+d*.38),4.70,1,1,1,A,i%4?'#2d5f46':'#417657');
 }
 G(mid,V,34.64,.23,.2,'#234738',4.85);
 const verts=[],uv=[],ix=[];
 for(let i=0;i<8;i++){
   const center=mid+(i-3.5)*4.16;
   for(let j=-1;j<=1;j++){
     const U=center+j*1.18;
     G(U,V-.246,1.05,.078,2.04,'#95816b',1.68);
     const at=verts.length/3,bounds=[[17,367,36,408],[51,368,67,408],[84,368,105,405]][(i+4+j)%3];
     for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
       const [X,Z]=pos(U+.49-a*.98,V-.29);
       verts.push(X,1.726+b*1.947,Z);
       uv.push(bounds[a?2:0]/750,1-bounds[b?1:3]/563)
     }
     ix.push(at,at+1,at+2,at,at+2,at+3)
   }
 }
 surface('书法墙嵌板',16,verts,uv,ix);
 // 草坪第二块园石。面前保留照片里的浅色小石凳与棕榈叶。
 const m=67.3,n=-4.44;
 stone(19,m,n,A,.70,3.94,4.19,2.19,438,232,
 [[403,348,542,.67],[371,329,549,.86],[352,324,549,.96],[320,330,548,.98],[263,337,547,1],
 [213,363,519,.76],[184,382,477,.51],[170,402,459,.29],[168,422,437,.05]]);
 layer('老一中 · 园石与棕榈');
 // 不带 UV 的内芯供原有碰撞网格拾取，尺寸缩在放样石身内部。
 G(m,n,2.83,1.16,2.52,'#65594b',.78);
 G(u,v,1.99,1.04,2.1,'#654a47',1.63);
 stamp(ball,...pos(m-.71,n+1.13),1.33,.83,.54,.28,A,'#bfb7aa');
 for(let s of [-1,1])stamp(ball,...pos(m-.71+.556*s,n+1.21),1.013,.225,.347,.44,A,'#aaa395');
 for(let t=0;t<15;t++){
   const a=t*TAU/15;
   if(S(a)>.46&&C(a)<.43)continue;
   foliage(m+1.94*C(a),n+S(a),.884,.41,.35,.29,green,7)
 }
 for(let k=0;k<4;k++)foliage(m-3.2+2.28*k,n-2.95,1.98,1.5,1.4,1.2+.32*r(),red,18);
 const palmU=m-3.82,palmV=n+.31;
 disk(...pos(palmU,palmV),.14,1.75,'#6c6040',.67);
 for(let j=0;j<11;j++){
    const turn=j*TAU/11,len=.91+r()*.54;
    for(let i=-4;i<=4;i++){
       const a=turn+.102*i,root=pos(palmU,palmV),tip=pos(palmU+C(a)*len,palmV+S(a)*len);
       const dy=.84*C(turn*4)+.26*S(i),d=Math.hypot(dy,len);
       const blade=new T.ConeGeometry(.095,d,4,1).rotateX(Math.acos(dy/d)).toNonIndexed();
       stamp(blade,(root[0]+tip[0])/2,(root[1]+tip[1])/2,2.39+.5*dy,1,1,1,A+a/rad-90,pick(green));
    }
 }
 // 石径边的小题石，参考图 20。置于原有石栏左外侧。
 const p=-8.7,q=-3.65;
 G(p,q,1.12,1.74,.39,'#989992',.68);
 stone(20,p,q,A+90,1.03,1.98,1.64,1.02,229,99,
 [[406,200,256,.69],[398,189,263,.86],[384,184,272,1],[369,194,271,.9],[354,200,263,.88],
 [346,218,251,.72],[335,230,247,.39],[333,235,239,.04]]);
})();


// 旧图 wx1814 和 2026-10-02 两角度。对应关系为左侧方砖、圆池，右侧叠石、苏铁及水面。
;(()=>{
 const prev=active,[X,Z]=move(445,588,39,0,13),a=193,g=axis(X,Z,a),at=(u,v)=>move(X,Z,u,v,a);
 let rseed=8627;const r=()=>((rseed=rseed*16807%2147483647)/2147483647),pick=ls=>ls[Math.floor(r()*ls.length)];
 const TAU=2*Math.PI,geo=new T.IcosahedronGeometry(1,0);
 const dot=(u,v,y,w,d,h,c)=>stamp(geo,...at(u,v),y,w,d,h,r()*360,c);
 const rod=(x,v,y,X,V,Y,w,c)=>{
  const D=new T.Vector3(X-x,Y-y,V-v),L=D.length();
  const b=new T.CylinderGeometry(w*.62,w,L,6).toNonIndexed();
  b.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),D.normalize()));
  stamp(b,...at((x+X)/2,(v+V)/2),(y+Y)/2,1,1,1,a,c);b.dispose()
 };
 layer('一中 · 南园浅砖与弧形花池');
 g(0,0,28,19,.34,'#989789',.64);
 // 一整块可行走的砖地。细缝在材质中按局部坐标绘制，避免每块砖都进入碰撞网格。
 g(0,0,28,19,.051,'#d1cbbd',.98);
 const greens=['#425b31','#547039','#627a37','#365536','#284528','#48612e'];
 function bed(u,v,R){
   disk(...at(u,v),R-.23,.74,'#614f39',1.02);
   for(let k=0;k<3;k++)for(let j=0;j<32;j++){
    let t=(j+.5*(k%2))/32*TAU;
    box(...at(u+R*C(t),v+R*S(t)),.38,R*.192,.272,pick(['#b5b5a5','#929887','#858776','#acaa9d','#b4ac97']),a+t/rad,1.03+k*.284);
   }
 }
 bed(-5.62,1.14,3.7);bed(-7.7,-5.9,3.01);
 layer('一中 · 南园松枝及绿篱');
 for(const [x,z,s] of [[-5.95,1.05,1],[-7.9,-5.83,.78]]){
   rod(x,z,1.35,x+.29,z,5.72*s,.31,'#544335');
   for(let i=0;i<10;i++){
    let t=2.4*i,L=(1-i*.080)*2.2*s,u=x+C(t)*L,v=z+S(t)*L,h=3.26+i*.46*s;
    rod(x+.17,z,h-1.02,u,v,h,.147,'#665139');
    for(let j=0;j<44;j++){
     let b=r()*TAU,k=Math.sqrt(r())*1.57*(i>6?.73:1);
     dot(u+C(b)*k,v+S(b)*k,h+.27*(1-k)+.17*r(),.35+r()*.4,.43+r()*.26,.18+r()*.19,pick(k>1?greens:greens.slice(1,4)));
    }
   }
 }
 for(let i=0;i<310;i++){
  let t=r()*TAU,k=Math.sqrt(r())*3.23;
  dot(-5.62+C(t)*k,1.14+S(t)*k,1.97+r()*.36,.43,.48,.35,pick(greens));
 }
 for(let i=0;i<17;i++){
   let x=-13+r()*26,z=-8.26+r()*2.1;
   if(x<.3&&x>-10)continue;
   stamp(ball,...at(x,z),2.7,2.48,1.88,1.9,r()*300,pick(greens));
 }
 // 不规则岸线，按照片排放圆石。水面不规则多边形上叠加轻微高光。
 layer('一中 · 南园池岸');
 const edge=t=>[6.68+(5.12+.59*S(3*t))*C(t),-.72+(5.59+.41*C(5*t))*S(t)];
 const line18=Array.from({length:72},(_,j)=>at(...edge(j*TAU/72)));
 // 岸石内嵌矮柱供角色碰撞检测。
 shape(line18,.61,'#443e34',.43);
 let shapeW=new T.Shape(line18.map(([x,z])=>new T.Vector2(x,-z)));
 const pond=new T.Mesh(new T.ShapeGeometry(shapeW).rotateX(-Math.PI/2),new T.ShaderMaterial({
  vertexShader:'varying vec3 wp; void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 wp;
   void main(){
    float q=.34*sin(wp.z*12.+13.*sin(wp.x*1.5+wp.z))+sin(wp.z*17.+sin(wp.x*6.))*.24;
    float b=sin(wp.x*2.+.18*q)*cos(wp.z*1.2+.1*q);
    vec3 base=mix(vec3(.009,.014,.011),vec3(.053,.066,.055),clamp(.37+.24*q+b*.31,0.,1.));
    float t=pow(1.-abs(normalize(cameraPosition-wp).y),4.);
    gl_FragColor=vec4(base+t*vec3(.085,.116,.11),1.);
    #include <colorspace_fragment>
   }`
 }));
 pond.position.y=1.09;pond.name='一中 · 南园小池';scene.add(pond);
 for(let j=0;j<52;j++){
  const [x,z]=edge(j/52*TAU);
  if(j%2===0)disk(...at(x,z),.37,.61,'#5e554a',.99);
  stamp(ball,...at(x,z),1.34,.44+.39*r(),.28+r()*.48,.18+r()*.35,j*157,pick(['#65584d','#766658','#6d6557','#89735e','#675e51']));
 }
 layer('一中 · 南园叠石');
 function karst(x,z,h,w){
   const b=new T.IcosahedronGeometry(1,h>2?3:1),p=b.attributes.position,seed=r()*9;
  for(let i=0;i<p.count;i++){
   let X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=.96+.18*S(X*9+seed+Z*4)*C(Y*7.4+X)+.073*S(Y*31+Z*21);
   p.setXYZ(i,X*k*(1-.29*Y)+.16*Y,Y+.088*C(X*9+Z*4),Z*k);
  }
  b.computeVertexNormals();
  stamp(b,...at(x+1,z),1.03+h*.455,w,w*.83,h*.538,r()*38,pick(['#777770','#88898c','#828483','#999993','#767472','#b3b1ab']));b.dispose();
 }
 for(const [x,v,h,w] of [[.37,-1.4,6.4,.82],[1.25,-1.3,5.2,.62],[-.29,-.55,4.5,.52],[.91,.13,3.48,.95],[1.24,1.05,3.12,.65],[1.95,1.92,2.34,.57],[2.39,2.97,1.83,.41],[3.45,3.81,1.03,.47],[.64,-2.7,2.24,.73]]){
   karst(x,v,h,w);
   for(let j=0;j<6;j++)karst(x+(r()-.5)*1.89*w,v+.4*r(),h*(.18+.64*r()),w*(.37+.39*r()));
 }
 layer('一中 · 南园苏铁');
 function palm(x,z,h){
   disk(...at(x,z),.34,h,'#5c4431',1.07);
   for(let i=0;i<46;i++){
    let t=i*2.399,L=1.68+1.13*r(),f=1.04+3.93*r();
    function pt(s,b=0){return [x+C(t)*s*L-b*S(t),z+S(t)*s*L+b*C(t),1.08+h+3.72*s-f*s*s]}
    let col=pick(['#254526','#21472d','#466a32','#425828','#34643a']);
    for(let j=0;j<10;j++){
      let s=j/10;rod(...pt(s),...pt(s+.1),.035,'#5b6936');
      for(let d of [-1,1]){
       let [X,V,Y]=pt(s+.118,d*.39*S(s*2.87));
       rod(...pt(s),X,V,Y+.046,.055,col);
      }
    }
   }
 }
 palm(9.76,3.29,1.48);palm(-4.76,-5.73,2.27);palm(10.72,.41,1.21);
 // 花池叶缘单独铺设小叶片。与大树的几何体分离，保留石岸和砖缝。
 layer('一中 · 南园细叶');
 const leaf=new T.OctahedronGeometry(1);
 for(let j=0;j<1100;j++){
   const a0=r()*TAU,k=Math.sqrt(r())*3.37,h=2.42+.21*(1-k*.28)+.18*r();
   stamp(leaf,...at(-5.62+C(a0)*k,1.14+S(a0)*k),h,.16,.069,.048,r()*360,pick(greens));
 }
 for(let j=0;j<1250;j++){
   const i=Math.floor(10*r()),t=2.4*i,L=(1-i*.080)*2.2,u=-5.95+C(t)*L,v=1.05+S(t)*L;
   const b=r()*TAU,k=Math.sqrt(r())*1.94*(i>6?.74:1);
   let h=3.26+i*.46+.28*(1-k)+.25+.19*r();
   stamp(leaf,...at(u+C(b)*k,v+S(b)*k),h,.23,.071,.108,r()*360,pick(greens));
 }
 // 2018 照片中可见的后排褐色题石和两块提示牌，文字不可辨。
 layer('一中 · 南园题石及提示牌');
 // 后排题石藏在矮绿篱中，照片不足以确认刻字。
 const marker=new T.IcosahedronGeometry(1,2),mp=marker.attributes.position;
 for(let i=0;i<mp.count;i++){
   let x=mp.getX(i),y=mp.getY(i),z=mp.getZ(i);
   mp.setXYZ(i,x*(1-.21*y)-.18*y,y+.08*C(4*x+z),z*(.77+.1*S(7*x+3*y)));
 }
 marker.computeVertexNormals();
 stamp(marker,...at(-1.47,-6.43),2.26,1.54,1.17,2.05,a+24,'#916350');
 marker.dispose();
 for(let i=0;i<26;i++){
   const t=i*TAU/26,u=-1.47+2.01*C(t),v=-6.43+1.53*S(t);
   box(...at(u,v),.32,.53,.46,'#a9a595',a+t/rad,1.031);
   dot(u,v,1.69,.57,.51,.49+r()*.29,pick(greens));
 }
 for(let [u,v,col] of [[-9.22,2.65,'#376581'],[8.34,5.38,'#ae892e']]){
   g(u,v,1.66,.12,.94,'#777668',1.64);g(u,v+.082,1.47,.05,.76,col,1.71);
   for(let k of [-1,1])g(u+.65*k,v,.073,.11,.81,'#5d5f54',.98);
 }
 layer('一中 · 南园花篱');
 for(let i=0;i<48;i++){
   const t=TAU*r(),k=2.45+.82*r(),u=-5.62+k*C(t),v=1.14+k*S(t),h=2.65+.17*r();
   for(let j=0;j<5;j++)stamp(leaf,...at(u+.067*C(j*1.257),v+.067*S(j*1.257)),h,.077,.07,.052,72*j,j%2?'#ed3463':'#c82e4c');
   dot(u,v,h+.045,.033,.033,.03,'#ecb052');
 }
 active=prev;
})();

// Add sparse leaf tips at the silhouette and break up uniform shrub colours.
;(()=>{
 let sd=93084;
 const next=()=>(sd=sd*16807%2147483647)/2147483647;
 const save=active;
 layer('南园和内院 · 灌木细叶');
 const a=active;
 for(const label of ['一中 · 内院花池与雕塑','老一中 · 南园砌石与红叶丛','老一中 · 园石与棕榈']){
  const {p,n,c}=parts[label],large=label.includes('内院');
  for(let j=0;j<p.length;j+=9){
   const red=c[j]>.113&&c[j]>c[j+1]*1.95&&c[j+2]>.053;
   const green=c[j+1]>c[j+2]*1.39&&c[j+1]>c[j]*1.14;
   if(!(green||red)||p[j+1]<.81||n[j+1]<-.38||!large&&next()>.37)continue;
   const v=(k,d)=>p[j+k+d]-p[j+d];
   const area=Math.hypot(v(3,0),v(3,1),v(3,2))*Math.hypot(v(6,0),v(6,1),v(6,2));
   if(area>5.2)continue;
   const count=large?Math.min(6,Math.floor(area*4+next())):1;
   for(let i=0;i<count;i++){
    const u=next(),w=(1-u)*next();
    const at=k=>p[j+k]+u*v(3,k)+w*v(6,k);
    const X=at(0),Y=at(1),Z=at(2),a0=next()*Math.PI*2,r=(large?.127:.082)*(.62+.8*next()),dx=r*C(a0),dz=r*S(a0);
    // A second scale of leaves softens silhouettes in the teaching courtyard.
    if(large&&green&&j%117===0&&i===0&&Y>1.3)
      leafPositions.push([X,Y,Z,.32+.09*S(j),.28,.97,false]);
    const h=r*(next()-.26),color=(.73+next()*1.58);
    const tip=[X+dx,Y+h+.044,Z+dz],left=[X+.38*dz,Y-.011,Z-.38*dx],base=[X-dx,Y-h,Z-dz],right=[X-.38*dz,Y+.021,Z+.38*dx];
    for(const point of [tip,left,right,left,base,right]){
      a.p.push(...point);
      a.n.push(-S(a0)*.6,.8,C(a0)*.6);
      const k=color*(point===tip?1.16:point===base?.62:1);
      for(let h=0;h<3;h++)a.c.push(Math.min(1,c[j+h]*k))
    }
   }
  }
 }
 active=save;
})();


// 沿2018年操场校道加细枝、外围小叶簇。独立批次不参与行走碰撞。
;(()=>{
 const prev=active;
 let seed=180423;const dice=()=>((seed=seed*16807%2147483647)/2147483647);
 const twig=new T.CylinderGeometry(.038,.081,1,5,1,true).toNonIndexed();
 const tuft=new T.IcosahedronGeometry(1,0);
 function fork(x,y,z,X,Y,Z){
   const d=new T.Vector3(X-x,Y-y,Z-z),len=d.length();
   const seg=twig.clone().scale(1,len,1);
   seg.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
   stamp(seg,(x+X)/2,(z+Z)/2,(y+Y)/2,1,1,1,0,'#594a37');seg.dispose();
 }
 layer('一中 · 校道枝梢与细叶');
 for(const [x,z,r] of treeOrigins){
   if(x<316||x>485||z<233||z>536)continue;
   const onWalk=isWalkTree(x,z);
   layer(onWalk?'旧校道 · 树冠和树干':'一中 · 校道枝梢与细叶');
   const h=4.4+r*1.08;
   for(let j=0;j<8;j++){
     const a=j*2.399+x,v=r*(.58+dice()*.39),u=x+v*C(a),w=z+v*S(a),y=h-r*(.07+.36*dice());
     fork(x,h*.55,z,u,y,w);
     for(let side of [-1,1]){
       const X=u+1.06*C(a+side),Z=w+1.06*S(a+side),Y=y+.24+dice();
       fork(u,y,w,X,Y,Z);
       leafPositions.push([X,Y,Z,.71+dice()*.52,.61+dice()*.43,.97,onWalk]);
     }
   }
 }
 layer('一中 · 校道枝梢与细叶');
 // 内院东南角可辨的高树和修剪过的种植床，沿用已有植床位置。
 const at=(u,v)=>move(448,341,u,v,13);
 const [x,z]=at(28,10.2);
 disk(x,z,.26,9.18,'#715946',1.14);
 treeOrigins.push([x,z,4.09]);
 for(let j=0;j<9;j++)for(let i=0;i<7;i++){
   const a=i*2.399+j,r=3.41-j*.331,h=4.76+j*.91;
   const X=x+.72*r*C(a),Z=z+.72*r*S(a);
   fork(x,h+.27,z,X,h-.32,Z);
   stamp(tuft,X,Z,h,r*.62,r*.54,.85,dice()*360,['#345541','#315745','#40643b','#4d7141'][i%4]);
   leafPositions.push([X,h,Z,r*.65,.92,1.04]);
 }
 for(let s of [-1,1])for(let t of [-1,1]){
   for(let i=0;i<84;i++){
     const edge=i%2===0;
     const [u,v]=at(s*(25+(edge?5.9:11.5*(dice()-.5))),t*(9.35+(edge?9*(dice()-.5):-4.38)));
     stamp(tuft,u,v,1.78+dice()*.23,.58,.53,.62,dice()*360,['#577445','#6a883f','#375937','#466331'][i%4]);
   }
 }
 // 修剪灌木表面留出细枝的透光空隙，避免叶片被球形底模吞没。
 function crown(u,v,y,rx,ry,rz,n){
   const [x,z]=at(u,v);
   for(let j=0;j<n;j++){
     const t=2.39996*j,b=(j+.5)/n*1.85-.85,d=Math.sqrt(1-b*b),r=.21+.17*dice();
     leafPositions.push([x+rx*d*C(t),y+ry*b,z+rz*d*S(t),r,.79*r,1.1]);
   }
 }
 for(let i=0;i<8;i++)crown(7*C(i*Math.PI/4),7*S(i*Math.PI/4),2.29,2.14,1.62,1.91,68);
 for(const s of [-1,1])for(const t of [-1,1]){
   crown(7.2*s,12.3*t,4.07,1.95,2.08,2.03,95);
   crown(7.2*s,12.3*t,5.11,1.34,1.59,1.42,51);
   for(let j=-1;j<=1;j++)crown(19.8*s,9.35*t+j*3.35,1.95,1.45,.94,1.68,32);
 }
 twig.dispose();tuft.dispose();active=prev;
})();

// Carve out the doorway in the actual elevation and railing meshes; preserve all vertex attributes.
;(()=>{
 const origin=move(467,309,-39.06,18.25,13),c=C(13*rad),s=S(13*rad);
 const proj=(x,y,z,a)=>a===0?(x-origin[0])*c+(z-origin[1])*s:a===1?y:-(x-origin[0])*s+(z-origin[1])*c;
 const planes=[[0,-1.63,1],[0,1.63,-1],[1,1.68,1],[1,6.02,-1],[2,-9.8,1],[2,.45,-1]];
 for(const trim of [planes,[[0,3.08,1],[0,21.98,-1],[1,6.127,1],[1,12.76,-1],[2,-31.67,1],[2,-12.01,-1]]])for(const part of Object.values(parts)){
  if(!/一中 · 建筑 02|一中 · 内院外廊|一中 · 教学内院楼梯口/.test(part.name))continue;
  const p=[],n=[],k=[];
  function emit(q){for(let i=1;i+1<q.length;i++)for(const o of [q[0],q[i],q[i+1]]){
   p.push(o[0],o[1],o[2]);n.push(o[3],o[4],o[5]);k.push(o[6],o[7],o[8])
  }}
  for(let i=0;i<part.p.length;i+=9){
   let q=[i,i+3,i+6].map(j=>[...part.p.slice(j,j+3),...part.n.slice(j,j+3),...part.c.slice(j,j+3)]);
   for(const [axis,h,d] of trim){
    if(!q.length)break;
    const inside=[],outside=[],f=o=>(proj(o[0],o[1],o[2],axis)-h)*d;
    for(let j=0;j<q.length;j++){
     const a=q[j],b=q[(j+1)%q.length],u=f(a),v=f(b);
     (u>=0?inside:outside).push(a);
     if((u>=0)!==(v>=0)){
      const t=u/(u-v),o=a.map((x,i)=>x+(b[i]-x)*t);
      inside.push(o);outside.push(o);
     }
    }
    emit(outside);q=inside;
   }
  }
  part.p=p;part.n=n;part.c=k;
 }
 layer('一中 · 可进出的楼梯门厅');
 const p=axis(467,309,13);
 p(-39.06,15.86,3.3,5.49,.16,'#888582',1.52);
 for(const dir of [-1,1]){
  p(-39.06+dir*1.69,16.16,.12,3.58,4.39,'#cdc9be',1.68);
  p(-39.06+dir*1.664,17.93,.114,.125,4.39,'#535d5b',1.68);
 }
 p(-39.06,17.95,3.48,.11,.13,'#475353',5.93);
 p(-39.06,17.96,3.31,.22,.037,'#95948a',1.69);
})();


// 园景位置沿用南园局部坐标。春季植物、器物比例和缺失的背面依据影像推估。
const gardenSprays=[];
;(()=>{
 const saved=active,at=(u,v)=>move(445,588,u,v,13),G=axis(445,588,13),turn=Math.PI*2;
 let seed=190401;
 const r=()=>((seed=seed*16807%2147483647)/2147483647);
 function drawMesh(g,m,title){
   const o=new T.Mesh(g,m);o.name=title;o.receiveShadow=true;scene.add(o);return o;
 }
 function sheet(w,h,make){
   const c=document.createElement('canvas');c.width=w;c.height=h;make(c.getContext('2d'));
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
 }
 function panel(x,z,y,w,h,a,map,title){
   const o=drawMesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.75}),title);
   o.position.set(x,y,z);o.rotation.y=-a*rad;return o;
 }
 function paving(u,v,w,d,y,mat,title){
   const [x,z]=at(u,v),o=drawMesh(new T.PlaneGeometry(w,d),mat,title);
   o.position.set(x,y,z);o.rotation.order='YXZ';o.rotation.y=-13*rad;o.rotation.x=-Math.PI/2;return o;
 }
 const shade=sheet(256,256,c=>{
   const g=c.createRadialGradient(128,128,0,128,128,128);
   g.addColorStop(0,'#201c15b0');g.addColorStop(.62,'#1e1b18a0');g.addColorStop(1,'#201c1500');
   c.fillStyle=g;c.fillRect(0,0,256,256);
 });
 const occlusion=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false});
 function shadow(u,v,w,d,y=.706){paving(u,v,w,d,y,occlusion,'园林 · 树荫')}
 function tuft(u,v,y,w,h,d,color,number=44){
   const [x,z]=at(u,v);
   gardenSprays.push([x,y,z,w,h,d,color,number]);
 }
 // Ze Garden. The walk has irregular flags, low squared stones and flowering branches at its far end.
 const flags=sheet(1536,320,c=>{
   c.fillStyle='#68665c';c.fillRect(0,0,1536,320);
   const cols=21,rows=5;
   const nodes=Array.from({length:rows+1},(_,j)=>Array.from({length:cols+1},(_,i)=>
      [1536/cols*(i+(i&&i<cols?(r()-.5)*.77:0)),64*(j+(j&&j<rows?(r()-.5)*.56:0))]));
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
     const gray=159+Math.floor(48*r());c.fillStyle='rgb('+(gray+9)+','+(gray+7)+','+gray+')';
     c.beginPath();for(const p of [nodes[j][i],nodes[j][i+1],nodes[j+1][i+1],nodes[j+1][i]])c.lineTo(...p);
     c.closePath();c.fill();c.lineWidth=1.7;c.strokeStyle='#837e72';c.stroke();
     if(r()<.41){c.beginPath();c.moveTo(...nodes[j][i]);c.lineTo(...nodes[j+1][i+1]);c.stroke()}
   }
   for(let i=0;i<42000;i++){
     c.fillStyle=r()<.52?'#483f2b1f':'#fff7e329';c.fillRect(1536*r(),320*r(),1+r()*3,1+r()*2);
   }
 });
 const pavingMat=new T.MeshStandardMaterial({map:flags,roughness:.89});
 paving(6.15,0,37.15,4.17,.976,pavingMat,'泽园 · 不规则拼石');
 paving(51.35,-14.33,24,3.15,.712,pavingMat,'地动仪 · 入口石径');
 layer('园林 · 石径与园凳');
 G(-8.7,-3.65,1.22,1.96,.45,'#777672',.71);
 for(const sign of [-1,1]){
   G(8,sign*2.86,.78,.78,4.65,'#c0bbae',1.08);
   G(8,sign*2.86,.91,.91,.18,'#a69e93',5.72);
   for(let j=0;j<5;j++){
     const u=51.5+j*4,v=sign<0?-19.05:16.42;
     G(u,v,3.14,.81,.19,'#b6b5a9',1.47);
     for(const d of [-1,1])G(u+d*1.17,v,.27,.7,.81,'#99978e',.68);
   }
 }
 // 2019 年地动仪照片。旋转成形的铜器、环耳、八组龙首与承珠蟾蜍。
 const U=66,V=-14.8,[cx,cz]=at(U,V);
 disk(cx,cz,3.84,.29,'#78766e',.68);disk(cx,cz,3.66,.22,'#b5a68c',.96);
 for(let i=0;i<42;i++){
   const a=i*turn/42;
   box(...at(U+3.67*C(a),V+3.67*S(a)),.54,.28,.32,i%3?'#969181':'#a7a597',103+a/rad,.71);
 }
 shadow(U,V,10,10,.696);
 const pieces=[[],[],[]],tones=[0xc59f62,0xe2c384,0x725536];
 function piece(geometry,k,x=0,y=0,z=0,rx=0,ry=0,rz=0){
   const g=geometry.index?geometry.toNonIndexed():geometry;
   g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z);
   pieces[k].push(g);if(g!==geometry)geometry.dispose();
 }
 const profile=[[.01,1.17],[1.73,1.17],[1.74,1.34],[1.52,1.42],[1.43,1.63],[1.87,2.53],
   [2.08,3.24],[2.13,3.92],[2.04,4.46],[1.88,4.91],[1.58,5.31],[1.21,5.62],[.53,5.82],[0,5.87]];
 piece(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),64),0);
 for(const [radius,y,w,k] of [[1.72,1.36,.068,1],[1.81,2.43,.064,2],[2.097,4.38,.052,1],
   [1.94,4.84,.081,1],[1.15,5.65,.062,2],[.43,5.84,.037,1]]){
   piece(new T.TorusGeometry(radius,w,7,56),k,0,y,0,Math.PI/2);
 }
 for(let j=0;j<8;j++){
   const a=j*turn/8+.16;
   const pt=(x,y,z)=>new T.Vector3(x*C(a)+z*S(a),y,z*C(a)-x*S(a));
   function oval(x,y,z,w,h,d,k){
     piece(new T.SphereGeometry(1,10,7).scale(w,h,d),k,...pt(x,y,z).toArray(),0,a);
   }
   function rope(pts,size,k){
     const line=new T.CatmullRomCurve3(pts.map(p=>pt(...p)));
     piece(new T.TubeGeometry(line,12,size,6),k);
   }
   if(!(j%2))piece(new T.TorusGeometry(.208,.066,8,20),1,...pt(0,5.79,1.12).toArray(),0,a);
   rope([[.02,5,1.83],[-.076,4.53,2.14],[.11,3.92,2.26],[0,3.29,2.18],[0,2.89,2.39]],.106,0);
   for(let i=0;i<10;i++)oval(.1*S(i*.7),4.68-i*.174,2.21+.13*S(i*.32),.132,.053,.08,1);
   oval(0,2.85,2.38,.255,.256,.33,0);oval(0,2.71,2.65,.21,.135,.23,1);
   oval(0,2.51,2.64,.118,.118,.118,1);
   for(const s of [-1,1]){
     oval(.17*s,2.92,2.55,.079,.086,.077,2);
     rope([[.095*s,3,2.32],[.24*s,3.3,2.31],[.23*s,3.48,2.43]],.043,1);
     for(let i=0;i<3;i++)rope([[0,3.14+i*.12,2.26],[.15*s,2.88+i*.13,2.52],[.43*s,2.75+i*.08,2.44]],.039,1);
     rope([[0,4.31,2.21],[.34*s,4.16,2.21],[.39*s,3.9,2.24]],.043,1);
     oval(.207*s,1.34,2.92,.14,.16,.24,0);
     oval(.108*s,1.79,2.726,.052,.058,.06,2);
   }
   oval(0,1.46,2.87,.271,.244,.332,0);oval(0,1.67,2.717,.24,.149,.218,1);
 }
 pieces.forEach((list,k)=>{
   const geom=new T.BufferGeometry();
   for(const key of ['position','normal']){
     const data=new Float32Array(list.reduce((n,g)=>n+g.attributes[key].array.length,0));
     let off=0;for(const g of list){const a=g.attributes[key].array;data.set(a,off);off+=a.length}
     geom.setAttribute(key,new T.BufferAttribute(data,3));
   }
   list.forEach(g=>g.dispose());
   const material=new T.MeshStandardMaterial({color:tones[k],metalness:.41,roughness:.46});
   material.onBeforeCompile=sh=>{
     sh.vertexShader='varying vec3 brassP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbrassP=position;');
     sh.fragmentShader='varying vec3 brassP;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 b=brassP*17.;
       float speck=fract(5678.12*sin(dot(floor(b*4.),vec3(47.,7.31,19.1))));
       float patina=sin(b.y*.4+sin(b.z*1.44))+cos(b.z*.62+sin(b.x*.74))+sin(b.x*1.3);
       diffuseColor.rgb*=.93+.05*patina+.14*speck;
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.086,.14,.109),smoothstep(2.26,3.4,patina+speck)*.49);
     `);
   };
   const m=drawMesh(geom,material,'园林 · 地动仪');m.castShadow=true;m.position.set(cx,0,cz);m.rotation.y=-13*rad;
 });
 // The long wall has dark recessed stone panels, green barrel tiles and a brick walk.
 const tablets=sheet(3072,256,c=>{
   c.fillStyle='#ded6c5';c.fillRect(0,0,3072,256);
   for(let y=0;y<256;y+=16)for(let x=-(y%32?16:0);x<3072;x+=32){
     c.strokeStyle='#ada59a';c.lineWidth=.72;c.strokeRect(x,y,32,16);
   }
   function slab(x,w){
     c.fillStyle='#b4a89c';c.fillRect(x-2,11,w+5,229);
     c.fillStyle='#242629';c.fillRect(x,11,w,226);
     for(let i=0;i<500;i++){
       c.fillStyle=r()<.53?'#88817040':'#c3c3bf19';c.fillRect(x+w*r(),11+r()*225,r()*5,.9);
     }
     c.fillStyle='#151619';c.fillRect(x,11,w,4);
   }
   // One readable horizontal heading. Other distant strokes indicate layout only.
   for(let i=0;i<24;i++){
     if(i===10){
       slab(i*128+8,365);c.fillStyle='#d4b46e';c.textAlign='center';c.font='bold 57px KaiTi,serif';
       c.fillText('長 相 學 教',i*128+186,94);
       for(let a=0;a<14;a++)for(let b=0;b<6-(a%3===0?2:0);b++){
         c.save();c.translate(i*128+30+a*24,122+b*18);c.strokeStyle='#bb995d';c.lineWidth=1.65;
         for(let q=0;q<7;q++){
           c.beginPath();c.moveTo(-7+12*r(),-6+11*r());
           c.quadraticCurveTo(-6+10*r(),-8+13*r(),-4+10*r(),-6+14*r());c.stroke();
         }
         c.restore();
       }
       i+=2;continue;
     }
     const left=i*128+13;slab(left,102);
     const rows=i%3===0?8:12,cols=i%3===0?3:5;
     for(let j=0;j<cols;j++)for(let k=0;k<rows-Math.floor(r()*2);k++){
       const x=left+12+(j+.49)*(79/cols),y=23+(k+.55)*195/rows;
       c.save();c.translate(x,y);c.scale(4/cols,4/cols);c.strokeStyle=r()<.7?'#c9ac6c':'#ad8f55';c.lineWidth=1.9;
       for(let a=0;a<6;a++){
         c.beginPath();c.moveTo(r()*9-5,r()*11-5);c.quadraticCurveTo(r()*8-3,r()*10-4,r()*12-6,r()*13-6);c.stroke();
       }
       c.restore();
     }
   }
 });
 panel(...at(60.3,20.32),2.81,33.3,2.77,193,tablets,'碑林 · 教學相長与书法嵌板示意');
 const tilePath=sheet(2048,256,c=>{
   c.fillStyle='#746c62';c.fillRect(0,0,2048,256);
   for(let i=0;i<120;i++)for(let j=0;j<15;j++){
     const l=Math.round(56+r()*12);
     c.fillStyle='hsl('+(17+11*r())+',19%,'+l+'%)';c.fillRect(i*17.1,j*17.1,16.25,16.25);
   }
 });
 paving(60.3,18.29,34,3.99,.721,new T.MeshStandardMaterial({map:tilePath,roughness:.62}),'碑林 · 小方砖');
 for(let j=0;j<21;j++)tuft(44+j*1.59,15.37,1.42,1.28,.78,1.15,j%5===1?0x934553:0x6e9037,55);
 for(let j=0;j<19;j++)tuft(47+r()*23,21.55,5.56+r()*.86,1.52,1.07,1.32,0x487434,45);
 for(let i=0;i<7;i++)for(let j=0;j<3+i%4;j++)tuft(52+i*.18+.14*S(j),19.92,4.96-j*.27,.39,.33,.36,0x6e912e,9);
 // Foliage on existing planting beds; preserve clearances across all garden paths.
 for(let i=0;i<34;i++){
   const a=i*turn/34;
   tuft(58.4+3.28*C(a),7.95+3.28*S(a),1.78,.86,.52,.88,0xb1ce36,32);
   if(S(a)>-.52)tuft(58.4+2.32*C(a),7.95+2.47*S(a),2.31,.86,.94,1,0x90384c,36);
 }
 for(const [x,z,c] of [[55,6,0x913f5a],[64,6,0x8dac39],[62.55,8.11,0x813754],[54.6,8.28,0x577b42],
   [64,-6,0x814351],[73,-6,0x8c414a],[59,-10.25,0x954456],[68,-19.4,0x446634],[65,-19.1,0x649435]]){
   tuft(x,z,1.92,3.08,1.59,2.58,c,248);shadow(x,z,7.34,6.22)
 }
 for(let i=0;i<12;i++){
   const a=i*turn/12;
   if(C(a)<-.4&&Math.abs(S(a))<.45)continue;
   tuft(U+3.32*C(a),V+3.32*S(a),1.31,.81,.38,.82,0x7f9b41,40);
 }
 for(let side of [-1,1])for(let j=0;j<9;j++){
   const u=-12.1+4*j,v=side*6.97;
   tuft(u,v,2,2.64,1.86,2.03,j%4===0?0x924656:0x739f2b,178);shadow(u,v,6.44,5.01);
 }
 // Break up near-camera tree crowns without changing the old overview tree positions.
 for(const [x,y,z,w,h,ratio] of leafPositions){
   const u=(x-445)*C(13*rad)+(z-588)*S(13*rad),v=(z-588)*C(13*rad)-(x-445)*S(13*rad);
   if(w>1.15&&u>-76&&u<82&&Math.abs(v)<19)
     gardenSprays.push([x,y,z,w,h,w*ratio,0x588138,24]);
 }
 // Slender limbs carry much smaller sprays than the old camphors.
 layer('园林 · 春树枝梢');
 function twig(from,to,w1,w2,col='#514536'){
   const v=new T.Vector3(...to).sub(new T.Vector3(...from));
   const geo=new T.CylinderGeometry(w2,w1,v.length(),6).toNonIndexed();
   geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
   stamp(geo,...at((from[0]+to[0])/2,(from[2]+to[2])/2),(from[1]+to[1])/2,1,1,1,13,col);geo.dispose();
 }
 function springTree(u,v,h,rad0,bloom=false){
   const base=[u,.67,v],fork=[u+.33,h*.42,v-.12];
   twig(base,fork,.25,.17);shadow(u,v,5.1,4.6);
   for(let j=0;j<10;j++){
     const a=j*2.4,length=rad0*(.55+.45*r()),p=[u+.46*length*C(a),h*(.55+.15*r()),v+.44*length*S(a)];
     twig(fork,p,.119,.059);
     for(let i=0;i<4;i++){
       const b=a+r()-.5,x=u+length*C(b),z=v+length*S(b),y=h*(.78+.27*r())-length*.075;
       twig(p,[x,y,z],.054,.012);
       const color=bloom?(r()<.56?0xeaa2b2:0xf8c3cd):(i%2?0x83a44c:0xa2bd49);
       tuft(x,z,y,rad0*.388,rad0*.276,rad0*.35,color,bloom?39:32);
     }
   }
 }
 springTree(58.6,11.83,12,6.4);
  springTree(75.6,-19.9,14.85,7.25);springTree(74,-14.4,12.74,5.9);
  for(const [u,v,h,c] of [[55,-18.6,1.08,0x52712b],[53.4,-10.22,1.2,0x933643],[56,-10.11,1.2,0x7c3646],[66,-10.6,.74,0x5c812c]]){
    tuft(u,v,1.31+h*.34,2.35,h,2.06,c,181);shadow(u,v,5.5,5.7);
  }
  // Arching boughs leave the eaves and writing in view.
  for(let j=0;j<4;j++){
    const a=[52+.55*j,7.37,21.74],b=[56+.95*j,6.51+.36*S(j),19.23],d=[60+j,6.96+.41*S(j*3),17.02];
    twig(a,b,.107,.054);twig(b,d,.054,.021);
    for(let i=0;i<12;i++){
      const t=i/12,x=b[0]+t*(d[0]-b[0]),v=b[2]+t*(d[2]-b[2]);
      const y=(1-t)*b[1]+t*d[1],l=.24+1.33*r();
      twig([x,y,v],[x+.23,y-l,v-.23],.026,.009);
      for(let k=0;k<4;k++)tuft(x+.06*k,v-.06*k,y-l*k*.27,.26,.31,.26,0x608738,9);
    }
  }
 springTree(71.7,-9.42,12.1,5.6);
 springTree(6.82,-5.35,8.47,4.03,true);
 springTree(2.32,6.31,11.85,4.67);springTree(-4.82,-5.31,11.18,4.93);
 springTree(22.48,-5.27,11,4.46);
 // Wisteria racemes, each flower tapers towards the tip and follows a drooping stem.
 const floret=new T.IcosahedronGeometry(1,0);
 layer('园林 · 紫藤花簇与细叶');
 for(const s of [-1,1]){
   for(let j=0;j<41;j++){
     const x=-63.4+j*1.24,z=s*(3.18+.28*S(j));
     tuft(x,z,6.52+.23*S(j),1.59,.92,1.39,j%2?0x83aa36:0x659435,54);
     tuft(x,z,5.96,.74,.57,.71,0x628931,25);
   }
 }
 for(let i=0;i<18;i++)tuft(-64.81+.46*r(),i*.4-3.4,6.67+.28*S(i),1.13,.81,1.11,0x88ad42,39);
 for(let j=0;j<103;j++){
   const u=j<31?-64+.67*r():-64+49*r(),v=j<31?6.83*r()-3.4:(j%2?-1:1)*(1.68+r()*1.95);
   const length=.51+r()*.81;
   twig([u,6.51,v],[u+.094,6.32-length,v+.038],.018,.01,'#506337');
   for(let q=0;q<17;q++){
     const a=q*2.397,t=q/17,w=.073*(1.14-.78*t),k=.064*(1-t);
     stamp(floret,...at(u+.094*t+k*C(a),v+.038*t+k*S(a)),6.31-t*length,w,w,.081,17*q,
       ['#c0a6d6','#9575b6','#d6bee2','#ab91cf'][Math.floor(4*r())]);
   }
 }
 floret.dispose();
 // Ze Garden entrance, based on the two views with the low bollards and storm drain.
 layer('园林 · 排水篦与石阶');
 for(let i=0;i<2;i++){
   const x=-13.56+i*.45;
   G(x,0,.44,5.15,.14,'#8b887e',.68+i*.068);
   G(x,0,.43,5.15,.034,'#bab6a7',.816+i*.068);
 }
 G(-13.95,0,.31,8.8,.05,'#393d39',.682);
 for(let j=0;j<53;j++)G(-13.95,j*.166-4.31,.318,.053,.021,'#929387',.734);
 for(const s of [-1,1]){
   for(let j=0;j<8;j++){
     const x=-12+4.96*j;
     G(x,s*2.82,.65,.64,.063,'#c4c0af',1.975);
     G(x,s*2.82,.629,.63,.097,'#8a867d',1.086);
   }
 }
 // A stone globe sits to the side of the through path. The groove and plinth are inferred.
 const globeU=23.8,globeV=-2.91;
 const [gx,gz]=at(globeU,globeV);
 disk(gx,gz,1.94,.25,'#8e897e',.75);disk(gx,gz,1.65,.29,'#a9a49b',.99);
 disk(gx,gz,1.09,.57,'#85817b',1.27);
 const marble=sheet(768,384,c=>{
   c.fillStyle='#c7bfb4';c.fillRect(0,0,768,384);
   for(let i=0;i<49000;i++){
     const v=i/49000;
     c.fillStyle=i%3?'#61544c25':'#f7ecd936';
     c.fillRect(r()*768,r()*384,.6+3*v,.56+r()*1.7);
   }
   for(let j=0;j<33;j++){
     c.beginPath();const y=384*r();
     for(let x=0;x<=768;x+=4)c.lineTo(x,y+7*S(x*.042+j)+16*S(x*.016+j)+r()*2);
     c.strokeStyle='#7d706446';c.lineWidth=r()*1.4;c.stroke();
   }
 });
 for(const upper of [true,false]){
   const geo=new T.SphereGeometry(1.74,40,20,0,turn,upper?0:1.589,1.552);
   const globe=drawMesh(geo,new T.MeshStandardMaterial({map:marble,roughness:.83,side:T.DoubleSide}),'泽园 · 石球');
   globe.position.set(gx,3.13,gz);globe.rotation.set(.06,-.51,-.28);globe.castShadow=true;
 }
 shadow(globeU,globeV,6.22,6.22,.716);
 // 2019 photograph of the wisteria entrance. Illustrative two-column display, no invented text.
 for(const s of [-1,1]){
   const notice=sheet(832,464,c=>{
     c.fillStyle='#9aa8a2';c.fillRect(0,0,832,464);c.fillStyle='#e6e0d1';c.fillRect(16,14,800,436);
     c.fillStyle='#94aeb4';c.fillRect(21,19,790,81);
     c.fillStyle='#963f37';c.textAlign='center';c.font='bold 39px KaiTi,serif';
     c.fillText(s<0?'校 园 文 化':'学 习 园 地',416,75);
     for(let col=0;col<3;col++){
       const x=42+col*254;
       c.fillStyle='#874035';c.fillRect(x,127,134,7);
       for(let row=0;row<16;row++){
         c.fillStyle=row===9?'#8e4845':'#626b68';
         for(let a=0;a<15+r()*6;a++)c.fillRect(x+11*a,152+row*17,7+r()*2,6+r()*3);
       }
     }
     const g=c.createLinearGradient(0,0,210,464);
     g.addColorStop(0,'#26372dcc');g.addColorStop(.44,'#344d493a');g.addColorStop(1,'#33453773');
     c.fillStyle=g;c.fillRect(0,0,832,464);
   });
   panel(...at(-65.57,s*5),2.91,3.31,1.91,103,notice,'藤廊入口 · 橱窗版面示意');
   for(let j=0;j<5;j++)tuft(-64.64+j*.77,s*4.21,1.44,.93,.68,.91,j%2?0x75854e:0x5a7737,44);
   shadow(-65,s*4.72,5.51,4.26,.718);
 }
 // Lower sprays keep the central walk clear. Match the dark hanging tendrils in the interior view.
 layer('园林 · 藤廊枝梢');
 for(let j=0;j<42;j++){
   const u=-64.5+1.55*r(),v=-3.74+7.48*r(),h=5.05+1.01*r();
   let tail=[u,6.62,v];
   for(let i=1;i<=6;i++){
     const t=i/6,p=[u+.17*S(t*7+j),6.62+(h-6.62)*t,v+.14*S(j+t*5)];
     twig(tail,p,.024-.012*t,.011,'#544631');tail=p;
     tuft(p[0],p[2],p[1],.24,.23,.22,i<4?0x699040:0x85a455,9);
   }
 }
 for(let i=0;i<19;i++){
   const u=-64.5+r(),v=-3.24+6.48*r(),d=.63+r()*.99;
   twig([u,6.55,v],[u+.09,6.36-d,v],.022,.008,'#647236');
   for(let j=0;j<8;j++){
     const t=j/8;
     tuft(u+.06*S(j),v+.06*C(j),6.21-t*d,.145*(1-t)+.066,.174,.152*(1-t)+.049,
       j%3===1?0xdcc5e2:0xba98cd,8);
   }
 }
 active=saved;
})();

// Clip the paint to each horizontal road face, including junctions with different elevations.
// The road's own depth buffer hides paint on any covered faces.
function roadPaint(parent,paths,name){
 const faces=[],positions=[],colors=[];
 for(const part of Object.values(parts)){
   if(!/庭院 · 道路|进校步道|南弯道草地|东校道及球场岔路|广场与树池交界|三角树池与沥青|校门广场石材铺装|校门两侧门房/.test(part.name))continue;
   const {p,n}=part;
   for(let i=0;i<p.length;i+=9){
     const y=p[i+1];
     if(n[i+1]<.99||y<.27||y>1.07)continue;
     const tri=[0,3,6].map(k=>[p[i+k],p[i+k+2]]);
     const xs=tri.map(v=>v[0]),zs=tri.map(v=>v[1]);
     faces.push({tri,y,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)});
   }
 }
 function clip(poly,distance){
   const result=[];
   if(!poly.length)return result;
   let a=poly.at(-1),da=distance(a);
   for(const b of poly){
     const db=distance(b);
     if((da<0)!==(db<0)){
       const t=da/(da-db);
       result.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);
     }
     if(db>=0)result.push(b);
     a=b;da=db;
   }
   return result;
 }
 for(const [points,width,col] of paths)for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[X,Z]=points[i],L=Math.hypot(X-x,Z-z);
   const c=(X-x)/L,s=(Z-z)/L,r=width/2,k=paint(col);
   const u=([a,b])=>(a-x)*c+(b-z)*s,v=([a,b])=>(b-z)*c-(a-x)*s;
   for(const f of faces){
     if(f.x1<Math.min(x,X)-r||f.x0>Math.max(x,X)+r||f.z1<Math.min(z,Z)-r||f.z0>Math.max(z,Z)+r)continue;
     let q=clip(f.tri,p=>u(p)+.018);
     q=clip(q,p=>L+.018-u(p));
     q=clip(q,p=>r+v(p));
     q=clip(q,p=>r-v(p));
     for(let j=2;j<q.length;j++)for(const [a,b] of [q[0],q[j-1],q[j]]){
       positions.push(a,f.y,b);
       colors.push(k.r,k.g,k.b);
     }
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.95}));
 mesh.name=name;
 mesh.receiveShadow=true;
 groundPaint(mesh,6);
 parent.add(mesh);
}
roadPaint(scene,roadStripes,'道路标线');
for(let item of Object.values(parts)){
 let g=new T.BufferGeometry();for(let [k,v] of [['position',item.p],['normal',item.n],['color',item.c]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));
 let mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95}));mesh.name=item.name;mesh.castShadow=true;mesh.receiveShadow=true;
 if(item.floorOnly)mesh.userData.floorOnly=true;
 if(item.obstacleOnly)mesh.userData.obstacleOnly=true;
 if(item.paintOrder)groundPaint(mesh,item.paintOrder);
 scene.add(mesh)
}

{
const img=document.createElement('canvas');img.width=img.height=256;
 const ctx=img.getContext('2d');let n=10441;const next=()=>((n=n*16807%2147483647)/2147483647);
 function leaflet(x,y,sz,q){
  ctx.fillStyle=['#446631','#6a9549','#84a956','#36572a','#739945','#669042','#9fb65e'][q];
  ctx.beginPath();ctx.ellipse(x,y,sz,sz*(.31+.27*next()),next()*Math.PI,0,Math.PI*2);ctx.fill();
 }
 for(let j=0;j<78;j++){
  let a=next()*6.28,b=next()**.55*106,lx=127+Math.cos(a)*b,ly=127+Math.sin(a)*b*.94;
  for(let k=0;k<27;k++){
   let s=next()**.69*22,w=6.28*next();
   leaflet(lx+Math.cos(w)*s,ly+Math.sin(w)*s,2+6.5*next(),Math.min(6,Math.floor(5.8*next()+.25)))
  }
 }
 const map=new T.CanvasTexture(img);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const g=new T.BufferGeometry(),pos=[],ns=[],tex=[],colors=[],ids=[];
 const keepIds=[];
 for(const [x,y,z,r,b,stretch,onWalk] of leafPositions){
  for(let j=0;j<4;j++){
   let theta=(j*2.399+next()*.83),v=next()*1.69-.71,w=Math.sqrt(1-Math.min(.999,v*v)),a=w*C(theta),d=w*S(theta),r2=r*(.90+.2*next()),scale=r*(.72+next()*.25);
   let center=new T.Vector3(x+a*r2,y+b*v*.9,z+d*r2*stretch);
   let normal=new T.Vector3(a,v+.44,d).normalize(),nx=new T.Vector3(0,1,0).cross(normal).normalize(),ny=new T.Vector3().crossVectors(normal,nx);
   const base=pos.length/3,lum=.56+next()*.26+.17*v;
   ids.push(base,base+1,base+2,base,base+2,base+3);
   if(!onWalk)keepIds.push(base,base+1,base+2,base,base+2,base+3);
   for(const [u,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    const f=center.clone().addScaledVector(nx,scale*u).addScaledVector(ny,scale*t);
    pos.push(...f.toArray());ns.push(...normal.toArray());tex.push((u+1)/2,(t+1)/2);colors.push(.88*lum,lum,.94*lum);
   }
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(ns,3));g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ids);
 const foliageMat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,map:map,alphaTest:.38,roughness:1});
 const foliage=new T.Mesh(g,foliageMat);foliage.receiveShadow=true;foliage.name='枝梢 · 细叶';scene.add(foliage);

}

  const ground=makeGround(scene);
  return {ground,outline,trees:treeOrigins,fieldY:sportY};
}
function makeCampusBall(G,R){
    const pts=[],cols=[],normals=[],white=new G.Color('#fffef1'),black=new G.Color('#172332');
    const pent=new Map(),base=new G.IcosahedronGeometry(1,0);
    const src=base.attributes.position;
    function face(poly,col){
      const mid=poly.reduce((q,v)=>q.add(v),new G.Vector3()).normalize();
      for(let i=0;i<poly.length;i++){
        let a=poly[i],b=poly[(i+1)%poly.length];
        if(a.clone().cross(b).dot(mid)<0)[a,b]=[b,a];
        for(const n of [mid,a,b]){
          const r=n===mid?R:R*.964;
          pts.push(n.x*r,n.y*r,n.z*r);normals.push(n.x,n.y,n.z);
          cols.push(col.r,col.g,col.b);
        }
      }
    }
    for(let i=0;i<src.count;i+=3){
      const tri=[0,1,2].map(j=>new G.Vector3().fromBufferAttribute(src,i+j).normalize()),q=[];
      for(let j=0;j<3;j++){
        const a=tri[j],k=a.toArray().join(',');
        if(!pent.has(k))pent.set(k,[]);
        for(const d of [2,1]){
          const v=a.clone().lerp(tri[(j+d)%3],1/3).normalize();
          q.push(v);if(d===1)pent.get(k).push(v);
        }
      }
      face(q,white);
    }
    for(const [key,q] of pent){
      const n=new G.Vector3(...key.split(',').map(Number)),t=n.clone().cross(q[0]).normalize(),b=n.clone().cross(t);
      const angle=v=>Math.atan2(v.dot(b),v.dot(t));
      face(q.sort((a,c)=>angle(a)-angle(c)),black);
    }
    base.dispose();
    const g=new G.BufferGeometry();
    for(const [name,arr] of [['position',pts],['color',cols],['normal',normals]])g.setAttribute(name,new G.Float32BufferAttribute(arr,3));
    const m=new G.Mesh(g,new G.MeshStandardMaterial({vertexColors:true,roughness:.77}));
    m.name='黑白足球';m.castShadow=true;return m;
  }

function makeGround(scene,stage) {
  const size = 8, radius = .54, grid = new Map();
  const cell = x => Math.floor(x / size);
  const key = (i,j) => i + 65536*j;
  // 墙边在建表时向外多占一格以内的角色半径，移动时只查所在格。
  function insert(item, x0,z0,x1,z1, wall) {
    const r = wall ? radius+.06 : .001;
    const endX=cell(x1+r), endZ=cell(z1+r);
    for(let j=cell(z0-r);j<=endZ;j++) for(let i=cell(x0-r);i<=endX;i++) {
      const k=key(i,j);
      let g=grid.get(k);
      if(!g) grid.set(k,g={top:[],side:[]});
      (wall ? g.side : g.top).push(item);
    }
  }
  for(const m of scene.children) {
    if(m.userData?.groundPaint || !m.isMesh || !m.material?.vertexColors || m.material.map || /枝梢|细叶/.test(m.name)) continue;
    const p=m.geometry?.attributes?.position?.array;
    if(!p || m.geometry.index) continue;
    const sy=m.scale?.y ?? 1, oy=m.position?.y ?? 0;
    let prev;
    for(let k=0;k+8<p.length;k+=9) {
      const a=p[k+1]*sy+oy,b=p[k+4]*sy+oy,c=p[k+7]*sy+oy;
      const lo=Math.min(a,b,c), hi=Math.max(a,b,c);
      if(lo>7.5 || hi<-.05) continue;
      const flat=hi-lo<.003;
      if(flat ? hi>2 : hi<.6 || hi-lo<.12) continue;
      const x=p[k],z=p[k+2],X=p[k+3],Z=p[k+5],u=p[k+6],v=p[k+8];
      const dx=X-x,dz=Z-z,ex=u-x,ez=v-z, det=dx*ez-dz*ex;
      if(flat) {
        // Posts and hoop bases still block sideways motion, but do not raise the feet.
        if(m.userData?.obstacleOnly || Math.abs(det)<.003) continue;
        // 预存重心坐标的系数。
        insert({x,z,a:ez/det,b:-ex/det,c:-dz/det,d:dx/det,y:hi},
          Math.min(x,X,u),Math.min(z,Z,v),Math.max(x,X,u),Math.max(z,Z,v),false);
        continue;
      }
      // Let the normal step-height check handle the edge of the playing slab.
      if(m.userData?.floorOnly)continue;
      // 垂直面投影到地面的最长边。墙体两片三角形通常投成同一条边。
      const l0=dx*dx+dz*dz, l1=ex*ex+ez*ez, l2=(u-X)**2+(v-Z)**2;
      const len=Math.max(l0,l1,l2);
      if(len<.0001 || det*det>.0016*len) continue;
      let ax=l2>l0 && l2>l1 ? X:x, az=l2>l0 && l2>l1 ? Z:z;
      let bx=len===l0 ? X:u, bz=len===l0 ? Z:v;
      if(ax>bx || (ax===bx && az>bz)) {const tx=ax,tz=az; ax=bx;az=bz;bx=tx;bz=tz}
      if(prev && prev.x===ax && prev.z===az && prev.bx===bx && prev.bz===bz && prev.lo===lo && prev.hi===hi) continue;
      prev={x:ax,z:az,bx,bz,dx:bx-ax,dz:bz-az,inv:1/len,lo,hi,seen:0,goal:/球门/.test(m.name)};
      insert(prev,ax,Math.min(az,bz),bx,Math.max(az,bz),true);
    }
  }
  function floor(x,z) {
    const deck=stage?.floor(x,z);
    if(deck!=null)return deck;
    const g=grid.get(key(cell(x),cell(z)));
    let y=0;
    if(g) for(const t of g.top) {
      if(t.y<=y) continue;
      const dx=x-t.x,dz=z-t.z, u=t.a*dx+t.b*dz, v=t.c*dx+t.d*dz;
      if(u>=-1e-6 && v>=-1e-6 && u+v<=1.000001) y=t.y;
    }
    return y;
  }
  function move(x,z,dx,dz) {
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.32));
    dx/=n; dz/=n;
    for(let i=0;i<n;i++) {
      const stair=stage?.step(x,z,dx,dz);
      if(stair){[x,z]=stair;continue}
      const foot=floor(x,z);
      let a=x+dx, b=z+dz;
      for(let j=0;j<3;j++) {
        const g=grid.get(key(cell(a),cell(b)));
        if(!g) break;
        let hit=false;
        for(const w of g.side) {
          if(w.hi<foot+.48 || w.lo>foot+2.78) continue;
          const u=a-w.x,v=b-w.z,t=Math.max(0,Math.min(1,(u*w.dx+v*w.dz)*w.inv));
          const nx=u-w.dx*t,nz=v-w.dz*t, d2=nx*nx+nz*nz;
          if(d2>=radius*radius) continue;
          if(d2<1e-10) {a=x;b=z;break}
          const k=(radius+.0001)/Math.sqrt(d2)-1;
          a+=nx*k; b+=nz*k; hit=true;
        }
        if(!hit) break;
      }
      if(floor(a,b)<=foot+.52){x=a;z=b}
    }
    return [x,z];
  }
  let serial=0;
  function camera(x,z,dx,dz,y0,y1) {
    const length=Math.hypot(dx,dz);
    if(length<1e-6) return 1;
    const n=Math.ceil(length/(size*.5)), mark=++serial;
    let best=1;
    // 逐格采样视线，格中用线段精确相交并插值该处的镜头高度。
    const i0=cell(Math.min(x,x+dx)), i1=cell(Math.max(x,x+dx));
    const j0=cell(Math.min(z,z+dz)), j1=cell(Math.max(z,z+dz));
    for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++) {
      const g=grid.get(key(i,j));
      if(!g) continue;
      for(const w of g.side) {
        if(w.seen===mark) continue;
        w.seen=mark;
        const det=dx*w.dz-dz*w.dx;
        if(Math.abs(det)<1e-9) continue;
        const a=w.x-x,b=w.z-z,t=(a*w.dz-b*w.dx)/det;
        if(t<=0 || t>=best) continue;
        const s=(a*dz-b*dx)/det;
        if(s<0 || s>1) continue;
        const y=y0+(y1-y0)*t;
        if(y>=w.lo-.23 && y<=w.hi+.23) best=t;
      }
    }
    return best===1 ? 1 : Math.max(0,best-.44/length);
  }

  // A sphere sees low kerbs and high walls differently from a walking character.
  function sphere(x,y,z,r) {
    const g=grid.get(key(cell(x),cell(z)));
    if(!g) return;
    let near=r*r, hit;
    for(const w of g.side) {
      if(w.goal || y+r<w.lo || y-r>w.hi) continue;
      const u=x-w.x, v=z-w.z, t=Math.max(0,Math.min(1,(u*w.dx+v*w.dz)*w.inv));
      const nx=u-t*w.dx, nz=v-t*w.dz, d2=nx*nx+nz*nz;
      if(d2<near && d2>1e-10){
        near=d2;
        const d=Math.sqrt(d2);
        hit={x:nx/d,z:nz/d,over:r-d};
      }
    }
    return hit;
  }
  return {floor,move,camera,sphere};
}
