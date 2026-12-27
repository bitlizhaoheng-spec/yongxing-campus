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

