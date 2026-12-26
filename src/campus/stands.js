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

