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


