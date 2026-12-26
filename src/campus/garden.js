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
 const src={16:'@@asset:garden-001.jpg@@',19:'@@asset:garden-002.jpg@@',20:'@@asset:garden-003.jpg@@'};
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

