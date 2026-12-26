;(()=>{
  // f007、f008 俯视由球门向北是 3、2、1 片，长边与球门线平行。
  // 局部坐标向东为 u，向南为 v。尺寸按现有足球场及弯道内缘等比估算。
  const p=axis(296,336,14), mark='#f5e8da';
  layer('一中 · 北弯道六片羽毛球场');
  for(let row=0;row<3;row++){
    const n=3-row,v=-89.4-13.85*row;
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*24.8;
      const k=1.54,L=6.7*k,W=3.05*k,short=1.98*k,t=.123;
      // 红面沿用原弯道内场，薄色块保留视频中稍浅的场地边界。
      p(u,v,2*L,2*W,.018,(row+j)%2?'#c77160':'#c46f5f',.687);
      const stripe=(x,z,w,d)=>p(u+x,v+z,w,d,.024,mark,.714);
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
