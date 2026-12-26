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
