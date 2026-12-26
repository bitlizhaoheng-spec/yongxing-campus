// 两张校内照片对应的典型教室与外廊，坐标以米计。桌椅、开间与陈设按画面估计。
function makeRoom(){
  const G=typeof THREE==='undefined'?T:THREE;
  const scene=new G.Scene(),pi=Math.PI,half=pi/2,{sin,cos}=Math;
  const views=[[1.38,1.69,4.23,-.88,1.54,-2.35,55],[5.96,1.39,4.4,4.54,1.51,.42,58]];
  scene.name='教室与文化走廊';scene.background=new G.Color('#e0edf1');
  let seed=23896;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const hemi=new G.HemisphereLight(0xf0f7ff,0xffe6c8,1.92);
  const light=new G.DirectionalLight(0xfff3db,1.37);
  light.position.set(-7,9,5);
  const fill=new G.DirectionalLight(0xdaf0ff,.64);fill.position.set(4,3,-3);
  scene.add(hemi,light,fill);
  const batches=Array.from({length:4},()=>({p:[],n:[],c:[]}));
  const boxGeo=new G.BoxGeometry(1,1,1).toNonIndexed();
  const tubeGeo=new G.CylinderGeometry(1,1,1,12).toNonIndexed();
  const potGeo=new G.CylinderGeometry(1,.72,1,12).toNonIndexed();
  const blobGeo=new G.IcosahedronGeometry(1,0);
  const mat=new G.Matrix4(),normalMat=new G.Matrix3(),pos=new G.Vector3(),scl=new G.Vector3();
  const rot=new G.Euler(),quat=new G.Quaternion(),v=new G.Vector3(),n=new G.Vector3(),cache=new Map();
  function color(c){if(!cache.has(c))cache.set(c,new G.Color(c));return cache.get(c)}
  // 木器与五金共享顶点色批次，单独保留灯管、自发光窗面、脚下软影。
  function part(geo,x,y,z,w,h,d,c,ry=0,rx=0,rz=0,b=0){
    const batch=batches[b],rgb=color(c);
    quat.setFromEuler(rot.set(rx,ry,rz,'YXZ'));
    mat.compose(pos.set(x,y,z),quat,scl.set(w,h,d));
    normalMat.getNormalMatrix(mat);
    const p=geo.attributes.position,ns=geo.attributes.normal;
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(mat);
      n.fromBufferAttribute(ns,i).applyNormalMatrix(normalMat);
      const ao=b?1:Math.min(1,.64+.34*Math.max(0,v.y));
      batch.p.push(v.x,v.y,v.z);batch.n.push(n.x,n.y,n.z);
      batch.c.push(rgb.r*ao,rgb.g*ao,rgb.b*ao);
    }
  }
  const box=(...a)=>part(boxGeo,...a);
  const rod=(x,y,z,r,h,c,rx=0,rz=0,b=0)=>part(tubeGeo,x,y,z,r,h,r,c,0,rx,rz,b);
  const white='#f1f1ea',wall='#e7eae6',tile='#eceae7',grout='#abaeac',oak='#d5a03d',
        leg='#858887',iron='#535d61',trim='#909898',door='#775c47',dark='#313a3e';
  const page=['#f4efd9','#eae8d9','#f2efeb','#dddacf','#eedfba'];
  const cover=['#b7464d','#6297a5','#448183','#dad5b1','#4973a1','#d89961','#916d88','#c67581','#477362','#a44132','#ede8ce'];
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const shadowGeo=new G.PlaneGeometry(1,1).toNonIndexed();
  function shade(x,z,w,d){part(shadowGeo,x,.003,z,w,d,1,'#151b1b',0,-half,0,3)}
  function sign(x,y,z,w,h,angle,draw,bw=512,bh=256){
    if(typeof document==='undefined')return;
    const canvas=document.createElement('canvas');canvas.width=bw;canvas.height=bh;
    const pen=canvas.getContext('2d');if(!pen)return;
    draw(pen,bw,bh);
    const tex=new G.CanvasTexture(canvas);tex.colorSpace=G.SRGBColorSpace;tex.anisotropy=4;
    const m=new G.Mesh(new G.PlaneGeometry(w,h),new G.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.05,depthWrite:false,toneMapped:false}));
    m.position.set(x,y,z);m.rotation.y=angle;m.name='窗牌与板报';scene.add(m);
  }
  // 前后墙、浅色水磨石地坪、折入外廊的白瓷砖墙裙。
  box(0,-.076,0,8.65,.15,9.6,'#8c8b86');
  box(5.53,-.082,-.48,2.56,.16,10.65,'#777772');
  for(let i=0;i<13;i++)box(5.54,-.012,4.31-i*.802,1.23,.022,.794,i%3?'#b8b3a7':'#b1ac9f');
  box(1.23,3.805,-.5,11.35,.17,10.7,'#efece6');
  box(0,1.87,-4.82,8.76,3.74,.18,wall);
  box(0,1.87,4.88,8.76,3.74,.18,white);
  box(5.50,1.86,-5.66,2.76,3.72,.16,wall);
  box(6.81,.535,-.35,.17,1.07,10.72,white);
  box(6.81,1.095,-.35,.23,.062,10.72,'#c2c5be');
  for(const z of [-5.27,-2.1,1.28,4.68]){
    box(6.76,2.39,z,.25,2.66,.37,white);
    box(1.25,3.59,z,11.17,.24,.19,wall);
  }
  for(let i=0;i<5;i++)box(4.83+i*.155,3.696,-.42,.013,.018,10.3,leg);
  for(const z of [-4.52,-1.36,1.7,4.1])box(5.15,3.65,z,.94,.034,.043,iron);
  function wainscot(x,z0,z1,side){
    const mid=(z0+z1)/2;
    box(x,.515,mid,.156,1.03,z1-z0,grout);
    for(let row=0;row<12;row++){
      for(let l=z0-(row%2)*.128;l<z1;l+=.256){
        const lo=Math.max(l,z0),hi=Math.min(z1,l+.256);
        if(hi-lo>.014)box(x+side*.084,.044+row*.085,(lo+hi)/2,.021,.079,hi-lo-.006,tile);
      }
    }
    box(x+side*.086,1.034,mid,.035,.025,z1-z0,white);
  }
  wainscot(-4.24,-4.75,4.75,1);
  wainscot(4.24,-4.75,2.18,1);wainscot(4.24,3.35,4.75,1);
  for(const [a,b] of [[-4.75,2.18],[3.35,4.75]])box(4.155,.519,(a+b)/2,.03,1.036,b-a,white);
  box(5.53,.53,-5.56,2.55,1.06,.05,grout);
  for(let r=0;r<12;r++)for(let j=0;j<10;j++)box(4.407+j*.25,.044+.085*r,-5.52,.244,.079,.05,tile);
  box(5.62,2.225,-5.536,1.61,2.14,.087,iron);
  box(5.62,2.225,-5.48,1.51,2.04,.047,'#809b9a');
  for(let i=-4;i<=4;i++)box(5.62+.16*i,2.23,-5.435,.017,2.06,.02,iron);
  for(const y of [1.54,2.46,2.52,3.08])box(5.62,y,-5.426,1.52,.019,.023,iron);
  function windowGrid(x,lo,hi,side){
    const w=hi-lo,z=(lo+hi)/2,frame='#aeb5b2';
    if(x<0){
      box(x-.12,2.14,z,.014,2.24,w,'#e3edef',0,0,0,2);
      for(const y of [1.21,1.56,2.11])box(x-.104,y,z,.018,.043,w,'#bed1d2',0,0,0,2);
    }
    for(const y of [1.078,2.52,3.24])box(x,y,z,.153,.066,w,frame);
    for(const v of [lo,z,hi])box(x,2.16,v,.148,2.19,.068,frame);
    const count=Math.round(w/.152);
    for(let i=0;i<=count;i++){
      const u=lo+i*w/count;
      box(x+side*.119,2.156,u,.021,2.146,.019,iron);
      if(i%2===0&&i<count){
        for(const y of [1.215,2.397])box(x+side*.122,y,u+w/count/2,.024,.019,w/count,iron);
      }
    }
    for(const y of [1.11,2.635,3.17])box(x+side*.119,y,z,.023,.023,w,iron);
    box(x,1.03,z,.238,.042,w+.13,'#deded5');
  }
  for(const s of [-1,1]){
    const x=4.24*s;
    box(x,3.5,0,.172,.48,9.52,wall);
    const ranges=s>0?[[-4.75,-3.92],[-1.55,-.83],[1.86,2.18],[3.35,4.75]]:
      [[-4.75,-4.28],[-2.13,-1.63],[.42,.84],[3.79,4.75]];
    for(const [a,b] of ranges)box(x,2.16,(a+b)/2,.17,2.26,b-a,wall);
    for(let i=1;i<ranges.length;i++){
      const lo=ranges[i-1][1],hi=ranges[i][0];
      if(s>0&&lo>2)continue;
      windowGrid(x,lo,hi,s);
    }
    box(x-s*.15,3.34,-.18,.028,.034,8.89,iron);
  }
  // 浅色墙裙、灰色踢脚线和水磨石分格。外廊内净宽不变。
  for(let i=0;i<13;i++){
    const z=4.31-i*.802;
    for(let s of [-1,1])box(5.54+s*.906,-.012,z,.571,.022,.794,i%3?'#98978e':'#95948b');
  }
  for(const x of [4.37,6.691]){
    for(const [u,v] of x<5?[[-4.81,2.18],[3.35,4.76]]:[[-5.48,4.76]]){
      box(x,.047,(u+v)/2,.04,.092,v-u,'#716d64');
      box(x,.106,(u+v)/2,.036,.016,v-u,'#bcb4a5');
    }
  }
  // 拐角处的排水立管、卡箍和横向走线。
  for(const z of [-5.05,1.37]){
    rod(6.56,1.84,z,.044,3.69,'#b7b9b6');
    for(const y of [.19,.91,2.49,3.32]){
      rod(6.56,y,z,.053,.029,'#887562');
      box(6.622,y,z,.12,.023,.052,'#706856');
    }
  }
  for(let i=0;i<2;i++)box(4.378,3.405+i*.049,-.32,.024,.025,9.96,'#99978c');
  for(let j=0;j<11;j++)box(4.397,3.429,4.33-.94*j,.015,.105,.025,'#747266');
  for(const z of [-3.53,2.67]){
    box(5.53,3.477,z,.19,.073,1.16,'#94958a');
    for(const x of [5.486,5.574])rod(x,3.423,z,.019,1.096,'#fafbe6',half,0,1);
    for(const s of [-1,1])box(5.53,3.432,z+.566*s,.191,.078,.055,'#bdbfb8');
  }
  // 旧窗的短横撑和门上亮窗，不增加班级名称。
  box(4.25,2.85,2.76,.044,.688,1.087,'#7d9294');
  for(const z of [2.49,2.76,3.03])box(4.29,2.85,z,.031,.71,.031,leg);
  box(4.385,1.316,2.04,.065,.124,.09,'#d6cbb7');
  box(4.426,1.315,2.04,.019,.061,.037,'#f2ead6');
  for(let i=0;i<10;i++){
    const z=-3.86+i*.244;
    for(const y of [1.61,2.219])box(4.39,y,z,.028,.018,.237,'#75756b');
  }
  box(5.62,1.063,-5.43,1.79,.059,.22,'#b5b2a8');
  for(let x of [5.19,5.62,6.05])box(x,2.23,-5.438,.046,2.023,.048,'#bbbeb6');
  for(let y of [1.2,2.57,3.24])box(5.62,y,-5.416,1.58,.042,.044,'#afb2ae');
  // 走廊视角可以通过敞开的门看见课桌和对面窗帘。
  for(const z of [2.185,3.345])box(4.245,1.65,z,.209,3.3,.082,door);
  for(const y of [2.46,3.23])box(4.246,y,2.76,.209,.086,1.17,door);
  box(3.676,1.21,3.29,1.07,2.413,.059,door);
  box(3.676,1.63,3.25,.82,.84,.03,'#829494');
  // 纱帘由竖向折面拼成，明暗与褶皱方向一致。
  for(const [x,z,w] of [[-4.02,-4.18,.74],[-4.02,-1.96,1.07],[-4.02,.61,.84],
                         [-4.02,3.63,.82],[4.02,-3.95,.79],[4.02,1.69,.63],[4.02,-1.43,.64]]){
    const count=Math.ceil(w/.046);
    for(let j=0;j<count;j++){
      const shift=sin(j*1.26)*.046,slope=cos(j*1.26);
      const top=3.36,bottom=.62+.034*sin(j*.7);
      box(x+shift,(top+bottom)/2,z+(j-count*.5)*.046,.024,top-bottom,.076,
        slope<-.3?'#806d83':slope>.35?'#b19aaa':'#9f879c',.74*slope);
    }
  }
  // 文化墙、软木张贴区、钟面和横向书格。
  box(.02,1.829,-4.674,5.83,1.556,.086,'#60656a');
  box(.02,1.821,-4.612,5.698,1.454,.056,'#384348');
  for(const x of [-2.16,2.12])box(x,1.84,-4.571,1.36,1.346,.021,'#d8e1e3');
  for(let i=0;i<17;i++){
    const x=-1.29+(i%9)*.32,y=(i<9?2.043:1.564)+rnd()*.13;
    box(x,y,-4.56+.002*i,.282,.371,.006,pick(page),0,0,(rnd()-.5)*.155);
    box(x,y+.161,-4.547+.002*i,.042,.019,.012,'#abb2bb');
    for(let j=0;j<6;j++)box(x,y+.1-j*.032,-4.551+.002*i,.21-rnd()*.055,.006,.004,'#a2a7a9');
  }
  for(const signum of [-1,1]){
    const x=signum*2.13;
    for(let k=0;k<6;k++){
      const dx=x+(k%3-1)*.393,dy=1.59+Math.floor(k/3)*.45;
      box(dx,dy,-4.544,.337,.39,.01,['#ede8dd','#d4e6e1','#f2e2d7'][k%3]);
      for(let j=0;j<5;j++)box(dx,dy+.103-.037*j,-4.531,.21+rnd()*.06,.012,.006,'#a3b0b9');
    }
    sign(x,2.36,-4.533,1.189,.2,0,(p,w,h)=>{
      p.fillStyle='#3e746e';p.textAlign='center';p.font='bold 79px KaiTi,serif';
      p.fillText(signum<0?'学习园地':'班级风采',w/2,90);
    },580,107);
  }
  for(let i=0;i<4;i++)box(-1.57+i*1.052,3.01,-4.665,.396,.396,.045,'#1663a2',0,0,pi/4);
  sign(.008,3.01,-4.63,4.21,.55,0,(p,w,h)=>{
    p.textAlign='center';p.textBaseline='middle';p.font='bold 87px KaiTi,serif';
    p.strokeStyle='#f7f5d5';p.fillStyle='#c54453';p.lineWidth=6;
    Array.from('文化走廊').forEach((ch,i)=>{p.strokeText(ch,w*(i+.5)/4,h*.51);p.fillText(ch,w*(i+.5)/4,h*.51)});
  },1200,158);
  rod(0,2.5,-4.53,.192,.094,'#34373a',half);
  rod(0,2.5,-4.475,.165,.022,'#f7ebd3',half);
  for(let i=0;i<12;i++)box(.135*sin(i*pi/6),2.5+.135*cos(i*pi/6),-4.455,.01,.028,.005,dark,0,0,-i*pi/6);
  // Pivot at each dial's centre. The front dial faces in the opposite direction.
  const enamel=new G.MeshBasicMaterial({color:0x302f2c});
  function hands(name,y,z,front){
    const dial=new G.Group();dial.name=name;dial.position.set(0,y,z);
    dial.rotation.y=front?pi:0;
    for(const [length,width,rotation] of [[.097,.019,-1.02],[.137,.013,.59]]){
      const shape=new G.BoxGeometry(width,length,.006).translate(0,length/2,0);
      const hand=new G.Mesh(shape,enamel);
      hand.rotation.z=rotation;dial.add(hand);
    }
    scene.add(dial);
  }
  hands('后墙挂钟',2.5,-4.447,false);
  hands('黑板挂钟',2.77,4.591,true);
  box(3.54,1.23,-4.552,1.02,2.46,.12,'#886e58');
  box(3.54,1.215,-4.486,.912,2.343,.036,'#aa8f77');
  rod(3.9,1.02,-4.41,.04,.102,'#bfac86',half);
  box(-3.365,1.857,-4.608,.697,1.309,.06,'#274943');
  box(-3.857,1.728,-2.796,.093,1.239,1.728,'#215344');
  for(const x of [-3.68,-3.54,-3.41]){box(x,.826,-4.28,.031,1.52,.036,'#9a774d',0,0,rnd()*.19);box(x,.17,-4.22,.204,.31,.11,'#896b47')}
  function books(x,y,z,w,d,count){
    let angle=(rnd()-.5)*.33;
    for(let i=0;i<count;i++){
      const h=.013+rnd()*.024,l=w*(.85+rnd()*.2),u=x+(rnd()-.5)*.044,v=z+(rnd()-.5)*.04;
      angle+=(rnd()-.5)*.155;
      box(u,y+h/2,v,l,h,d,pick(page),angle);
      box(u,y+h+.002,v,l+.008,.004,d+.007,pick(cover),angle);
      y+=h+.004;
    }
    return y;
  }
  function bottle(x,y,z){
    const c=pick(['#66aebc','#608b95','#b3494d','#c6cec6','#647989']);
    rod(x,y+.108,z,.039,.208,c);rod(x,y+.217,z,.033,.025,dark);rod(x,y+.246,z,.035,.034,c);
    rod(x,y+.074,z,.04,.059,'#e1e6dd');
  }
  for(const h of [.104,.475,.842,1.21])box(-.02,h,-4.255,6.16,.051,.539,iron);
  for(let i=0;i<15;i++){
    const x=-3.1+i*.44;
    box(x,.64,-4.255,.035,1.19,.528,leg);
    if(i===14)break;
    for(const h of [.135,.503,.871,1.237]){
      if(h>1&&rnd()<.42)continue;
      books(x+.22,h,-4.208,.33,.36,h>1?2+Math.floor(rnd()*6):7+Math.floor(rnd()*3));
    }
  }
  // 教室正面按校内照片的黑板、四字校训和挂钟排布，板书是课堂示意。
  for(const [i,ch] of Array.from('勤实严活').entries()){
    const x=[1.66,.69,-.69,-1.66][i];
    box(x,2.77,4.688,.495,.509,.05,'#755344');
    sign(x,2.77,4.657,.476,.49,pi,(p,w,h)=>{
      p.fillStyle='#fffff5';p.fillRect(0,0,w,h);p.strokeStyle='#a34134';p.lineWidth=3;
      p.strokeRect(7,7,w-14,h-14);p.strokeRect(13,13,w-26,h-26);
      p.textAlign='center';p.textBaseline='middle';p.fillStyle='#9a282b';p.font='bold 179px KaiTi,STKaiti,serif';p.fillText(ch,w/2,h*.54);
    },240,248);
  }
  rod(0,2.77,4.631,.212,.058,'#626569',half);
  sign(0,2.77,4.598,.398,.398,pi,(p,w,h)=>{
    p.translate(w/2,h/2);p.fillStyle='#f8f5df';p.beginPath();p.arc(0,0,126,0,2*pi);p.fill();
    p.textAlign='center';p.textBaseline='middle';p.fillStyle='#343434';p.font='bold 24px serif';
    for(let j=1;j<=12;j++)p.fillText(j,98*sin(j*pi/6),-98*cos(j*pi/6));

  },256,256);
  for(let s of [-1,1]){
    box(s*3.11,2.79,4.554,.274,.398,.248,'#41464a');
    rod(s*3.11,2.746,4.422,.101,.016,'#21282a',half);
    rod(s*3.11,2.91,4.422,.029,.016,'#919694',half);
    box(s*3.105,3.168,4.668,.018,.381,.021,'#85867e');
  }
  sign(.066,1.81,4.635,5.72,1.31,pi,(p,w,h)=>{
    let state=406;const random=()=>((state=state*16807%2147483647)/2147483647);
    p.fillStyle='#243e3c';p.fillRect(0,0,w,h);
    for(let i=0;i<1300;i++){
      p.fillStyle='rgba(210,225,209,'+random()*.026+')';p.fillRect(random()*w,random()*h,random()*134,random()*5);
    }
    p.font='42px KaiTi,serif';p.fillStyle='#e6e5cf';p.fillText('二次函数的图象',67,64);
    p.font='italic 38px Georgia,serif';p.fillText('y = a ( x − h )² + k',84,135);
    p.font='33px KaiTi,serif';p.fillText('顶点坐标  ( h , k )',87,205);p.fillText('对称轴   x = h',88,265);
    p.strokeStyle='#dddcca';p.lineWidth=3;p.beginPath();p.moveTo(602,222);p.lineTo(1088,222);p.moveTo(731,300);p.lineTo(731,25);p.stroke();
    p.beginPath();for(let u=-163;u<=163;u+=2)p.lineTo(863+u,261-.008*u*u);p.stroke();
    p.setLineDash([8,6]);p.strokeStyle='#e3cf8b';p.beginPath();p.moveTo(863,22);p.lineTo(863,308);p.stroke();
    p.font='31px KaiTi,serif';p.fillStyle='#eee5b7';p.fillText('随堂练习',1208,67);p.fillText('y = ( x − 2 )² − 1',1194,133);
    p.fillText('描点　连线',1216,223);p.fillStyle='#f1eddd';Array.from('数英物化').forEach((c,i)=>p.fillText(c,w-63,64+43*i));
    p.globalCompositeOperation='destination-out';
    for(let i=0;i<12800;i++)p.clearRect(random()*w,random()*h,random()*2,1);
  },1648,377);
  // 讲桌靠墙摆，前排留出横向过道。
  box(-.19,.904,4.392,1.77,.078,.548,'#9f6039');
  box(-.19,.476,4.403,1.61,.797,.422,'#b07848');
  box(-.19,.456,4.18,1.48,.56,.027,'#93593a');
  box(-.19,.069,4.401,1.712,.118,.476,'#635047');
  for(let j=0;j<6;j++){
    box(-.626,.966+.036*j,4.366,.403,.033,.302,'#ebe4d0',j*.031);
    box(-.626,.985+.036*j,4.366,.411,.005,.309,cover[j],j*.031);
  }
  box(.033,.948,4.307,.314,.008,.235,'#f6f1da',.08);
  box(.078,.961,4.32,.013,.012,.18,dark,.39);
  for(let j=0;j<3;j++)box(.343+.102*j,.985,4.38,.093,.083,.114,['#bf5643','#ecdf9f','#ece8d7'][j]);
  for(let j=0;j<7;j++)box(1.33+j*.069,1.127,4.536,.052,.019,.019,j%3?'#eee8ce':'#e8c5a6',.22*j);
  const seats=scene.userData.seats=[];
  function desk(x,z){
    const starts=batches.map(b=>b.p.length);
    const h=.753+rnd()*.022,c=pick([oak,'#d6a23f','#dfab4b','#d6a854','#daad55']);
    shade(x,z+.153,.693,.913);
    box(x,h-.021,z,.671,.042,.496,c);
    box(x,h-.057,z,.647,.044,.465,'#ad8549');
    box(x,h-.165,z-.206,.587,.174,.032,'#797d7a');
    box(x,h-.236,z,.591,.026,.392,'#818585');
    for(const s of [-1,1]){
      const u=x+s*.284;
      box(u,.376,z,.034,.696,.043,leg);
      box(u,.044,z,.044,.044,.407,leg);
      box(u,h-.145,z,.022,.17,.409,'#898e8d');
      for(const d of [-1,1])box(u,.025,z+d*.18,.056,.051,.068,dark);
    }
    const seat=z+.437+rnd()*.086,k=x+(rnd()-.5)*.076;
    box(k,.431,seat,.393,.037,.358,c);
    box(k,.693,seat+.174,.399,.206,.033,c,0,-.071);
    for(const s of [-1,1]){
      const u=k+s*.153;
      box(u,.329,seat+.136,.028,.615,.029,leg);
      box(u,.226,seat-.127,.028,.412,.029,leg);
      box(u,.033,seat,.044,.043,.325,leg);
      box(u,.025,seat+.143,.048,.046,.058,dark);
    }
    const stack=1+Math.floor(rnd()**1.2*6);
    books(x-.143,h+.002,z-.041,.264,.315,stack);
    const surface=rnd()>.21?books(x+.142,h+.001,z+.047,.233,.283,1+Math.floor(rnd()*2)):h;
    seats.push({x,z:z+.476,top:h,surface,seatX:2*x-k,seatZ:2*z+.476-seat});
    if(rnd()<.28)bottle(x+.255,h,z-.165);
    if(rnd()<.39)box(x+.13,surface+.0065,z+.049,.014,.013,.178,dark,.51);
    if(rnd()<.23){
      const col=pick(['#364454','#273a40','#313644','#565565','#694d53']);
      box(k,.512,seat+.288,.319,.373,.183,col,0,.071);
      box(k,.456,seat+.385,.29,.161,.039,'#505a67');
      for(const s of [-1,1])box(k+.093*s,.67,seat+.232,.029,.231,.03,dark,0,.43);
    }
    // 以每套桌椅中心转半圈，保留桌间距和通行线。
    batches.forEach(({p,n},j)=>{
      for(let k=starts[j];k<p.length;k+=3){
        p[k]=2*x-p[k];p[k+2]=2*z+.476-p[k+2];
        n[k]*=-1;n[k+2]*=-1;
      }
    });
  }
  for(let row=0;row<6;row++) for(let pair=0;pair<4;pair++) for(const s of [-1,1])
    desk((pair-1.5)*1.897+s*.342+(rnd()-.5)*.04,-3.21+row*1.135+(rnd()-.5)*.063);
  // 三叶吊扇、悬线式灯架和双管光源。
  for(const x of [-1.98,1.98])for(const z of [-2.641,1.64]){
    const h=3.159,theta=rnd()*pi;
    rod(x,3.452,z,.024,.546,'#838884');rod(x,3.665,z,.089,.09,white);
    rod(x,h,z,.127,.131,'#697574');rod(x,h-.066,z,.119,.028,'#b5c0bc');
    for(let i=0;i<3;i++){
      const a=theta+i*2*pi/3;
      box(x+.418*cos(a),h,z-.418*sin(a),.605,.021,.122,'#8d9994',a,.126);
    }
  }
  for(const x of [-2.91,0,2.91])for(const z of [-3.25,-.08,2.93]){
    for(const v of [-.464,.464])rod(x,3.39,z+v,.0055,.665,'#555c5b');
    box(x,3.069,z,.135,.059,1.225,'#98a9ac');
    for(const a of [-1,1]){
      rod(x+.038*a,3.022,z,.0175,1.183,'#f1fdff',half,0,1);
      box(x,3.026,z+.602*a,.129,.063,.031,trim);
    }
  }
  // 窗外墙上的“勤”字文化牌、挂在栏杆上的折伞和格纹布。
  box(4.349,1.97,-1.192,.039,1.706,.61,'#9b8b7f');
  sign(4.37,1.97,-1.192,.59,1.669,half,(p,w,h)=>{
    p.fillStyle='#faf6ec';p.fillRect(0,0,w,h);
    p.fillStyle='#303c40';p.textAlign='center';p.font='bold 124px KaiTi,serif';p.fillText('勤',w*.5,159);
    p.fillStyle='#a44849';p.font='bold 30px KaiTi,serif';p.fillText('业精于勤',w*.5,246);
    p.font='31px KaiTi,serif';p.fillStyle='#394449';
    for(const [i,s] of ['黑发不知勤学早','白首方悔读书迟'].entries())
      Array.from(s).forEach((ch,j)=>p.fillText(ch,205-i*75,330+j*52));
    p.strokeStyle='#62887e';p.lineWidth=3;
    for(let i=0;i<5;i++){
      const x=25+i*61;p.beginPath();p.moveTo(x,h);p.lineTo(x+21,h-155+i*14);p.stroke();
      p.fillStyle='#799984';p.beginPath();p.ellipse(x+29,h-91+i*6,22,5,-.74,0,pi*2);p.fill();
    }
  },336,952);
  for(const [z,y,c] of [[-.4,1.87,'#d997a7'],[-2.55,1.13,'#444963'],[.936,2.027,'#865c74']]){
    rod(4.42,y,z,.013,.674,dark,half);
    for(let i=0;i<6;i++)part(potGeo,4.452,y+.046*cos(i*pi/3),z+.031*i,.034,.31,.057,c,0,half+.028*i);
    rod(4.456,y,z+.014,.081,.046,iron,half);
  }
  box(4.419,1.032,1.33,.096,.419,.389,'#454855',0,.174);
  for(let j=-2;j<=2;j++){
    box(4.469,1.034,1.33+.07*j,.006,.41,.012,'#857989',0,.174);
    box(4.473,1.041+.07*j,1.33,.006,.011,.373,'#b29f9b',0,.174);
  }

  const mats=[new G.MeshStandardMaterial({vertexColors:true,roughness:.84,side:G.DoubleSide}),
    new G.MeshBasicMaterial({vertexColors:true,toneMapped:false}),
    new G.MeshBasicMaterial({vertexColors:true,toneMapped:false}),
    new G.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.21,depthWrite:false})];
  for(let i=0;i<batches.length;i++){
    const b=batches[i],g=new G.BufferGeometry();
    for(const [key,arr] of [['position',b.p],['normal',b.n],['color',b.c]])g.setAttribute(key,new G.Float32BufferAttribute(arr,3));
    const m=new G.Mesh(g,mats[i]);m.name=['教室与外廊','日光灯管','窗外天光','桌椅底影'][i];scene.add(m);
  }
  for(const g of [boxGeo,tubeGeo,potGeo,blobGeo,shadowGeo])g.dispose();
  return {scene,views};
}

;
// 老一中典型楼梯间。参照 12、13 两张实景，用踏步边线估算相机与比例。
// 所有纸面笔迹均为程序生成的线条。无原图、人物或实际留言。
