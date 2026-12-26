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


