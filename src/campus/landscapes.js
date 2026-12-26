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
// [title, x, z, yaw, tilt, distance, aim height, vertical FOV, caption].
const gardenViews=(()=>{
 const at=(u,v)=>move(445,588,u,v,13);
 return {
   zePath:['泽园',...at(-1,0),-1.798,-.022,16.04,3.88,49,'泽园 · 题石、石球与春花'],
   vineGate:['紫藤廊',...at(-54,0),-1.798,-.048,19.08,4.09,47,'紫藤廊 · 花期与橱窗版面示意'],
   yanRock:['雁翔园',...at(67.3,-4.44),-.35,.058,9.64,3.02,47,'雁翔园 · 题石与棕榈'],
   bronze:['地动仪',...at(66,-14.8),-1.824,-.038,19.35,4.32,45,'地动仪 · 据 2019 年影像估排'],
   runRock:['润园',...at(58.4,7.95),2.916,.009,13.02,4.18,47,'润园 · 花坛与古树'],
   inscriptions:['碑林',...at(60.3,20.7),2.35,-.022,10.18,3.62,47,'绿瓦碑林 · 书法版面示意'],
   camphorCliff:['摩崖',...move(363,212,-3,0,40),-.70,-.194,34,10.11,52,'跑道北弯 · 摩崖石刻与古樟'],
   island:['树池',310,501,-.4,-.105,30,6.86,53,'操场南侧 · 环形花坛'],
   stadium:['田径场',208,314,1.326,-.062,144,12.39,46,'田径场 · 远眺主席台与体艺馆']
 };
})();
for(const [id,[label]] of Object.entries(gardenViews)){
 const button=document.createElement('button');button.id=id;button.textContent=label;button.hidden=true;
 el('menu').appendChild(button);
}
