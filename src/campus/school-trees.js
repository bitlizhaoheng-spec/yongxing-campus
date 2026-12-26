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
