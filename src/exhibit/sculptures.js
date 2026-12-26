;(()=>{
/* 0–10 Barcelona, 11–21 Madrid. Reference heights/colours are modeling estimates. */
const squads=[
 ['terstegen',1,'特尔施特根','Marc-André ter Stegen','TER STEGEN','门将','德国',1.87,1.01,0xebbb99,0xe44953,0x252572],
 ['alves',22,'阿尔维斯','Dani Alves','DANI ALVES','右后卫','巴西',1.72,1.02,0xba7f5c,0xbab9b4,0xfc5375],
 ['pique',3,'皮克','Gerard Piqué','PIQUÉ','中后卫','西班牙',1.94,1.02,0xe2ad89,0xe4ff37,0x272a27],
 ['mascherano',14,'马斯切拉诺','Javier Mascherano','MASCHERANO','中后卫','阿根廷',1.74,1.05,0xd69c73,0xb4b8ae,0x20272c],
 ['alba',18,'阿尔巴','Jordi Alba','JORDI ALBA','左后卫','西班牙',1.70,.99,0xdb9e73,0xeaff2d,0x242a21],
 ['busquets',5,'布斯克茨','Sergio Busquets','SERGIO','后腰','西班牙',1.89,.94,0xd7a17f,0xb3bbc0,0x15b6b8],
 ['rakitic',4,'拉基蒂奇','Ivan Rakitić','I. RAKITIĆ','中前卫','克罗地亚',1.84,.99,0xe6b08d,0xbfc2b7,0x121212],
 ['iniesta',8,'伊涅斯塔','Andrés Iniesta','A. INIESTA','中前卫','西班牙',1.71,.98,0xeac1a4,0xc9cecc,0x12b7ba],
 ['messi',10,'梅西','Lionel Messi','MESSI','右边锋','阿根廷',1.70,1.025,0xe3aa85,0xcce4df,0x3eabc4],
 ['suarez',9,'苏亚雷斯','Luis Suárez','SUÁREZ','中锋','乌拉圭',1.82,1.065,0xcd926b,0x22272a,0xedfa27],
 ['neymar',11,'内马尔','Neymar Jr','NEYMAR JR','左边锋','巴西',1.75,.965,0xb97c58,0xc1c6c5,0xfa8638],
 ['navas',1,'纳瓦斯','Keylor Navas','K. NAVAS','门将','哥斯达黎加'],
 ['carvajal',2,'卡瓦哈尔','Dani Carvajal','CARVAJAL','右后卫','西班牙'],
 ['varane',5,'瓦拉内','Raphaël Varane','R. VARANE','中后卫','法国'],
 ['ramos',4,'拉莫斯','Sergio Ramos','SERGIO RAMOS','中后卫','西班牙'],
 ['marcelo',12,'马塞洛','Marcelo','MARCELO','左后卫','巴西'],
 ['casemiro',14,'卡塞米罗','Casemiro','CASEMIRO','后腰','巴西'],
 ['modric',19,'莫德里奇','Luka Modrić','MODRIĆ','中前卫','克罗地亚'],
 ['kroos',8,'克罗斯','Toni Kroos','KROOS','中前卫','德国'],
 ['bale',11,'贝尔','Gareth Bale','BALE','右边锋','威尔士'],
 ['benzema',9,'本泽马','Karim Benzema','BENZEMA','中锋','法国'],
 ['ronaldo',7,'C 罗','Cristiano Ronaldo','RONALDO','左边锋','葡萄牙']
].map(([id,no,cn,name,shirt,pos,nation,h,build,skin,boot,accent],ix)=>({id,no,cn,name,shirt,pos,nation,h,build,skin,boot,accent,ix,gk:ix%11===0,band:ix===7||ix===14,team:+(ix>=11)}));
function makeBarcaPlayer(index){
  const p=squads[index],body=makeBarcaBody(p),head=makeBarcaHead(p),group=new THREE.Group();
  body.name='Kit & body';head.name='Portrait';
  head.position.set(0,p.h-.235,0);
  group.name='FCB '+p.no+' '+p.name;
  group.add(body,head);
  return group;
}

;
// Illustration painted on the unwrapped shirt, including the join down the spine.
function clothCanvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function kitTexture(c){
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex
}
function crestArtwork(){
 const c=clothCanvas(384),g=c.getContext('2d');g.scale(3.84,3.84);
 g.lineJoin='round';
 const shell=new Path2D('M 2 10 Q 14 12 24 4 Q 37 11 50 3 Q 63 11 76 4 Q 86 12 98 10 L 93 30 Q 90 38 98 49 L 94 54 C 96 78 80 92 56 94 L 50 98 L 44 94 C 20 92 4 78 6 54 L 2 49 Q 10 38 7 30 Z');
 g.fillStyle='#edac24';g.strokeStyle='#271f1f';g.lineWidth=1.8;g.fill(shell);g.stroke(shell);g.save();
 g.translate(50,50);g.scale(.9,.9);g.translate(-50,-50);g.clip(shell);g.fillStyle='#ffc133';g.fillRect(0,0,100,100);g.fillStyle='#fff';g.fillRect(0,0,49,43);g.fillStyle='#d8262b';g.fillRect(20,1,9,42);g.fillRect(1,21,48,9);for(let x=55;x<=89;x+=10)g.fillRect(x,0,5.5,43);
 g.fillStyle='#16326b';g.fillRect(0,57,100,43);g.fillStyle='#971537';for(let x=17;x<87;x+=26.4)g.fillRect(x,57,13.2,43);
 g.strokeStyle='#35231c';g.lineWidth=1.2;g.beginPath();g.moveTo(0,43);g.lineTo(100,43);g.moveTo(50,0);g.lineTo(50,43);g.moveTo(0,57);g.lineTo(100,57);g.stroke();
 g.lineWidth=1.5;g.stroke(shell);g.fillStyle='#292423';g.font='1000 14px Arial';g.textAlign='center';g.fillText('F C B',50,55);
 g.beginPath();g.arc(50,74,10,0,Math.PI*2);g.fillStyle='#ffc02e';g.fill();g.stroke();g.translate(50,74);
 for(let i=0;i<3;i++){g.rotate(Math.PI*2/3);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(5,1,5,8);g.stroke();g.beginPath();g.moveTo(-3,-1);g.quadraticCurveTo(1,2,0,10);g.stroke()}
 g.restore();return c
}
let badgeCanvas;
function barcaKit(p){
 const c=clothCanvas(2048,1024),g=c.getContext('2d'),nu=clothCanvas(256);
 const red=0x9a153a,blue=0x182849,trim=0xffbe14;
 const hex=n=>'#'+n.toString(16).padStart(6,'0');
 const stripe=2048/12, gold='#ffc22b';
 g.fillStyle=p.gk?'#087943':hex(blue);g.fillRect(0,0,c.width,c.height);
 if(!p.gk){
   g.fillStyle=hex(red);for(let j=0;j<=12;j+=2)g.fillRect(Math.round((j-.5)*stripe),0,Math.ceil(stripe),1024);
   for(let z=0;z<5;z++){g.fillStyle=gold;g.fillRect(998+z*12,0,6,182-Math.abs(z-2)*17)}
 }else{
   let sh=g.createLinearGradient(250,40,1800,0);sh.addColorStop(0,'#045836');sh.addColorStop(.68,'#00773d');sh.addColorStop(1,'#056839');g.fillStyle=sh;g.fillRect(0,0,2048,1024);
   g.fillStyle='#66cc64'; for(let j=0;j<62;j++){let w=190+45*Math.sin(j*.12);g.beginPath();g.moveTo(1220-w/2,j*17);g.lineTo(1220+w/2,j*17-4);g.lineTo(1220+w*.4,j*17+1);g.lineTo(1220-w*.48,j*17+2);g.fill()}
 }
 // Jacquard knit, hem and side vents.
 const tile=clothCanvas(12,10),t=tile.getContext('2d');
 t.strokeStyle='rgba(255,255,255,.065)';t.lineWidth=1.15;
 for(let i=-1;i<=3;i++)for(let j=-1;j<=2;j++){const x=i*6+3*(j%2),y=j*5;t.beginPath();t.moveTo(x-2,y-2);t.lineTo(x,y+2);t.lineTo(x+2,y-2);t.stroke()}
 g.fillStyle=g.createPattern(tile,'repeat');g.fillRect(0,0,2048,1024);
 for(let x of [512,1536]){
   g.fillStyle=p.gk?'#053529':'#0a1839';g.fillRect(x-6,0,12,1024);
   g.fillStyle='#0003';for(let i=-5;i<=5;i++)for(let j=0;j<29;j++){g.beginPath();g.arc(x+9*i,382+j*13+Math.abs(i)*11,2.5,0,Math.PI*2);g.fill()}
 }
 g.setLineDash([4,2]);g.strokeStyle='#fff3';for(let y of [1002,1008]){
  g.beginPath();g.moveTo(0,y);g.lineTo(2048,y);g.stroke()
 }g.setLineDash([]);
 function word(x,y,str,font,w,col,outline=false,ctx=g){
  ctx.save();ctx.translate(x,y);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=font;ctx.scale(w/Math.max(1,ctx.measureText(str).width),1);
  if(outline){ctx.strokeStyle='#392233';ctx.lineWidth=7;ctx.lineJoin='round';ctx.strokeText(str,0,0)}
  ctx.fillStyle=col;ctx.fillText(str,0,0);ctx.restore();
 }
 if(!badgeCanvas)badgeCanvas=crestArtwork();
 g.drawImage(badgeCanvas,1130,188,135,133);
 g.fillStyle=gold;
 g.fill(new Path2D('M808 229 C774 284 800 307 837 291 L947 244 L837 267 Q796 273 808 229 Z'));
 word(1024,256,'FINAL BERLIN 2015','bold 14px Arial',140,gold);
 word(1024,273,'OLYMPIASTADION   6 JUNE','bold 9px Arial',140,gold);
 word(1024,285,'JUVENTUS FC v FC BARCELONA','bold 8px Arial',140,gold);
 word(1024,424,'QATAR','bold 108px Georgia,serif',481,'#fffcf2');
 word(1024,504,'AIRWAYS','bold 58px Arial',324,'#fffcf2');
 g.fillStyle='#0e1932';g.fillRect(1248,926,82,47);g.strokeStyle='#af8b47';g.strokeRect(1251,929,76,41);
 word(1290,950,'AUTHENTIC','bold 10px Arial',60,'#cca969');
 const print=p.gk?'#fcfcfc':'#ffca24';
 for(let mid of [0,2048]){
   word(mid,186,p.shirt,'900 90px Arial',Math.min(548,p.shirt.length*55),print,true);
   word(mid,496,''+p.no,'1000 525px Arial',p.no>9?511:285,print,true);
   word(mid-21,843,'unicef','68px Arial',227,print);
   g.strokeStyle=print;g.lineWidth=3;g.beginPath();g.arc(mid+123,842,22,0,2*Math.PI);g.stroke();
   g.beginPath();g.ellipse(mid+123,842,12,22,0,0,Math.PI*2);g.moveTo(mid+101,842);g.lineTo(mid+145,842);g.stroke();
 }
 word(128,139,''+p.no,'1000 259px Arial',p.no>=10?233:142,print,false,nu.getContext('2d'));
 return {blue:p.gk?0x087943:blue,red:p.gk?0x06522e:red,trim:p.gk?0x9bec76:trim,shorts:p.gk?0x066c37:blue,sock:p.gk?0x076233:0x172547,map:kitTexture(c),num:kitTexture(nu),crest:kitTexture(badgeCanvas)}
}

;
/* Static head studies for the 2014–15 Barcelona XI. All contours are in millimetres.
   No external models, portrait maps, image textures or animation. */
(function (scope) {
  'use strict';
  // Width, jaw, lower face length, interocular half-distance, aperture, brow,
  // nose projection / alar width, lip width, lip mass, beard, hair, iris, hairline, crown lift.
  const design = {
    terstegen: [1.02,1.08,1.01,32,5.7,5,1.01,.99,26,.82,.08,0x98714c,0x48657b,180,8],
    alves: [1.025,1.05,.97,32,5.1,7,.85,1.21,28,1.24,.44,0x251b17,0x4e301f,178,2],
    pique: [1.04,1.10,1.06,32,5.8,6,1.08,1.02,28,1.1,.94,0x4e3324,0x44636d,171,20],
    mascherano:[.99,1.025,1.01,31,5.15,6.5,.96,1.025,26,1.15,.49,0x433328,0x563621,190,1],
    alba: [.98,.98,.985,31,6,6.8,.99,1.04,27,1,.63,0x463023,0x533628,169,12],
    busquets: [.98,.98,1.06,31.5,5.45,7.5,1.19,.95,28,1.08,.44,0x201917,0x422d24,174,13],
    rakitic: [.965,.994,1.035,30,4.8,5.1,1.115,.92,25.5,.85,.47,0xb78146,0x566960,183,14],
    iniesta: [1.015,.97,.98,31.5,5.5,5.9,1.035,1.02,26,.8,.13,0x514032,0x564438,194,2],
    messi: [.985,1.03,1.0,31,5.6,6.5,1.19,1.005,27.5,.88,.29,0x39261e,0x553827,169,16],
    suarez: [1.01,1.05,1.005,30,5.65,7.6,1.08,1.055,28.5,1.08,.25,0x211918,0x3f291d,164,12],
    neymar: [1.01,.938,.99,33,5.8,5.9,.83,1.195,29.5,1.22,.17,0x261c1a,0x54402c,172,20]
  };
  const { PI, sin, cos, sqrt, abs, pow, min, max, exp, floor } = Math, tau=PI*2;
  const mix=(a,b,u)=>a+(b-a)*u, sat=t=>max(0,min(1,t)),
    sm=(a,b,x)=>{const t=sat((x-a)/(b-a)); return t*t*(3-2*t)},
    g=(x,s)=>exp(-x*x/(s*s)), bell=(x,y,w,h)=>g(x,w)*g(y,h);
  const form=[
    [0,.25,65,65,65],[2,16,76,62,49],[6,26,83,57,37],[12,35,86,50,17],
    [21,46,86,41,1],[32,55.2,84,27,-16],[46,61,86,15,-34],[57,63.9,86.5,9,-54],
    [68,64.5,84,5,-74],[82,68,83,0,-89],[99,71,83,-2,-100],[112,71.2,82,-4,-105],
    [127,70,87,-7,-107],[144,71.5,88,-9,-107],[160,72,86,-10,-105],
    [176,70,81,-10,-100],[190,66,72,-10,-91],[204,56,58,-9,-78],
    [215,43,42,-8,-59],[223,27,24,-8,-40],[227,15,11,-8,-26],[229,.05,-7.95,-8,-8.05]
  ];
  function finish(p){
    const T=THREE, V=T.Vector3, C=n=>new T.Color(n);
    const id=p.id, spec=design[id]||design.messi;
    const [width,jaw,lower,eyeX,aperture,brow,projection,noseW,mouth,plump,beard,hairHex,irisHex,hairline,lift]=spec;
    // Lateral proportions and small asymmetries keep individual portraits distinct.
    // jaw angle, chin width, outer eye rise, eyebrow rise, brow offset, nose offset, cheek hollow.
    const [angleJaw,chin,slant,tilt,browY,noseY,hollow]={
      terstegen:[1.012,1.18,.7,.6,-2,2,1.1],
      alves:[1.03,1.04,.3,-1,-2,-1,1],
      pique:[1.006,1.14,.65,.3,-2.7,0,1.32],
      mascherano:[.98,1.08,.55,.4,-1.7,1,1.36],
      alba:[.965,.969,1.45,2,.3,2,.88],
      busquets:[.965,.941,-.45,1.7,2.45,-2,1.06],
      rakitic:[1.005,1.04,-.4,-.2,-3.1,-1,1.35],
      iniesta:[.96,1.05,.4,-1.9,2.4,0,.59],
      messi:[1.024,1.02,-.85,-.25,-1,-2,.70],
      suarez:[1.02,1.0,-1,2.3,-.9,-1,1.16],
      neymar:[.936,.92,1.28,1.7,.8,1,.78]
    }[id]||[1,1,0,0,0,0,1];
    const skin=C(p.skin??0xd9a17a), hair=C(hairHex), iris=C(irisHex), warm=skin.clone().multiply(new T.Color(1.04,.68,.64)),
      lip=skin.clone().multiply(new T.Color(.85,.52,.54)), dark=C(0x25151a),
      beardColor=C((id==='rakitic'||id==='terstegen')?0x704627:hairHex).multiplyScalar(.77),
      browColor=hair.clone().multiplyScalar(id==='rakitic'||id==='terstegen'?.33:.73);
    const group=new T.Group(); group.name='Barça · '+id+' · portrait';
    let seed=97+Object.keys(design).indexOf(id)*311, rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    let verts=[],cols=[],ix=[];
    function surface(nu,nv,fn,flip=false){
      const first=verts.length/3, width=nu+1;
      for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
        const [x,y,z,c]=fn(i/nu,j/nv,i,j);
        verts.push(.001*x,.001*y*.999*(1+(lower-1)*sm(209,105,y)),.001*z);
        cols.push(c.r,c.g,c.b);
        if(i<nu&&j<nv){
          const a=first+j*width+i,b=a+1,c0=a+width,d=c0+1;
          if(flip)ix.push(a,c0,b,b,c0,d);else ix.push(a,b,c0,b,d,c0);
        }
      }
    }
    function mesh(name,roughness){
      if(!ix.length)return;
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
      geo.setIndex(ix);geo.computeVertexNormals();
      const obj=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness,metalness:0,side:T.DoubleSide}));
      obj.name=name+' · '+id; obj.castShadow=true;obj.receiveShadow=true;group.add(obj);
      verts=[];cols=[];ix=[];
    }
    function ell(x,y,z,rx,ry,rz,color,n=12,slant=0){
      surface(n,max(5,n>>1),(u,v)=>{
        let a=tau*u,b=(v-.5)*PI,i=cos(b)*sin(a)*rx,j=sin(b)*ry;
        return [x+i+slant*j,y+j,z+cos(b)*cos(a)*rz,color];
      })
    }
    // Ribbon along a contour, rendered as an elliptical tube.
    function stroke(pts,w,d,col,sides=6,radial=false,taper=.5){
      const n=pts.length-1, ptsV=pts.map(e=>new V(...e));
      const frame=ptsV.map((v,i)=>{
        const tan=ptsV[min(i+1,n)].clone().sub(ptsV[max(0,i-1)]).normalize();
        let normal=radial?new V(v.x,(v.y-135)*.88,v.z+4).normalize():new V(0,0,1);
        let ex=normal.clone().cross(tan).normalize(),ez=tan.clone().cross(ex).normalize();
        const fac=pow(max(.003,sin(PI*i/n)),taper);
        return [ex.multiplyScalar(w*fac),ez.multiplyScalar(d*fac)];
      })
      surface(sides,n,(u,v,i,j)=>{
        const [ex,ez]=frame[j],a=tau*u,P=ptsV[j].clone().addScaledVector(ex,cos(a)).addScaledVector(ez,sin(a));
        const c=typeof col==='function'?col(u,v):col;
        return [P.x,P.y,P.z,c]
      });
    }
    const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
    function ring(y){
      y=max(0,min(229,y));
      let k=1;while(k<form.length-1&&form[k][0]<y)k++;
      const a=form[k-1],b=form[k],pre=form[max(0,k-2)],post=form[min(form.length-1,k+1)];
      const h=b[0]-a[0],t=(y-a[0])/h;
      function spline(i){
        const d0=(b[i]-pre[i])/(b[0]-pre[0]),d1=(post[i]-a[i])/(post[0]-a[0]);
        return mix(a[i],b[i],t*t*(3-2*t))+t*(1-t)*h*((1-t)*d0-t*d1);
      }
      return [spline(1)*width*(1+(jaw-1)*sm(87,40,y)*.65+(angleJaw-1)*g(y-42,24)+(chin-1)*g(y-14,14)),spline(2),spline(3),spline(4)];
    }
    const smile=id==='suarez'?6.2:id==='neymar'?5.8:id==='messi'?4.8:id==='busquets'?5.3:id==='mascherano'?-.85:id==='pique'?1.9:1.3;
    const midMouth=id==='messi'?43:id==='mascherano'?41.5:id==='neymar'?46.5:id==='suarez'?47:id==='rakitic'?43:45;
    function lipY(x){return midMouth+smile*pow(abs(x)/mouth,1.95)+.53*g(abs(x)-6,5)-.32*g(x,3)+(id==='neymar'?-1.5:.62)*x/mouth}
    const headShape=(x,y,cs,r)=>{
      const a=abs(x), dx=a-eyeX;
      const cheek=bell(dx-8,y-90,19,17),nasal=a/noseW,ny=y-noseY;
      const nose=projection*(g(nasal,9.7)*(12.1*g(ny-98,26)+5.8*g(ny-83,21))+
        12.45*bell(nasal,ny-78,10.35,10.25)+3.4*bell(nasal,ny-71,4,5));
      const ala=11.9*bell(nasal-12.1,ny-74,5.55,6.75)-2.1*bell(nasal-10,ny-69,4,3);
      const fold=bell(a-(19+.46*(69-y)),y-57,3.4,14);
      const socket=bell(dx,y-111,21,13);
      let z=r[2]+(r[1]-r[2])*pow(max(cs,0),.75+.24*sm(138,205,y));
      z+=sm(0,.52,cs)*(nose+ala-8.2*socket+7*bell(dx+3,y-129,22,7.6)+3*bell(a,y-129,11,13)+
        (1.5+hollow*1.95)*cheek+2.6*bell(dx,y-101,15,7)-2.44*hollow*bell(a-48,y-65,14,17)
        -1.81*fold+.92*bell(a-4,y-59,2.1,7)-1.2*bell(x,y-58,3,7)
        +2.6*bell(x,y-46,26,13)+.8*bell(x,y-14,18,12)-2.7*bell(x,y-31,17,5)
        +1.2*g(a,24)*g(y-lipY(x),7));
      return z;
    }
    function zAt(x,y){
      const r=ring(y);
      return headShape(x,y,sqrt(max(0,1-(x/r[0])**2)),r);
    }
    function skinColor(x,y,cs,z){
      const a=abs(x),dx=a-eyeX;
      const cheek=bell(dx-10,y-91,19,16), mask=sm(.04,.60,cs);
      const c=skin.clone().lerp(warm,mask*(.49*cheek+.34*bell(x,y-78,19,14)));
      // Blended stubble, moustache, under-lip and jaw. Keep the lips exposed.
      if(y<120&&z>-3){
        const edge=22+pow(a/66,1.65)*46+26*sm(56,71,a)+8*g(a-22,13);
        const moustache=(id==='pique'||id==='alba');
        const moustacheY=56+.9*g(a-7,7)-6*(a/mouth)**2;
        let coverage=sm(edge+4,edge-4,y);
        coverage=max(coverage,.91*bell(a-11,y-moustacheY,17,6.9),.98*bell(x,y-31,11,6),.85*bell(a-mouth,y-42,7,16));
        if(moustache)coverage=max(coverage,sm(33,26,a)*sm(8,4,abs(y-moustacheY))*(1-.57*g(a,2)),bell(a-29,y-32,9,21));
        coverage*=1-.87*bell(x,y-midMouth,25,5.3);
        coverage*=sm(-3,20,z);
        c.lerp(beardColor,min(.98,beard*coverage*(.933+rand()*.153)));
      }
      const shade=1-mask*(.30*bell(dx,y-114,20,14)+.115*bell(dx,y-104,16,3.5)
        +.22*bell(x,y-68-noseY,16,4)+.16*bell(a-mouth-2,y-midMouth-smile,5,6)+.17*bell(x,y-31,15,4)
        +.17*bell(a-12,y-121,6,11)+.105*bell(dx,y-127,20,6)+.1*bell(a-53,y-61,15,13)
        +.098*bell(a-17-.54*(69-y),y-58,3.1,14)+.1*bell(a-14*noseW,y-72-noseY,4,4.6));
      return c.multiplyScalar(shade*(.983+rand()*.028)*(1-.16*sm(26,0,y)));
    }
    // Bias the angular grid toward the features, with dense rows around the eyes.
    surface(128,104,(u,v)=>{
      const f=u*2-1,a=PI*(.63*f+.37*f*f*f),cs=cos(a);
      const t=229*v+6*sin(PI*2*v),r=ring(t),x=r[0]*sin(a);
      const z=cs>0?headShape(x,t,cs,r):r[2]+(r[2]-r[3])*cs;
      return [x,t,z,skinColor(x,t,cs,z)];
    });
    for(const s of [-1,1]){
      // Helix, tragus and concha.
      const earX=width*73;
      ell(s*earX,94,0,12.7,29,13,warm.clone().lerp(skin,.7),20,s*.13);
      ell(s*(earX+3),94,9.1,7.4,17,4.75,warm.clone().multiplyScalar(.74),16,s*.14);
      stroke(path(17,u=>{let a=PI*(-.39+1.55*u);return [s*(earX+3+8*cos(a)+2*sin(a)),96+20*sin(a),9.2]}),2,2,skin,7,false,.29);
      ell(s*(earX-1),88,13,3.2,6,3.8,skin,12);
      // soft nostril arcs at the base of each ala.
      stroke(path(12,t=>{let x=s*(5.4+t*10.8)*noseW,y=70.7+noseY+sin(PI*t)*1.65-t*.57;
        return [x,y,zAt(x,y)+.48]}),1.28,.69,dark.clone().lerp(warm,.08),6);
    }
    const tooth=(id==='suarez'||id==='busquets'),part=tooth?(id==='suarez'?5.55:4.3):(id==='alba'||id==='iniesta'?1.3:.23);
    for(const sign of [-1,1])surface(36,7,(u,v)=>{
      const t=2*u-1,x=t*mouth,env=pow(max(0,1-t*t),.73),a=abs(t);
      const h=(sign>0?(4.3+1.36*g(a-.25,.22)-1.04*g(a,.15)):6.45)*plump;
      let y=lipY(x)+sign*(v*h+.49*part)*env;
      let z=zAt(x,y)+.57+env*(2.2+2.3*sin(PI*v)-2.05*v);
      let c=lip.clone().lerp(skin,sm(.53,1,v)*.55).multiplyScalar((sign<0?1.03:.87)*(.68+.32*sm(0,.38,v)));
      return [x,y,z,c]
    }, sign<0);
    surface(36,5,(u,v)=>{
      const x=mouth*(2*u-1),env=pow(max(0,1-(x/mouth)**2),.73);
      const y=lipY(x)+(v-.5)*(part+1.65)*env,z=zAt(x,y)+.79+env*2.2;
      const c=tooth&&v>.25&&abs(x)<mouth*.82?C(0xebe1d8).multiplyScalar(.97-.08*cos(x*1.24)):dark.clone().lerp(lip,.22);
      return [x,y,z,c];
    });
    mesh('Head',.71);
    for(const s of [-1,1]){
      const ex=eyeX*s, half=15.44*width, h=aperture*.956, slope=slant;
      const eyeY=t=>112+t*slope-1.04*t*t+.39*s+(id==='iniesta'?-2:id==='suarez'?1:0);
      const edges=t=>{let d=pow(max(0,1-t*t),.91),c=eyeY(t);return [c-.78*d*h,c+1.03*d*h]};
      function eyeZ(x,y){
        const t=(x-ex)*s/half;
        return zAt(x,y)+.57+3.68*max(0,1-t*t-.49*((y-eyeY(t))/h)**2);
      }
      surface(48,16,(u,v)=>{
        let t=2*u-1,x=ex+s*half*t,e=edges(t),y=mix(e[0],e[1],v);
        let r=Math.hypot(x-ex,y-eyeY(0)-.06);
        let c=C(0xd5c8bf).lerp(warm,pow(abs(t),3)*.63);
        if(r<6.82)c=iris.clone().multiplyScalar(.83+.18*rand()+.41*sm(112,107,y)).lerp(C(0x201b1c),sm(5.1,6.3,r));
        if(r<2.95)c=C(0x171317);
        c.multiplyScalar(.67+.33*sm(.95,.5,v));
        return [x,y,eyeZ(x,y),c]
      },s<0);
      ell(ex-2,eyeY(0)+1.2,eyeZ(ex-2,eyeY(0)+1.2)+.21,1.19,1.17,.42,C(0xffffff),10);
      ell(ex+1.7,eyeY(0)-1.7,eyeZ(ex+1.7,eyeY(0)-1.7)+.18,.59,.57,.34,C(0xffead9),8);
      for(let lid=0;lid<=1;lid++){
        const outer=lid?7.1:4.55;
        surface(28,7,(u,v)=>{
          let t=2*u-1,x=ex+s*t*half,y0=edges(t)[lid],env=pow(max(0,1-t*t),.5);
          let y=y0+outer*v*env*(lid?1:-1);
          let z=zAt(x,y)+.3+mix(eyeZ(x,y0)-zAt(x,y0)+.17,.05,sm(0,1,v))+sin(PI*v)*.64*env;
          let c=skin.clone().lerp(warm,.21).multiplyScalar(lid?.88-.2*g(v-.8,.17):.97-.16*g(v-.92,.3));
          return [x,y,z,c]
        },lid?s<0:s>0);
        stroke(path(24,u=>{
          let t=2*u-1,x=ex+s*t*half,y=edges(t)[lid];
          return [x,y,eyeZ(x,y)+.67]
        }),lid?1.02:.53,.52,lid?browColor.clone().multiplyScalar(.68):warm.clone().multiplyScalar(.65),6,false,.32);
      }
      const arc=id==='busquets'?5.6:id==='neymar'?6.5:id==='pique'?3.3:4.2;
      const by=t=>125.4+arc*sin(PI*.82*t)-3.7*t+browY+tilt*(2*t-1)+s*(.9*sin(PI*t)+.18);
      surface(28,6,(u,v)=>{
        const x=s*(11.7+44*u),w=brow*(.62+.4*sin(PI*(.26+u*.84)))*sm(1.04,.72,u)*sm(-.028,.085,u)+.4,y=by(u)+w*(v-.5);
        return [x,y,zAt(x,y)+.69+1.6*sin(PI*v)*sin(PI*u),browColor.clone().multiplyScalar(.8+.51*rand()).lerp(skin,.32*g(v-1,.16)+.21*g(v,.18)+.33*g(u,.09))]
      },s<0);
      // Lower orbital shadows, short fine creases and brow strokes.
      for(const low of [false,true]){
        const contour=path(21,u=>{
          let t=(2*u-1)*.95,x=ex+s*half*t,env=sqrt(1-t*t);
          const y0=edges(t)[low?0:1],y=y0+(low?-5.75:6.58)*env;
          return [x,y,zAt(x,y)+.57]
        });
        stroke(contour,low?.48:.61,.28,skin.clone().lerp(warm,.11).multiplyScalar(low?.84:.68),5,false,.74)
      }
      for(let j=0;j<16;j++){
        let k=j/19+.02;
        stroke(path(3,u=>{
          let x=s*(11+44*k+(3+3*k)*u),y=by(k)-2.15+u*(5.97-4.1*k);
          return [x,y,zAt(x,y)+.81+.47*sin(u*PI)]
        }),.5,.33,browColor.clone().lerp(skin,.102),4,false,.54)
      }
      if(id==='suarez'||id==='neymar'||id==='iniesta'||id==='busquets'){
        for(let k=0;k<2;k++)stroke(path(14,u=>{
          const x=s*(1.1+44*u),y=146+k*4.8+2.4*sin(PI*.9*u)-1.6*u;
          return [x,y,zAt(x,y)+.12]
        }),.47,.24,warm.clone().lerp(skin,.66).multiplyScalar(.92),5);
      }
    }
    mesh('Eyes and brows',.53);
    // Scalp. Each haircut follows its own hairline and compression over the temples.
    const stubble=['iniesta','mascherano','alves'].includes(id), long=id==='rakitic';
    const fade=['neymar','pique','alba','terstegen','messi'].includes(id);
    function scalp(a,v,extra=0){
      const cs=cos(a),angle=Math.acos(max(-1,min(1,cs)));
      let t=angle;
      let front=hairline+7*g(t-.59,.24)+2*sin(a*6);
      if(id==='messi')front-=12*g(a+.5,.34);
      if(id==='suarez')front-=8*g(a,.23);
      if(id==='alba')front+=8*g(a+.6,.42);
      if(id==='alves')front-=12*g(a,.25);
      if(id==='iniesta')front+=14*g(t-.54,.34);
      const temple=long?109:id==='iniesta'?116:121;
      let start=mix(front,temple,sm(.65,1.22,t));
      start-=19*g(t-1.23,.096);
      start=mix(start,long?66:77,sm(1.55,2.43,t))+1.6*sin(a*24);
      let row=sin(v*PI*.5),y=mix(start,229,row),r=ring(y);
      let blend=sm(0,.055,v);
      let top=sm(148,226,y),puff=lift*top;
      let D=(long?9:stubble?.83:fade?2.1:4.1)+.43*puff;
      D*=1-sm(.95,1,v);
      if(stubble)D=.58;
      let x=(r[0]+D)*sin(a),z=r[2]+(cs>0?(r[1]-r[2]+D)*pow(max(0,cs),.83):(r[2]-r[3]+D)*cs);
      let bias=sm(168,224,y)*(-1);
      if(id==='messi'||id==='pique'||id==='alba')x+=bias*7;
      y+=puff*(.73+.27*cs*(1-v))+(stubble?.5:.8);
      if(v<.05){const a=blend;x*=.975+.025*a;z*=.975+.025*a}
      let n=new V(x,(y-136)*.88,z+5).normalize();
      if(v>.999){x=bias*(['messi','pique','alba'].includes(id)?7:0);z=-8}
      return [x+n.x*extra,y+n.y*extra,z+n.z*extra];
    }
    const capHair=(a,v,y,x)=>{
      let c=hair.clone().multiplyScalar(.73+rand()*.33+.16*sin(a*65+v*6)+.08*sin(a*153));
      if(stubble){
        let alpha=id==='alves'?(.13+.63*sm(15,11,abs(x))*sm(172,187,y)):id==='iniesta'?(.56+.29*sm(200,150,y)):.43;
        c=skin.clone().lerp(c,alpha*(.84+.3*rand()));
      } else if(fade){
        const low=id==='neymar'?174:id==='terstegen'?146:id==='alba'?165:id==='pique'?144:121;
        c.lerp(skin,.69*sm(low+36,low-4,y)*(.86+.23*rand()));
      }
      return c;
    }
    surface(106,26,(u,v)=>{const a=(2*u-1)*PI,h=scalp(a,v);return [...h,capHair(a,v,h[1],h[0])]});
    function hairLock(points,w,d,level=1,count=10,tip=.44){
      const c=hair.clone().multiplyScalar(level),curve=new T.CatmullRomCurve3(points.map(v=>new V(...v)));
      const points2=curve.getPoints(count).map(v=>v.toArray());
      stroke(points2,w,d,(u,v)=>c.clone().multiplyScalar(.81+.28*sin(v*PI)+.22*cos(u*2*tau)+.07*rand()),7,true,tip);
    }
    if(id==='alves'){
      for(let i=0;i<15;i++){
        const x=(i-7)*1.53;
        const pts=path(10,u=>{let t=.53+2.29*u;return [x,136+(94.8-.013*x*x)*sin(t),-6+(cos(t)>0?100:101)*cos(t)]});
        hairLock(pts,1.25,1.18,1.7+rand()*.81,13,.24);
      }
    }
    if(!stubble){
      const n=long?43:41;
      for(let i=0;i<n;i++){
        let a=tau*(i/n-.5)+rand()*.02;
        if(abs(a)<.55&&!long)continue;
        const start=(fade?.34:.07)+rand()*.14,end=.69+rand()*.26;
        let bend=(a<0?-.25:.27)*(.7+rand()*.5);
        let pts=path(5,u=>scalp(a+bend*u,mix(start,end,u),.2+sin(PI*u)*(.4+rand()*1.44)));
        hairLock(pts,long?7.8:5,1.3+rand(),.71+rand()*.8,9)
      }
      // Forelocks drawn as overlapping sweeps rather than separate spheres.
      const fringe=(id==='messi'||id==='pique'||id==='alba'||id==='suarez');
      if(fringe){
        const quiff=id==='pique'?28:id==='messi'?19:id==='suarez'?1:12;
        for(let i=0;i<27;i++){
          const t=i/26,h=rand()*4,flip=id==='suarez'||id==='alba'?-1:1;
          let pts=[
            [flip*(42-78*t),217-h+11*sin(t*PI),-12],
            [flip*(47-69*t),217+h+10*sin(t*PI),33],
            [flip*(38-74*t),198+h+quiff+15*sin(PI*t),61-8*t*t],
            [flip*(26-78*t),181+h+quiff+12*sin(t*PI),80-5*t],
            [flip*(-4-60*t),164-12*t+h+quiff*.59,86-25*t*t]
          ];
          hairLock(pts,6.6+rand()*4,3.8+rand()*3,.68+rand()*.88,13,.29);
          if(i%3===1){
            const strand=pts.slice(1).map(([x,y,z],j)=>[x-1.4,y+3.9-1.28*j,z+2*j+.65]);
            hairLock(strand,1.1,1.28,1.7+rand()*.7,11,.53);
          }
          if(i%4===0&&id==='messi'){
            let tail=pts.slice(2);
            tail.push([flip*(-24-40*t),140+18*rand(),86-32*t*t]);
            hairLock(tail,1.54,.94,.88+rand()*.64,8,.75);
          }
        }
      }else if(id==='neymar'){
        for(let i=0;i<32;i++){
          let t=i/31,u=t*2-1,x=u*51,h=rand()*13;
          let pts=[[x*.78,208,-41],[x,223+h-28*u*u,-11],[x-3,231+h-21*u*u,38],
            [x-9,215+h-14*u*u,71-18*u*u],[x-3,183+h-7*u*u,89-32*u*u],[x-5,138+h+37*u*u+13*rand(),88-32*u*u]];
          hairLock(pts,4+rand()*3,3+rand()*3,.66+rand()*.99,13,.57);
          if(i%2===0)hairLock([pts[2],pts[3],[x+3,188+h,92-20*u*u],[x-11,138+h+25*u*u+10*rand(),91-27*u*u]],1.55,1.33,1.42,9,.7);
        }
      }else if(long){
        for(let s of [-1,1])for(let i=0;i<23;i++){
          let t=i/22,u=rand()*8;
          let pts=[[9+14*sin(s*(.25+1.68*t)),221,38-87*t],[s*(23+t*17),227+u,54-123*t],[s*61,206+u,54-110*t],
             [s*(74+u),168+9*sin(9*t),44-122*t],[s*(71+u),118+15*sin(t*7),10-99*t],[s*(58+u),84+14*cos(t*6),-32-61*t],[s*(50+u+12*sin(t*9)),35+31*rand(),-57-39*t]];
          hairLock(pts,8,4.5+rand()*2,.66+rand()*.94,14,.46);
        }
        for(const s of [-1,1])for(let j=0;j<8;j++){
          let h=rand()*11,t=j/7;
          hairLock([[s*3,198,69],[s*22,216+h,68-14*t],[s*52,202+h,52-14*t],[s*69,164+h,35-27*t],[s*72,118+30*t,20-22*t]],5,3,.8+rand()*.65,13,.49)
        }
      }else{
        const short=id==='terstegen';
        for(let i=0;i<28;i++){
          const u=i/27*2-1,x=u*54,h=rand()*9;
          hairLock([[x,179-12*u*u+3*rand(),77-23*u*u],[x*.99,198+h-12*u*u,73-18*u*u],
            [x*.89-4,221+lift*.27+h-20*u*u,45-15*u*u],[x*.83-8,223+h-12*u*u,16],[x*.7-10,221-12*u*u,-11]],
            short?4.25:6,3+rand()*2,.66+rand()*.69,11,.38)
        }
      }
    }
    if(id==='pique'||id==='alba'){
      for(let s of [-1,1])for(let i=0;i<22;i++){
        let x=s*(1.56+i*1.12),y=59.2+rand()*2.1-4*(x/mouth)**2;
        stroke(path(4,t=>{let k=x*(1+.29*t),h=y-t*6.6;return [k,h,zAt(k,h)+.66]}),.89,.76,beardColor.clone().lerp(skin,.051+rand()*.09),5,false,.38)
      }
    }
    mesh('Hair',.62);
    return group;
  }
  scope.makeBarcaHead=finish;
})(globalThis);


;
/* 2014–15 Barcelona / static tabletop portraits. Coordinates below are centimetres.
   +Z out of chest, +X player's left. No skin controller or pose dependency. */
function makeBarcaBody(p) {
  'use strict';
  const T=THREE, k=barcaKit(p), V=T.Vector3, pi=Math.PI, tau=pi*2,
    {sin,cos,abs,pow,exp,hypot,max,min,sqrt}=Math, id=p.id, gk=!!p.gk,
    skin=p.skin, tone=p.build||1, wide=(1+(p.h/1.77-1)*.40)*tone,
    root=new T.Group(), sizeY=(p.h-.235)/1.535,
    cloth=k.blue, trim=k.trim, accent=p.accent||0xfb7620, boot=p.boot,
    cls=(x,a=0,b=1)=>max(a,min(b,x)), ss=x=>cls(x)**2*(3-2*cls(x)),
    bell=(x,w)=>exp(-(x*x)/(w*w)), mix=(x,y,f)=>x+(y-x)*f,
    c=x=>new T.Color(x), shade=(x,q)=>c(x).multiplyScalar(q), tauFrom=u=>(u-.5)*tau;
  const fit={messi:[1.04,1.075,1.08,-.5,1.5],neymar:[.98,.96,1.01,1,4.2],suarez:[1.05,1.04,1.04,.25,2.6],
    alves:[1.04,1.05,1,-.8,2.8],mascherano:[1.04,1.06,1.03,-.3,3.5],busquets:[.975,.96,.97,1,2.5],
    pique:[1.04,1,1,1.0,1.9],terstegen:[1.035,1,1,1.6,0],alba:[1,1.05,1.035,.5,1.5],
    iniesta:[.99,1,1,-.4,3],rakitic:[1.00,1.01,1.04,.3,2.3]}[id]||[1,1,1,0,2];
  const [chest,thigh,calf,stance,split]=fit;
  root.name='Barcelona · '+p.shirt+' · 2015';
  const mats={}, groups={};
  function mat(name,opts={}){mats[name]=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,...opts});mats[name].name=name;groups[name]=[]}
  mat('jersey',{map:k.map,roughness:.82});
  mat('fabric');mat('skin',{roughness:.58});mat('cleats',{roughness:.44,metalness:.11});
  mat('number',{map:k.num,alphaTest:.36});if(k.crest)mat('crest',{map:k.crest,alphaTest:.36});
  const add=(part,geo,clr)=>{
    if(clr!=null){
      const rgb=c(clr),n=geo.attributes.position.count,a=new Float32Array(n*3);
      for(let j=0;j<n;j++)rgb.toArray(a,j*3);
      geo.setAttribute('color',new T.BufferAttribute(a,3));
    }
    groups[part].push(geo)
  };
  function orb(part,clr,x,y,z,rx,ry,rz,rot,seg=12){
    const g=new T.SphereGeometry(1,seg,Math.ceil(seg*.7));g.scale(rx,ry,rz);
    if(rot){g.rotateX(rot[0]||0);g.rotateY(rot[1]||0);g.rotateZ(rot[2]||0)}
    g.translate(x,y,z);add(part,g,clr)
  }
  function line(part,clr,pts,r,N=0,S=6) {
    const path=new T.CatmullRomCurve3(pts.map(q=>new V(...q)));
    add(part,new T.TubeGeometry(path,N||pts.length*2,r,S,false),clr)
  }
  function field(part,clr,U,W,F,loop=false,flip=false){
    const pos=[],uv=[],col=[],idx=[],base=c(clr),stride=U+1;
    for(let j=0;j<=W;j++) for(let i=0;i<=U;i++){
      const u=i/U,v=j/W,[x,y,z,a=1,t=u,l=v,tint]=F(u,v);
      pos.push(x,y,z);uv.push(t,l);
      const rgb=tint!=null?c(tint):base;col.push(rgb.r*a,rgb.g*a,rgb.b*a);
      if(i<U&&j<W){const n=i+j*stride;
        if(flip)idx.push(n,n+stride,n+1,n+1,n+stride,n+stride+1);
        else idx.push(n,n+1,n+stride,n+1,n+stride+1,n+stride)}
    }
    let g=new T.BufferGeometry();
    for(const [n,x,s] of [['position',pos,3],['color',col,3],['uv',uv,2]])g.setAttribute(n,new T.Float32BufferAttribute(x,s));
    g.setIndex(idx);g.computeVertexNormals();
    if(loop){const a=g.attributes.normal,vec=new V(),tmp=new V();
      for(let i=0;i<=W;i++){let j=i*stride;vec.fromBufferAttribute(a,j).add(tmp.fromBufferAttribute(a,j+U)).normalize();
        a.setXYZ(j,...vec);a.setXYZ(j+U,...vec)}
    }add(part,g)
  }
  // Limited tangent at profile extrema prevents narrow cuffs and ankles from folding over.
  const interpol=(a,b,d,e,t)=>{
    const slopes=(x,y)=>x*y<=0?0:2*x*y/(x+y);
    return mix(b,d,ss(t))+t*(1-t)*((1-t)*slopes(b-a,d-b)-t*slopes(d-b,e-d))
  };
  function profile(rows,t){
    const f=cls(t)*(rows.length-1),j=min(rows.length-2,Math.floor(f)),d=f-j;
    const a=rows[max(0,j-1)],b=rows[j],m=rows[j+1],n=rows[min(rows.length-1,j+2)];
    return b.map((q,i)=>interpol(a[i],q,m[i],n[i],d))
  }
  // Each row contains y, x-radius, z-radius, x-centre, z-centre, ambient.
  function wrap(rows,change){
    return function(u,v){
      const [y,w,d,x=0,z=0,o=1]=profile(rows,v),a=tauFrom(u),r={x:x+w*sin(a),y,z:z+d*cos(a),o,u,v};
      if(change)change(r,a,sin(a),cos(a),w,d,v);
      return [r.x,r.y,r.z,r.o,r.u,r.v,r.col]
    }
  }
  function loft(part,clr,rows,U=24,m=2,change){
    const F=wrap(rows,change);
    field(part,clr,U,m*(rows.length-1),F,true);return F
  }
  function band(part,clr,F,lo,hi,rr=.14,N=32,seg=2){
    field(part,clr,N,seg,(u,v)=>{
      const [x,y,z,t]=F(u,mix(lo,hi,v)),a=tauFrom(u);
      return [x+sin(a)*rr,y,z+cos(a)*rr,t*(v===0?.83:1)]
    },true)
  }
  function badge(part,F,u0,v0,du,dv,h=.16,clr=0xffffff){
    field(part,clr,14,12,(u,v)=>{let t=u0+du*(u-.5),a=tauFrom(t),[x,y,z]=F(t,v0+(v-.5)*dv);return [x+h*sin(a),y,z+h*cos(a),1]})
  }
  const fabricFold=(y,t,a)=>.20*sin(y*.77+6.1*t+2.0*sin(t*2)+a)+.085*sin(y*1.1-7*t+a);
  const shoulder=18.6*chest, neckw=5.75+1.6*(tone-1);
  // Continuous sternomastoid, trapezius, neck and the shadow beneath the jaw.
  loft('skin',skin,[[141,13,7.1,0,-1,.55],[145,9.1,6.9,0,-1,.70],[148.5,neckw+.4,6.35,0,-1.05,.85],
    [151,neckw,6.2,0,-1.35,.89],[154,neckw-.04,6.15,0,-1.30,.85],
    [157,neckw+.12,6.75,0,-.85,.68],[160.15,neckw+.15,6.45,0,-.65,.49]],30,3,(r,a,b,z,w,d,v)=>{
      let q=bell(abs(a)-(.20+.72*v),.14),l=bell(a,.23)*bell(r.y-153,1.45);
      r.z+=.28*q+.44*l;r.o*=1+.04*q-.07*bell(abs(a)-(.11+.72*v),.09)
    });
  // V tracks physical height, not profile index, preserving the club insignia and type.
  const trunkRows=[[90.5,17.9,13.28,0,-.8,.78],[91.1,17.92,13.24,0,-.78,.96],[93,17.9,13.20,0,-.67,1],
    [96,17.5,13.05,0,-.65,.98],[100,16.75,12.75,0,-.75,.93],[104,16.28,12.58,0,-.72,1],
    [109,15.85,12.35,0,-.62,.98],[114,15.72,12.48,0,-.60,1],[119,16.47,12.76,0,-.55,1],
    [124,17.37,13.09,0,-.82,1],[128,17.91,13.45,0,-1.04,.985],
    [132,18.24,13.85,0,-1.21,.99],[136,18.64,13.25,0,-1.47,1],[139,19.65,12.10,0,-1.60,1],
    [142,20.2,10.15,0,-1.58,1],[144,18.7,8.7,0,-1.50,1],[145.6,14.10,8.27,0,-1.15,1],
    [147.3,9.7,7.77,0,-.95,1],[148.7,6.28,6.9,0,-.79,.81],[148.5,5.38,6.03,0,-.75,.71]];
  const jersey=loft('jersey',0xffffff,trunkRows,68,3,(r,a,b,z,w,d,v)=>{
    const f=r.y,j=ss((f-114)/18),neck=ss((f-139)/9.7),front=max(0,z),side=abs(b),
      alpha=(.19+.23*front)*ss((118-f)/15),el=(r.y-90.5)/58.2;
    let dr=alpha*(sin(5*a+f*.83+1.2*sin(a*4.0+f*.12)+.38*p.no)+.40*sin(f*1.65-5*a))
        +.26*bell(f-125,9)*side**6*sin(f*.93+2.7*abs(a))
        +.81*j*bell(f-132,6.5)*front*bell(abs(a)-.53,.42)
        +.13*sin(a*11+3*v)*ss((v-.62)/.35)+.16*sin(7*a+f*.13)*bell(f-112,9);
    const fold=bell(f-97-4.5*b+.7*sin(a*3),.9)+.8*bell(f-102+4.5*b,.98);
    dr-=fold*.37;
    r.x+=(w*(chest-1)*j+dr)*b;r.y-=neck*(5.65*front**3+.65*z);r.z+=z*dr;
    r.v=cls(el);r.o*=(1-fold*.12)*(1-.36*side**10*bell(f-132,7))*(1-.085*bell(f-113,17)*side**6);
    r.o*=1-.13*bell(f-143,4)*front**3;
  });
  band('fabric',shade(cloth,.72),jersey,.936,.973,.10,52,4);
  // Close-fitting, ribbed collar follows the front neckline, not the torso's bounding cylinder.
  field('fabric',shade(cloth,.8),60,5,(u,v)=>{
    const [x,y,z]=jersey(u,.91+.09*v);
    return [x+.24*sin(tauFrom(u)),y+.22,z+.19*cos(tauFrom(u)),v<.12?.72:1]
  },true);
  for(const s of [-1,1]){
    let pts=[];for(let j=0;j<=10;j++){
      const t=.5+s*(.04+.17*j/10),[x,y,z]=jersey(t,.87-.09*j/10);pts.push([x,y+.11,z+.05])
    }
    line('fabric',shade(cloth,.63),pts,.075,14,4)
  }
  // Shorts rise, two distinct fabric legs and inner seam.
  // The two leg lobes share an upper half-ellipse at the centre seam.
  function leg(s){
    const step=s*split*.70,toe=s*split*.66,sx=14.6+stance+.48*s,slant=.015*s,
      ny=49.3+s*.35+slant, kneeX=11.9+stance*.46, kneeZ=2.15+step, q=thigh;
    let shorts=loft('fabric',k.shorts,[
      [61.8,8.86,10.74,s*11.02,step+.72,.8],[62.08,8.9,10.8,s*11,step+.72,1],
      [64.4,8.87,10.92,s*10.97,step+.7,.99],[68.4,9.04,11.15,s*10.68,step*.85+.28,1],
      [72.4,9.18,11.49,s*10.22,step*.68-.12,.97],[76.1,9.19,11.91,s*9.53,step*.51-.52,1],
      [79.6,9.35,12.27,s*9.09,step*.29-.97,.98],[84.25,9.14,12.42,s*8.63,step*.12-1.12,.97],
      [88.2,8.9,12.12,s*8.35,-.92,.90],[92,8.23,11.05,s*8.42,-.76,.73]],40,3,
      (r,a,b,z,w,d,v)=>{
        let inner=max(-s*b,0),edge=1-v;
        let folds=.27*sin(a*9+1.3*v+s)*edge+.21*sin(a*4-v*14)*edge+.19*sin(r.y*1.42+b*3)*bell(r.y-77,5);
        r.x+=b*(folds+.37*(1-v)*inner**2);r.z+=z*(folds+.75*bell(r.y-81,6)*inner**1.25);
        r.y+=edge**4*(.59*sin(a*2.0-s)+.3*sin(a*6))-.5*b*s*edge;
        const join=ss((r.y-72)/8),t=1+s*b,outer=18.65-1.58*ss((r.y-78)/13),
          xx=.5*outer*t,zz=-.99+Math.sign(z)*(12.95-.73*ss((r.y-87)/5))*sqrt(max(0,1-(xx/outer)**2))*ss(t/.009);
        r.x=mix(r.x,s*(xx-.045)+b*folds*ss(t/.19),join);
        r.z=mix(r.z,zz+z*folds*.69+.27*bell(r.y-81-.18*xx,1.14)*Math.sign(z),join);
        r.o*=1-(.27-.24*join)*inner**3*(.6+.4*v)
      });
    band('fabric',shade(k.shorts,.86),shorts,.003,.065,.04,36,2);
    badge('fabric',shorts,.5+s*.25,.48,.014,.99,.13,gk?shade(k.shorts,.73):k.red);
    if(s===-1){
      badge('number',shorts,.462,.388,.162,.25,.20);
      if(k.crest)badge('crest',shorts,.46,.226,.099,.158,.20);
    }else{
      const points=[];for(let j=0;j<=8;j++){
        const [x,y,z]=shorts(.529+j*.008,.206-.015*sin(j*.43)+.028*j/8);points.push([x,y,z+.18])
      }
      line('fabric',trim,points,.265,9,5)
    }
    // Shape thighs and kneecaps independently of sock height.
    loft('skin',skin,[[40,4.75,5.32,s*(kneeX+.81),kneeZ-1.6,.78],
      [44,5.2,5.59,s*(kneeX+.36),kneeZ-.60,.94],
      [ny-1.85,5.59,5.74,s*(kneeX+.10),kneeZ,1],[ny,5.73,5.95,s*kneeX,kneeZ,1],
      [ny+1.9,5.80,6.18,s*(kneeX-.13),kneeZ-.18,.96],[ny+4,6.12*q,6.42,s*(kneeX-.40),kneeZ-.34,.96],
      [ny+7.6,6.94*q,7.67,s*(kneeX-.70),kneeZ-.60,.93],[61.8,7.52*q,8.68,s*11.1,kneeZ-1.04,.82],
      [65,7.74*q,9.10,s*10.74,kneeZ-1.45,.61],[71,7.65*q,9.02,s*10.34,kneeZ-1.85,.45]],26,3,
      (r,a,b,z)=>{
        let y=r.y-ny,cap=bell(y,2.04)*bell(a,.5),vm=bell(y-5,4)*bell(a+s*.78,.54),
        ridge=bell(y-8,4.2)*bell(a-s*.49,.65),notch=bell(y-2.45,1.2)*bell(a,.44);
        let slack=ss((46.8+(['neymar','alves'].includes(id)?1.9:0)-r.y)/2.6);
        r.z+=.75*cap+.59*vm+.47*ridge-.34*notch-1.2*z*slack;r.x-=slack*b*.94;
        r.x+=s*(.47*ridge-.4*vm);
        r.o*=1-.099*bell(y+2.39,.84)*bell(a,.61)-.078*notch-.07*bell(y,4.1)*max(-z,0)
      });
    let high=['neymar','alves'].includes(id)?1.9:(id==='busquets'?-1.8:0);
    let sock=loft('fabric',k.sock,[
      [5.15,3.43,4.52,s*sx,toe,.62],[8.82,3.78,4.58,s*sx,toe,.81],
      [10.49,3.87,4.55,s*sx,toe+.26,.96],[13.28,3.45,4.43,s*(sx-.1),toe+.55,1],
      [15.4,3.55,4.52,s*(sx-.22),toe+.69,.97],[18.2,3.81,4.94,s*(sx-.34),toe+.83,1],
      [22,4.32,5.55,s*(sx-.51),toe+.75,1],[26.5,4.98*calf,6.0,s*(sx-.83),toe+.44,1],
      [31,5.55*calf,6.42,s*(sx-1.14),toe+.26,1],[34.5,5.87*calf,6.52,s*(sx-1.47),toe+.22,1],
      [38.4,5.72*calf,6.09,s*(sx-1.90),toe+.4,1],[41+high*.5,5.36,5.83,s*(kneeX+.9),toe+.71,1],
      [44.65+high,5.45,5.87,s*(kneeX+.52),toe+1.32,.98],[45.60+high,5.54,5.95,s*(kneeX+.47),toe+1.42,.96],
      [45.81+high,5.24,5.65,s*(kneeX+.47),toe+1.42,.86]],32,3,(r,a,b,z,w,d,v)=>{
        let f=bell(r.y-13,4.7)*.22*sin(r.y*3.8+sin(a*2)*2.5)+.11*bell(r.y-44,2.7)*sin(r.y*4+a);
        f+=.27*ss((v-.72)/.12);
        r.z+=z*f+bell(a,.69)*.29*bell(r.y-26,9);r.x+=b*f;
      });
    band('fabric',gk?shade(k.sock,.72):k.red,sock,.775,.971,.22,32,16);
    if(!gk){
      for(let j=0;j<9;j++)for(let side of [-1,1])field('fabric',k.red,7,2,(u,v)=>{
        const a=side*(.5-u*.11)+.5,[x,y,z]=sock(a,.28+j*.052+u*.03+.021*v);
        return [x+sin(tauFrom(a))*.12,y,z+cos(tauFrom(a))*.12]
      },false,side>0)
    }
    if(id==='neymar'||id==='alves')band('fabric',id==='neymar'?0x989aa0:0x164981,sock,.125,.266,.26,32,12);
    if(mats.label)badge('label',sock,.5,.682,.20,.155,.19);
    makeShoe(s,sx,toe)
  }
  function makeShoe(s,sx,toe){
    let az=s*(id==='neymar'?.15:.108),ca=cos(az),sa=sin(az);
    function place(x,y,z){return [s*sx+x*ca+z*sa,y,toe-x*sa+z*ca]}
    function foot(r,a,b,z,w,d,v){
      const x=r.x*(1+.067*z-.20*bell(z+.25,.40))-.42*s*z+1.6*sa,
            h=ss((z-.42)/.59)*ss((8.4-r.y)/3.2),
            v3=place(x,r.y+h*1.08,r.z);
      [r.x,r.y,r.z]=v3
    }
    const shoe=loft('cleats',boot,[
      [2.0,5.42,13.50,0,5.51,.66],[2.6,5.54,13.55,0,5.52,.88],[3.8,5.62,13.41,0,5.56,1],
      [4.98,5.46,12.74,0,5.14,1],[5.65,5.12,11.50,0,4.14,1],
      [6.41,4.89,9.53,0,2.26,1],[7.63,4.55,7.57,0,.74,.98],[9.23,4.15,6.05,0,.0,.96],
      [9.74,3.83,5.72,0,.0,.78],[9.14,3.06,4.67,0,.0,.66]],32,3,(r,a,b,z,w,d,t)=>{
       r.y-=bell(t-.886,.12)*1.85*b*b;foot(r,a,b,z,w,d,t)
      });
    const soleColor=shade(boot,.50);
    loft('cleats',soleColor,[[1.47,.01,.02,0,5.5,.62],[1.47,5.26,13.40,0,5.5,.8],[1.83,5.41,13.52,0,5.53,.96],[2.35,5.49,13.55,0,5.54,.96]],30,2,foot);
    band('cleats',accent,shoe,.045,.075,.075,32,2);
    band('cleats',shade(boot,.38),shoe,.881,.956,.065,28,2);
    for(const X of [-1,1]){
      for(let [z,w] of [[-5.31,1.54],[-2.22,2.13],[6.2,2.97],[9.65,3.29],[13.7,2.54],[16.12,1.49]]){
        const [xx,yy,zz]=place(X*w,0,z),offset=max(0,z-10)/9*.85;
        const stud=new T.CylinderGeometry(.77,.48,1.88+offset,7);stud.translate(xx,.94+offset/2,zz);
        add('cleats',stud,z>12?accent:shade(soleColor,.85))
      }
      for(let j=0;j<3;j++){
        const shift=(id==='messi'||id==='suarez')?.042:.057;
        const u0=.5+X*(.165+shift*j);
        field('cleats',accent,5,9,(u,v)=>{
          const t=u0+X*(.024*u+(1-v)*.054),q=.13+.39*v;
          const [x,y,z]=shoe(t,q),a=tauFrom(t)+az;
          return [x+.07*sin(a),y+.067,z+.07*cos(a)]
        },false,X<0)
      }
    }
    const laces=(id==='suarez'||id==='terstegen')?accent:shade(boot,1.28);
    for(let i=0;i<5;i++){
      const t=i/4,w=2.17-.37*t,z=12.4-t*6.3,y=5.99+1.35*t+1.8*t*t;
      line('fabric',laces,[place(-w,y-.32,z-.42),place(0,y+.26,z),place(w,y-.44,z+.33)],.168,6,5);
      line('fabric',laces,[place(-w,y-.38,z+.33),place(0,y+.175,z),place(w,y-.33,z-.41)],.145,5,5)
    }
    const bow=place(0,9.26,6.52);
    for(let side of [-1,1])line('fabric',laces,[bow,place(side*1.6,9.47,6.09),place(side*2.97,8.65,6.43),place(side*1.95,8.9,7.02),bow,place(side*2.7,8.78,7.32),place(side*3.34,7.55,7.29)],.155,13,5)
  }
  function arm(s){
    const quirk=.6*sin(p.no*1.63+s*.71),d=shoulder-18.6,gl=gk,ls=gk||id==='pique';
    const ax=27.15+d+(gl?3:0)+quirk,el=26.24+d+(gl?1.6:0),wz=5.39+s*split*.43,low=84+s*.65+quirk;
    // Brachioradialis to biceps, visible wrist tendons and broad-to-narrow elliptical sections.
    const armProfile=[
      [low-2,2.15,3.10,s*ax,wz+.38,.89],[low+1,2.32,3.36,s*ax,wz,.93],
      [low+3,2.27,3.26,s*(ax+.08),wz-.49,1],[low+8,2.66,3.73,s*(ax+.27),wz-1.87,1],
      [low+13,3.3,4.1,s*(ax+.37),wz-3.19,1],[low+18.9,4,4.56,s*(el+.89),.39,1],
      [107.1,4.03,4.46,s*(el+.57),-1.26,.99],[109.7,3.94,4.49,s*el,-1.91,.93],
      [111.8,3.94,4.69,s*(el-.41),-1.75,.95],[115.7,4.15,5.10,s*(el-1.1),-1.6,.98],
      [120,4.65,5.96,s*(el-2.19),-1.11,.86],[125.4,5.2,6.22,s*(el-3.1),-.99,.65],
      [132,5,6.26,s*(el-4.6),-.9,.59]];
    const f=loft(ls?'fabric':'skin',ls?cloth:skin,armProfile,22,3,(r,a,b,z,w,h,v)=>{
      const tris=bell(r.y-117,6)*bell(a+s*.76,.50),fore=bell(r.y-102,5)*bell(a-s*.70,.55),wrinkle=ls?.13*sin(a*2+r.y*2.81):0;
      r.z+=z*(fore*.60+tris*.56+wrinkle);r.x+=b*(fore*.36+tris*.41+wrinkle+(ls?.32:0));
      r.o*=1-.21*bell(r.y-110,1.5)*max(z,0)-.14*bell(r.y-120,7)*max(-b*s,0)**2;
      if(ls&&r.y<low+2.4)r.o*=.74
    });
    if(s===-1&&id==='neymar')band('fabric',0x155491,f,.046,.23,.36,24,12);
    if(s===1&&id==='suarez')band('fabric',0x20396b,f,.046,.304,.36,24,12);
    if(!ls&&mats.ink&&((id==='messi'&&s===-1)||id==='alves'||(id==='neymar'&&s===1))){
      const arc=id==='neymar'?.29:.74;
      badge('ink',f,.5+s*.15,id==='neymar'?.47:.57,arc,id==='neymar'?.24:.84,.063)
    }
    const cap=loft('fabric',cloth,[
      [120.8,5.78,6.99,s*(el-2.22),-1,.81],[121.35,5.8,7.07,s*(el-2.38),-.99,.95],
      [124.2,5.96,7.32,s*(el-2.84),-1.0,1],[127.2,6.13,7.41,s*(el-3.39),-1.21,.98],
      [131.0,6.53,7.6,s*(el-4.57),-1.4,.98],[135.5,6.83,8.06,s*(el-5.65),-1.58,1],
      [139,6.49,7.75,s*(el-6.58),-1.45,1],[141.92,5.48,6.63,s*(el-7.53),-1.42,1],
      [143.43,4.10,5.40,s*(el-8.23),-1.48,1],[144.25,2.89,3.66,s*(el-8.6),-1.59,1],
      [144.61,0,0,s*(el-9.3),-1.57,.97]],28,3,(r,a,b,z,w,h,v)=>{
        const dr=.21*sin(5*a+r.y*.97+.59*sin(a*2))*bell(r.y-126,6)+.32*sin(-a*4+r.y*1.32)*bell(r.y-130,8)*max(0,-s*b);
        r.x+=b*dr+(gl?-s*1.57*v:0);r.z+=z*dr;r.y+=b*s*(1-v)*.62;
        r.o*=1-.28*max(-s*b,0)**2*bell(r.y-127,8)
      });
    band('fabric',shade(cloth,.75),cap,.006,.117,.055,28,4);
    if(s===1&&p.band){
      band('fabric',0xcfd923,cap,.032,.332,.30,32,7);
      if(mats.respect)badge('respect',cap,.67,.18,.236,.217,.41)
    }else if(s===-1&&mats.star)badge('star',cap,.27,.415,.196,.218,.20);
    else if(s===1&&mats.respect)badge('respect',cap,.725,.282,.212,.142,.20);
    makeHand(s,ax,low,wz,gl)
  }
  function makeHand(s,ax,low,wz,gl){
    const fac=gl?1.26:1,m=gl?'cleats':'skin',col=gl?0xf3f6f7:skin,w=gl?1.5:0;
    const palm=loft(m,col,[
      [low-10.35,1.57*fac,3.77*fac,s*(ax-.41),wz+1.68,.92],[low-9.6,1.95*fac,4.17*fac,s*(ax-.28),wz+1.58,1],
      [low-7.43,2.02*fac,4.16*fac,s*(ax-.14),wz+1.37,1],[low-5.06,2.15*fac,3.84*fac,s*ax,wz+.98,1],
      [low-2.91,2.18*fac,3.46*fac,s*ax,wz+.53,1],[low-.5,2.23*fac,3.15*fac,s*ax,wz+.18,1],
      [low+1.1,2.16*fac,3.10*fac,s*ax,wz-.06,.96]],18,2,(r,a,b,z)=>{
        r.x+=s*z*.68*(1-ss((r.y-low+6)/3.5));
        if(gl&&b*s>.48&&r.y<low-4.1)r.col=accent;
        if(!gl)r.o*=1+.045*sin(10*r.z)*bell(r.y-low+7,2.3)
      });
    if(gl){
      band('cleats',0x172b46,palm,.611,.99,.73,22);
      band('cleats',accent,palm,.689,.89,.84,22);
    }
    for(let j=0;j<4;j++){
      const dz=[3,1,-1,-2.82][j]*fac,z=wz+1.54+dz,x=ax+dz*.17-.17,top=low-9.46,
          l=[7.54,8.23,7.55,5.88][j]+w,r=[1.01,1.03,.965,.84][j]*fac;
      const bone=loft(m,col,[[top-l-.17,.18,.18,s*(x-1.91),z-.90,.79],
        [top-l+.34,r*.76,r*.71,s*(x-1.83),z-.86,.93],
        [top-l*.79,r*.845,r*.79,s*(x-1.40),z-.76,.98],
        [top-l*.51,r*.90,r*.89,s*(x-.67),z-.57,1],
        [top-l*.20,r*.92,r*.94,s*(x-.16),z-.26,.96],
        [top+.4,r,r,s*x,z,.9],[top+1.25,r*.85,r*.87,s*(x+.05),z,.88]],10,2,(pt,a,b)=>{
          if(gl&&b*s>.5&&pt.y<top-2)pt.col=accent
        });
      if(gl)band(m,0x193259,bone,.52,.60,.06,10);
      else orb(m,c(col).lerp(c(0xf2b9a5),.28),s*(x-1.04),top-l+.92,z-.83,.12,.54,.49,[0,0,-s*.39],8)
    }
    loft(m,col,[[low-10.87-w,.24,.27,s*(ax-2.73),wz+6.72*fac,.85],
      [low-10.47-w,.98*fac,1.08*fac,s*(ax-2.76),wz+6.74*fac,.93],
      [low-9.14-w,1.06*fac,1.16*fac,s*(ax-2.44),wz+6.44*fac,1],
      [low-7.43,1.25*fac,1.26*fac,s*(ax-1.69),wz+5.74*fac,1],
      [low-5.43,1.56*fac,1.54*fac,s*(ax-.82),wz+4.13*fac,.95],
      [low-3.5,1.31*fac,1.26*fac,s*(ax-.66),wz+2.64*fac,.9]],12,2)
  }
  if(typeof document!=='undefined'){
    function label(name,w,h,paint){
      const cv=document.createElement('canvas');cv.width=w;cv.height=h;
      const d=cv.getContext('2d');d.textAlign='center';d.textBaseline='middle';paint(d,w,h);
      const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
      mat(name,{map,alphaTest:.18})
    }
    const gold='#ffc32d';
    label('label',256,172,(d,w,h)=>{
      d.fillStyle=gold;d.font='bold 48px Arial';d.fillText('BARÇA',128,127,206);
      d.beginPath();d.moveTo(47,16);d.quadraticCurveTo(8,99,216,16);d.quadraticCurveTo(-16,142,47,16);d.fill()
    });
    label('star',160,160,(d,w,h)=>{
      d.fillStyle='#eee';d.beginPath();d.arc(80,80,75,0,tau);d.fill();d.fillStyle='#1c2737';
      for(let i=-1;i<6;i++){
        const x=80+(i<0?0:52*cos(i*pi/3)),y=80+(i<0?0:52*sin(i*pi/3)),r=i<0?33:22;
        d.beginPath();
        for(let j=0;j<10;j++){let a=j*pi/5-.54,b=j%2?r*.39:r;d.lineTo(x+b*sin(a),y+b*cos(a))}
        d.closePath();d.fill()
      }
    });
    label('respect',256,90,(d,w,h)=>{
      d.fillStyle='#163856';d.fillRect(0,12,w,66);d.fillStyle='#e2e7ea';d.font='bold 42px Arial';d.fillText('RESPECT',128,46)
    });
    if(['messi','alves','neymar'].includes(id))label('ink',256,416,(d,w,h)=>{
      let seed=p.no;const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
      d.strokeStyle='#5b4b3e';d.lineWidth=4;
      for(let i=0;i<65;i++){
        const x=rand()*w,y=rand()*h,rad=8+rand()*34;
        d.beginPath();d.arc(x,y,rad,0,tau*rand());d.stroke();
        if(i%4===1){d.lineWidth=6;d.stroke();d.lineWidth=3}
      }
      d.globalCompositeOperation='destination-in';
      const grad=d.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#0000');grad.addColorStop(.1,'#000');grad.addColorStop(.9,'#000');grad.addColorStop(1,'#0000');
      d.fillStyle=grad;d.fillRect(0,0,w,h)
    })
  }
  for(const s of [-1,1]){leg(s);arm(s)}
  // Merge by surface, keeping index buffers and correct, inverse-transformed normals.
  for(const [name,parts] of Object.entries(groups)){
    if(!parts.length)continue;
    const G=new T.BufferGeometry(),len=parts.reduce((r,g)=>r+g.attributes.position.count,0),ix=[];
    for(const attr of ['position','normal','color','uv']){
      if(attr==='uv'&&!mats[name].map)continue;
      const dim=attr==='uv'?2:3,ar=new Float32Array(len*dim);let at=0;
      for(const g of parts){
        if(g.attributes[attr])ar.set(g.attributes[attr].array,at);
        at+=dim*g.attributes.position.count
      }
      G.setAttribute(attr,new T.BufferAttribute(ar,dim))
    }
    let base=0;
    for(const g of parts){
      const n=g.attributes.position.count,arr=g.index&&g.index.array;
      if(arr)for(let j=0;j<arr.length;j++)ix.push(base+arr[j]);else for(let i=0;i<n;i++)ix.push(base+i);
      base+=n;g.dispose()
    }
    G.setIndex(ix);
    const pp=G.attributes.position;
    for(let j=0;j<pp.count;j++){
      const y=pp.getY(j);
      pp.setY(j,y+2.85*ss((y-104)/38)*(1-ss((y-149.5)/9)));
    }
    G.scale(.01*wide,.01*sizeY,.01*sqrt(wide));
    const m=new T.Mesh(G,mats[name]);m.name='FCB '+name;m.castShadow=m.receiveShadow=true;root.add(m)
  }
  return root
}
globalThis.makeBarcaBody=makeBarcaBody;


;
/**
 * madrid-xi.js -- 2016-17 Real Madrid BBC Home Starting XI Static 3D Collectible Statues
 *
 * Pure self-contained JavaScript (IIFE) relying solely on browser global `THREE` (Three.js r160).
 * No imports, no external assets, no animation/bones/events/camera/renderer.
 *
 * Public API:
 *   globalThis.makeMadridPlayer(index) -> THREE.Group
 *
 * Roster (fixed index 0..10):
 *   0: Keylor Navas (#1, GK)    1: Dani Carvajal (#2)       2: Raphael Varane (#5)
 *   3: Sergio Ramos (#4, C)     4: Marcelo (#12)            5: Casemiro (#14)
 *   6: Luka Modric (#19)        7: Toni Kroos (#8)          8: Gareth Bale (#11)
 *   9: Karim Benzema (#9)      10: Cristiano Ronaldo (#7)
 *
 * Coordinate System:
 *   +Z forward, +Y up, +X player-left; real metric height (meters);
 *   cleat bottoms flush on y = 0, centered horizontally at x = 0, z = 0.
 */
(function (globalScope) {
  'use strict';

  const PI = Math.PI;
  const TAU = PI * 2;

  // ---------------------------------------------------------------------------
  // 1. 2016-17 Real Madrid Home Starting XI Player Specifications (0..10)
  // ---------------------------------------------------------------------------
  const PLAYERS = [
    {
      index: 0,
      id: 'navas',
      displayName: 'Keylor Navas',
      shirtName: 'NAVAS',
      number: '1',
      isGK: true,
      longSleeve: true,
      captain: false,
      height: 1.85,
      build: { shoulder: 1.02, chest: 1.00, waist: 0.96, thigh: 1.01, calf: 1.00, arm: 1.01 },
      skin: '#c9936c',
      skinShadow: '#9b6745',
      blush: '#bc7559',
      lip: '#a66253',
      iris: '#4a301e',
      hairColor: '#191615',
      hairHighlight: '#2f2926',
      hairStyle: 'navasCrop',
      beardStyle: 'lightStubble',
      face: { rx: 0.99, ry: 1.01, rz: 1.00, jawW: 1.00, chinW: 1.00, chinL: 1.00, cheek: 1.02, browThick: 1.05, browTilt: 0.04, noseW: 1.00, noseL: 1.02, noseBridge: 1.05, aquiline: 0.08, lipFull: 1.02, smile: 0.15 },
      boot: { main: '#1e2430', accent: '#27a4e8', sole: '#181d26', laces: '#e8f3fb' },
      stance: { stanceW: 0.25, lFootZ: 0.03, rFootZ: -0.02, lFootYaw: 0.14, rFootYaw: -0.14, lKnee: 0.10, rKnee: 0.08, torsoYaw: 0.02, torsoPitch: 0.05, headYaw: -0.02, headPitch: -0.03, lShX: -0.44, lShZ: 0.26, lElb: -0.68, rShX: -0.42, rShZ: -0.26, rElb: -0.64 }
    },
    {
      index: 1,
      id: 'carvajal',
      displayName: 'Dani Carvajal',
      shirtName: 'CARVAJAL',
      number: '2',
      isGK: false,
      longSleeve: false,
      captain: false,
      height: 1.73,
      build: { shoulder: 1.04, chest: 1.05, waist: 1.02, thigh: 1.06, calf: 1.05, arm: 1.04 },
      skin: '#d9a480',
      skinShadow: '#ad7858',
      blush: '#cb836b',
      lip: '#b66e60',
      iris: '#493120',
      hairColor: '#281e18',
      hairHighlight: '#453429',
      hairStyle: 'carvajalPart',
      beardStyle: 'fullDense',
      face: { rx: 1.04, ry: 0.97, rz: 1.01, jawW: 1.06, chinW: 1.06, chinL: 0.95, cheek: 1.06, browThick: 1.18, browTilt: 0.06, noseW: 1.05, noseL: 0.96, noseBridge: 1.02, aquiline: 0.05, lipFull: 1.00, smile: 0.18 },
      boot: { main: '#f0f2f6', accent: '#cc2936', sole: '#20242c', laces: '#ffffff' },
      stance: { stanceW: 0.21, lFootZ: 0.04, rFootZ: -0.03, lFootYaw: 0.10, rFootYaw: -0.14, lKnee: 0.05, rKnee: 0.04, torsoYaw: -0.04, torsoPitch: 0.02, headYaw: 0.05, headPitch: 0.00, lShX: -0.06, lShZ: 0.14, lElb: -0.22, rShX: 0.05, rShZ: -0.12, rElb: -0.16 }
    },
    {
      index: 2,
      id: 'varane',
      displayName: 'Rapha\u00ebl Varane',
      shirtName: 'VARANE',
      number: '5',
      isGK: false,
      longSleeve: false,
      captain: false,
      height: 1.91,
      build: { shoulder: 1.00, chest: 0.96, waist: 0.92, thigh: 0.96, calf: 0.95, arm: 0.96 },
      skin: '#a4704d',
      skinShadow: '#764b30',
      blush: '#9d6245',
      lip: '#885143',
      iris: '#2c1c14',
      hairColor: '#141212',
      hairHighlight: '#272323',
      hairStyle: 'varaneFade',
      beardStyle: 'none',
      face: { rx: 0.96, ry: 1.04, rz: 1.00, jawW: 0.95, chinW: 0.94, chinL: 1.04, cheek: 0.96, browThick: 0.96, browTilt: 0.01, noseW: 1.08, noseL: 1.00, noseBridge: 0.94, aquiline: 0.00, lipFull: 1.18, smile: 0.12 },
      boot: { main: '#1c3e80', accent: '#53b8f2', sole: '#181e2a', laces: '#dbeeff' },
      stance: { stanceW: 0.20, lFootZ: -0.02, rFootZ: 0.03, lFootYaw: 0.12, rFootYaw: -0.08, lKnee: 0.04, rKnee: 0.02, torsoYaw: 0.03, torsoPitch: 0.00, headYaw: -0.03, headPitch: -0.01, lShX: 0.03, lShZ: 0.10, lElb: -0.14, rShX: -0.04, rShZ: -0.11, rElb: -0.18 }
    },
    {
      index: 3,
      id: 'ramos',
      displayName: 'Sergio Ramos',
      shirtName: 'SERGIO RAMOS',
      number: '4',
      isGK: false,
      longSleeve: false,
      captain: true,
      height: 1.84,
      build: { shoulder: 1.07, chest: 1.06, waist: 0.98, thigh: 1.04, calf: 1.03, arm: 1.06 },
      skin: '#d29b75',
      skinShadow: '#a46f4c',
      blush: '#c27b5f',
      lip: '#ae6858',
      iris: '#4b311e',
      hairColor: '#2d2118',
      hairHighlight: '#503a2a',
      hairStyle: 'ramosQuiff',
      beardStyle: 'ramosBeard',
      face: { rx: 0.99, ry: 1.03, rz: 1.02, jawW: 1.06, chinW: 1.04, chinL: 1.04, cheek: 1.02, browThick: 1.16, browTilt: 0.08, noseW: 0.96, noseL: 1.06, noseBridge: 1.16, aquiline: 0.24, lipFull: 0.98, smile: 0.05 },
      boot: { main: '#f3f4f6', accent: '#1d222c', sole: '#c9a23f', laces: '#ffffff' },
      stance: { stanceW: 0.24, lFootZ: 0.02, rFootZ: -0.02, lFootYaw: 0.14, rFootYaw: -0.12, lKnee: 0.02, rKnee: 0.03, torsoYaw: -0.04, torsoPitch: -0.01, headYaw: 0.04, headPitch: -0.04, lShX: -0.04, lShZ: 0.18, lElb: -0.24, rShX: 0.04, rShZ: -0.16, rElb: -0.20 }
    },
    {
      index: 4,
      id: 'marcelo',
      displayName: 'Marcelo',
      shirtName: 'MARCELO',
      number: '12',
      isGK: false,
      longSleeve: false,
      captain: false,
      height: 1.74,
      build: { shoulder: 1.03, chest: 1.03, waist: 1.02, thigh: 1.07, calf: 1.04, arm: 1.02 },
      skin: '#be8762',
      skinShadow: '#8e5d3e',
      blush: '#b56e52',
      lip: '#9f5d4e',
      iris: '#342217',
      hairColor: '#151313',
      hairHighlight: '#2b2523',
      hairStyle: 'marceloAfro',
      beardStyle: 'lightGoatee',
      face: { rx: 1.04, ry: 0.98, rz: 1.00, jawW: 1.02, chinW: 1.00, chinL: 0.96, cheek: 1.10, browThick: 1.04, browTilt: -0.02, noseW: 1.16, noseL: 0.96, noseBridge: 0.92, aquiline: -0.02, lipFull: 1.16, smile: 0.42 },
      boot: { main: '#e85b2a', accent: '#1b2b4a', sole: '#1f232c', laces: '#fff2e8' },
      stance: { stanceW: 0.21, lFootZ: 0.04, rFootZ: -0.02, lFootYaw: 0.16, rFootYaw: -0.10, lKnee: 0.07, rKnee: 0.02, torsoYaw: 0.05, torsoPitch: 0.01, headYaw: -0.05, headPitch: -0.02, lShX: -0.08, lShZ: 0.15, lElb: -0.24, rShX: 0.06, rShZ: -0.14, rElb: -0.18 }
    },
    {
      index: 5,
      id: 'casemiro',
      displayName: 'Casemiro',
      shirtName: 'CASEMIRO',
      number: '14',
      isGK: false,
      longSleeve: false,
      captain: false,
      height: 1.85,
      build: { shoulder: 1.08, chest: 1.08, waist: 1.05, thigh: 1.08, calf: 1.06, arm: 1.07 },
      skin: '#cf9b76',
      skinShadow: '#a06e4d',
      blush: '#bf7960',
      lip: '#ab695a',
      iris: '#3b2619',
      hairColor: '#171515',
      hairHighlight: '#2c2726',
      hairStyle: 'casemiroBuzz',
      beardStyle: 'lightStubble',
      face: { rx: 1.08, ry: 0.99, rz: 1.03, jawW: 1.12, chinW: 1.10, chinL: 0.98, cheek: 1.14, browThick: 1.14, browTilt: 0.05, noseW: 1.12, noseL: 0.96, noseBridge: 1.00, aquiline: 0.02, lipFull: 1.08, smile: 0.10 },
      boot: { main: '#1d3263', accent: '#edf2fa', sole: '#192238', laces: '#eef2f8' },
      stance: { stanceW: 0.25, lFootZ: 0.01, rFootZ: -0.01, lFootYaw: 0.12, rFootYaw: -0.12, lKnee: 0.04, rKnee: 0.04, torsoYaw: 0.00, torsoPitch: 0.02, headYaw: 0.00, headPitch: 0.00, lShX: -0.03, lShZ: 0.17, lElb: -0.22, rShX: -0.02, rShZ: -0.17, rElb: -0.22 }
    },
    {
      index: 6,
      id: 'modric',
      displayName: 'Luka Modri\u0107',
      shirtName: 'MODRI\u0106',
      number: '19',
      isGK: false,
      longSleeve: false,
      captain: false,
      height: 1.72,
      build: { shoulder: 0.95, chest: 0.94, waist: 0.92, thigh: 0.96, calf: 0.97, arm: 0.94 },
      skin: '#e7bea2',
      skinShadow: '#bc9073',
      blush: '#d99882',
      lip: '#c57f72',
      iris: '#5d6b70',
      hairColor: '#8d6c45',
      hairHighlight: '#b99666',
      hairStyle: 'modricFlow',
      beardStyle: 'lightStubble',
      face: { rx: 0.94, ry: 1.02, rz: 1.00, jawW: 0.93, chinW: 0.94, chinL: 1.02, cheek: 0.90, browThick: 0.94, browTilt: 0.03, noseW: 0.90, noseL: 1.08, noseBridge: 1.15, aquiline: 0.14, lipFull: 0.92, smile: 0.14 },
      boot: { main: '#dfe5ee', accent: '#c9e028', sole: '#232832', laces: '#f5f8fc' },
      stance: { stanceW: 0.19, lFootZ: 0.03, rFootZ: -0.03, lFootYaw: 0.14, rFootYaw: -0.10, lKnee: 0.05, rKnee: 0.03, torsoYaw: 0.05, torsoPitch: 0.01, headYaw: -0.05, headPitch: 0.00, lShX: -0.05, lShZ: 0.12, lElb: -0.20, rShX: 0.06, rShZ: -0.13, rElb: -0.16 }
    },
    {
      index: 7,
      id: 'kroos',
      displayName: 'Toni Kroos',
      shirtName: 'KROOS',
      number: '8',
      isGK: false,
      longSleeve: false,
      captain: false,
      height: 1.83,
      build: { shoulder: 1.01, chest: 1.00, waist: 0.97, thigh: 1.01, calf: 1.00, arm: 0.99 },
      skin: '#e9c2a6',
      skinShadow: '#be9478',
      blush: '#db9b85',
      lip: '#c68276',
      iris: '#577385',
      hairColor: '#8c704c',
      hairHighlight: '#b89b72',
      hairStyle: 'kroosSidePart',
      beardStyle: 'none',
      face: { rx: 1.01, ry: 1.01, rz: 1.00, jawW: 1.04, chinW: 1.04, chinL: 1.00, cheek: 1.00, browThick: 0.96, browTilt: 0.02, noseW: 0.98, noseL: 1.00, noseBridge: 1.04, aquiline: 0.04, lipFull: 0.95, smile: 0.10 },
      boot: { main: '#f6f7fa', accent: '#7ba6d6', sole: '#e2e7f0', laces: '#ffffff' },
      stance: { stanceW: 0.20, lFootZ: 0.00, rFootZ: 0.02, lFootYaw: 0.10, rFootYaw: -0.10, lKnee: 0.02, rKnee: 0.03, torsoYaw: -0.02, torsoPitch: 0.00, headYaw: 0.02, headPitch: 0.00, lShX: 0.02, lShZ: 0.11, lElb: -0.14, rShX: -0.03, rShZ: -0.11, rElb: -0.16 }
    },
    {
      index: 8,
      id: 'bale',
      displayName: 'Gareth Bale',
      shirtName: 'BALE',
      number: '11',
      isGK: false,
      longSleeve: true,
      captain: false,
      height: 1.85,
      build: { shoulder: 1.06, chest: 1.05, waist: 0.96, thigh: 1.05, calf: 1.06, arm: 1.04 },
      skin: '#e4b99a',
      skinShadow: '#b88b6d',
      blush: '#d6927b',
      lip: '#c07a6d',
      iris: '#574636',
      hairColor: '#4e3929',
      hairHighlight: '#73573f',
      hairStyle: 'baleTopknot',
      beardStyle: 'shortTrim',
      face: { rx: 0.97, ry: 1.04, rz: 1.02, jawW: 1.01, chinW: 1.02, chinL: 1.03, cheek: 0.98, browThick: 1.14, browTilt: 0.06, noseW: 1.00, noseL: 1.03, noseBridge: 1.08, aquiline: 0.08, lipFull: 0.96, smile: 0.10 },
      boot: { main: '#cf2b34', accent: '#f3f5f8', sole: '#1f232c', laces: '#f7f9fc' },
      stance: { stanceW: 0.23, lFootZ: -0.02, rFootZ: 0.04, lFootYaw: 0.12, rFootYaw: -0.13, lKnee: 0.04, rKnee: 0.05, torsoYaw: 0.04, torsoPitch: 0.02, headYaw: -0.04, headPitch: -0.01, lShX: 0.04, lShZ: 0.15, lElb: -0.22, rShX: -0.06, rShZ: -0.15, rElb: -0.24 }
    },
    {
      index: 9,
      id: 'benzema',
      displayName: 'Karim Benzema',
      shirtName: 'BENZEMA',
      number: '9',
      isGK: false,
      longSleeve: false,
      captain: false,
      height: 1.85,
      build: { shoulder: 1.05, chest: 1.04, waist: 0.99, thigh: 1.04, calf: 1.03, arm: 1.04 },
      skin: '#d7a581',
      skinShadow: '#aa7958',
      blush: '#c68268',
      lip: '#b06c5e',
      iris: '#463222',
      hairColor: '#1d1816',
      hairHighlight: '#352c28',
      hairStyle: 'benzemaBuzz',
      beardStyle: 'fullTrimmed',
      face: { rx: 1.01, ry: 1.02, rz: 1.01, jawW: 1.05, chinW: 1.06, chinL: 1.02, cheek: 1.03, browThick: 1.12, browTilt: 0.05, noseW: 1.02, noseL: 1.03, noseBridge: 1.06, aquiline: 0.06, lipFull: 1.04, smile: 0.08 },
      boot: { main: '#d92f38', accent: '#dce3ee', sole: '#20242c', laces: '#ffffff' },
      stance: { stanceW: 0.22, lFootZ: 0.03, rFootZ: -0.02, lFootYaw: 0.15, rFootYaw: -0.09, lKnee: 0.05, rKnee: 0.02, torsoYaw: -0.03, torsoPitch: 0.01, headYaw: 0.03, headPitch: -0.01, lShX: -0.05, lShZ: 0.13, lElb: -0.18, rShX: 0.03, rShZ: -0.13, rElb: -0.16 }
    },
    {
      index: 10,
      id: 'ronaldo',
      displayName: 'Cristiano Ronaldo',
      shirtName: 'RONALDO',
      number: '7',
      isGK: false,
      longSleeve: true,
      captain: false,
      height: 1.87,
      build: { shoulder: 1.09, chest: 1.08, waist: 0.94, thigh: 1.07, calf: 1.08, arm: 1.06 },
      skin: '#cf9670',
      skinShadow: '#9e6846',
      blush: '#c1795c',
      lip: '#ad6858',
      iris: '#4a311e',
      hairColor: '#1f1814',
      hairHighlight: '#4a3728',
      hairStyle: 'ronaldoCrest',
      beardStyle: 'none',
      face: { rx: 0.98, ry: 1.04, rz: 1.02, jawW: 1.06, chinW: 1.04, chinL: 1.05, cheek: 1.06, browThick: 1.15, browTilt: 0.09, noseW: 0.96, noseL: 1.04, noseBridge: 1.14, aquiline: 0.10, lipFull: 1.02, smile: 0.14 },
      boot: { main: '#dde4ef', accent: '#eb4b28', sole: '#1f2532', laces: '#f7f9fc' },
      stance: { stanceW: 0.27, lFootZ: 0.02, rFootZ: -0.02, lFootYaw: 0.16, rFootYaw: -0.16, lKnee: 0.02, rKnee: 0.02, torsoYaw: 0.00, torsoPitch: -0.02, headYaw: 0.00, headPitch: -0.05, lShX: -0.05, lShZ: 0.20, lElb: -0.22, rShX: -0.05, rShZ: -0.20, rElb: -0.22 }
    }
  ];

  // ---------------------------------------------------------------------------
  // 2. Math, Safety & Pure Three.js r160 Geometry Utilities
  // ---------------------------------------------------------------------------
  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function gauss(d, sigma) {
    const q = d / sigma;
    return Math.exp(-q * q);
  }

  function seededNoise(i) {
    const x = Math.sin(i * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  /**
   * Guarantees every vertex position, normal, and UV is strictly finite (zero NaN/Infinity).
   */
  function sanitizeGeometry(geom) {
    if (!geom || !geom.attributes || !geom.attributes.position) return geom;
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
        pos.setXYZ(i, Number.isFinite(x) ? x : 0, Number.isFinite(y) ? y : 0, Number.isFinite(z) ? z : 0);
      }
    }
    if (!geom.attributes.normal) {
      geom.computeVertexNormals();
    }
    const norm = geom.attributes.normal;
    if (norm) {
      for (let i = 0; i < norm.count; i++) {
        let nx = norm.getX(i), ny = norm.getY(i), nz = norm.getZ(i);
        const len = Math.hypot(nx, ny, nz);
        if (!Number.isFinite(len) || len < 1e-6) {
          norm.setXYZ(i, 0, 1, 0);
        } else if (Math.abs(len - 1) > 1e-3) {
          norm.setXYZ(i, nx / len, ny / len, nz / len);
        }
      }
    }
    const uv = geom.attributes.uv;
    if (uv) {
      for (let i = 0; i < uv.count; i++) {
        const u = uv.getX(i), v = uv.getY(i);
        if (!Number.isFinite(u) || !Number.isFinite(v)) {
          uv.setXY(i, Number.isFinite(u) ? u : 0.5, Number.isFinite(v) ? v : 0.5);
        }
      }
    }
    geom.computeBoundingBox();
    geom.computeBoundingSphere();
    return geom;
  }

  function colorizeGeometry(geom, colorOrFn) {
    const pos = geom.attributes.position;
    const count = pos.count;
    if (!geom.attributes.normal) geom.computeVertexNormals();
    const norm = geom.attributes.normal;
    const colors = new Float32Array(count * 3);
    if (typeof colorOrFn === 'function') {
      const tmp = new THREE.Color();
      for (let i = 0; i < count; i++) {
        const res = colorOrFn(pos.getX(i), pos.getY(i), pos.getZ(i), norm.getX(i), norm.getY(i), norm.getZ(i), i, tmp);
        const c = res || tmp;
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
    } else {
      const c = colorOrFn instanceof THREE.Color ? colorOrFn : new THREE.Color(colorOrFn);
      for (let i = 0; i < count; i++) {
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
    }
    geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    return geom;
  }

  function transformGeo(geom, pos, rot, scale) {
    const mat = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const p = pos ? new THREE.Vector3(pos[0], pos[1], pos[2]) : new THREE.Vector3(0, 0, 0);
    const s = scale ? new THREE.Vector3(scale[0], scale[1], scale[2]) : new THREE.Vector3(1, 1, 1);
    if (rot) q.setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2], 'XYZ'));
    mat.compose(p, q, s);
    geom.applyMatrix4(mat);
    return sanitizeGeometry(geom);
  }

  function mergeGeometries(geoms, includeColor) {
    const valid = [];
    for (let i = 0; i < geoms.length; i++) {
      const g = geoms[i];
      if (g && g.attributes && g.attributes.position && g.attributes.position.count > 0) {
        valid.push(sanitizeGeometry(g));
      }
    }
    if (valid.length === 0) return null;

    let totalVerts = 0;
    let totalIndices = 0;
    let hasUV = false;
    for (let i = 0; i < valid.length; i++) {
      const g = valid[i];
      if (g.attributes.uv) hasUV = true;
      if (includeColor && !g.attributes.color) colorizeGeometry(g, 0xffffff);
      totalVerts += g.attributes.position.count;
      totalIndices += g.index ? g.index.count : g.attributes.position.count;
    }

    const positions = new Float32Array(totalVerts * 3);
    const normals = new Float32Array(totalVerts * 3);
    const uvs = hasUV ? new Float32Array(totalVerts * 2) : null;
    const colors = includeColor ? new Float32Array(totalVerts * 3) : null;
    const useUint32 = totalVerts > 65535;
    const indices = useUint32 ? new Uint32Array(totalIndices) : new Uint16Array(totalIndices);

    let vOffset = 0;
    let iOffset = 0;
    for (let k = 0; k < valid.length; k++) {
      const g = valid[k];
      const pos = g.attributes.position;
      const norm = g.attributes.normal;
      const uv = g.attributes.uv;
      const col = g.attributes.color;
      const vc = pos.count;

      for (let v = 0; v < vc; v++) {
        const d3 = (vOffset + v) * 3;
        positions[d3] = pos.getX(v);
        positions[d3 + 1] = pos.getY(v);
        positions[d3 + 2] = pos.getZ(v);
        normals[d3] = norm.getX(v);
        normals[d3 + 1] = norm.getY(v);
        normals[d3 + 2] = norm.getZ(v);
        if (uvs) {
          const d2 = (vOffset + v) * 2;
          uvs[d2] = uv ? uv.getX(v) : 0.5;
          uvs[d2 + 1] = uv ? uv.getY(v) : 0.5;
        }
        if (colors) {
          colors[d3] = col ? col.getX(v) : 1;
          colors[d3 + 1] = col ? col.getY(v) : 1;
          colors[d3 + 2] = col ? col.getZ(v) : 1;
        }
      }

      if (g.index) {
        const arr = g.index.array;
        for (let j = 0; j < arr.length; j++) indices[iOffset + j] = arr[j] + vOffset;
        iOffset += arr.length;
      } else {
        for (let j = 0; j < vc; j++) indices[iOffset + j] = vOffset + j;
        iOffset += vc;
      }

      vOffset += vc;
      g.dispose();
    }

    const merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    if (uvs) merged.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    if (colors) merged.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    merged.setIndex(useUint32
      ? new THREE.Uint32BufferAttribute(indices, 1)
      : new THREE.Uint16BufferAttribute(indices, 1));
    return sanitizeGeometry(merged);
  }

  /**
   * High-resolution smooth loft with verified CCW outward normals & exact cylindrical UVs.
   * UV convention: u = 0 at right flank (ang = -PI/2), u = 0.25 front center (+Z),
   * u = 0.5 left flank (+X), u = 0.75 back center (-Z), u = 1.0 right flank.
   * Both front (+Z) and back (-Z) read LEFT-TO-RIGHT cleanly as u increases!
   */
  function buildLoftGeometry(rings, radialSegs, opts) {
    const o = opts || {};
    const capBottom = o.capBottom !== false;
    const capTop = o.capTop !== false;
    const uvOffsetAngle = o.uvOffsetAngle !== undefined ? o.uvOffsetAngle : -PI * 0.5;
    const ringCount = rings.length;
    const stride = radialSegs + 1;

    const positions = [];
    const uvs = [];
    const colors = o.useColor ? [] : null;
    const indices = [];
    const tmpCol = new THREE.Color();

    const yMin = rings[0].y;
    const yMax = rings[ringCount - 1].y;
    const ySpan = Math.max(1e-5, yMax - yMin);

    for (let i = 0; i < ringCount; i++) {
      const r = rings[i];
      const cx = r.x || 0;
      const cy = r.y || 0;
      const cz = r.z || 0;
      const rx = Math.max(1e-4, r.rx);
      const rz = Math.max(1e-4, r.rz !== undefined ? r.rz : r.rx);
      const sq = r.sq || 0;
      const vCoord = r.v !== undefined ? r.v : clamp((cy - yMin) / ySpan, 0, 1);

      for (let j = 0; j <= radialSegs; j++) {
        const u = j / radialSegs;
        const ang = uvOffsetAngle + u * TAU;
        let sx = Math.sin(ang);
        let sz = Math.cos(ang);

        if (sq > 0) {
          const p = 1 - sq * 0.55;
          sx = Math.sign(sx) * Math.pow(Math.abs(sx), p);
          sz = Math.sign(sz) * Math.pow(Math.abs(sz), p);
        }

        let px = cx + sx * rx;
        let py = cy;
        let pz = cz + sz * rz;

        if (r.deform) {
          const out = r.deform(px, py, pz, ang, u, vCoord);
          if (out) { px = out[0]; py = out[1]; pz = out[2]; }
        }

        positions.push(px, py, pz);
        uvs.push(u, vCoord);

        if (colors) {
          if (o.colorFn) {
            const c = o.colorFn(px, py, pz, ang, vCoord, tmpCol) || tmpCol;
            colors.push(c.r, c.g, c.b);
          } else {
            tmpCol.set(r.color !== undefined ? r.color : (o.color !== undefined ? o.color : 0xffffff));
            colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
          }
        }
      }
    }

    for (let i = 0; i < ringCount - 1; i++) {
      for (let j = 0; j < radialSegs; j++) {
        const a = i * stride + j;
        const b = a + 1;
        const c = (i + 1) * stride + j;
        const d = c + 1;
        indices.push(a, b, d, a, d, c);
      }
    }

    if (capBottom && ringCount > 0) {
      const r0 = rings[0];
      const cIdx = positions.length / 3;
      positions.push(r0.x || 0, r0.y || 0, r0.z || 0);
      uvs.push(0.5, 0.0);
      if (colors) {
        tmpCol.set(r0.color !== undefined ? r0.color : (o.color !== undefined ? o.color : 0xffffff));
        colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
      }
      for (let j = 0; j < radialSegs; j++) indices.push(cIdx, j + 1, j);
    }

    if (capTop && ringCount > 0) {
      const rN = rings[ringCount - 1];
      const base = (ringCount - 1) * stride;
      const cIdx = positions.length / 3;
      positions.push(rN.x || 0, rN.y || 0, rN.z || 0);
      uvs.push(0.5, 1.0);
      if (colors) {
        tmpCol.set(rN.color !== undefined ? rN.color : (o.color !== undefined ? o.color : 0xffffff));
        colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
      }
      for (let j = 0; j < radialSegs; j++) indices.push(cIdx, base + j, base + j + 1);
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    if (colors) geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return sanitizeGeometry(geom);
  }

  /**
   * Sweeps a CCW 2D profile [(s, n), ...] along a 3D CatmullRomCurve3 using stable (S = N x T) framing.
   */
  function buildSweptProfile(ctrlPts, profile2D, lenSegs, opts) {
    const o = opts || {};
    const vecPts = ctrlPts.map(function (p) {
      return p instanceof THREE.Vector3 ? p : new THREE.Vector3(p[0], p[1], p[2]);
    });
    const curve = new THREE.CatmullRomCurve3(vecPts, false, 'centripetal', 0.5);
    const pLen = profile2D.length;
    const capStart = o.capStart !== false;
    const capEnd = o.capEnd !== false;
    const widthFn = o.widthFn || function () { return 1; };
    const thickFn = o.thickFn || function () { return 1; };
    const refNormalFn = o.refNormalFn || function () { return new THREE.Vector3(0, 0, 1); };
    const colorFn = o.colorFn;
    const baseColor = new THREE.Color(o.color !== undefined ? o.color : 0xffffff);

    const positions = [];
    const uvs = [];
    const colors = [];
    const indices = [];

    const tmpT = new THREE.Vector3();
    const tmpN = new THREE.Vector3();
    const tmpS = new THREE.Vector3();
    const prevN = new THREE.Vector3();
    const tmpP = new THREE.Vector3();
    const tmpCol = new THREE.Color();

    for (let i = 0; i <= lenSegs; i++) {
      const t = i / lenSegs;
      curve.getPoint(t, tmpP);
      curve.getTangent(t, tmpT);
      if (tmpT.lengthSq() < 1e-8) tmpT.set(0, -1, 0);
      else tmpT.normalize();

      const ref = refNormalFn(tmpP, tmpT, t);
      tmpN.copy(ref).addScaledVector(tmpT, -ref.dot(tmpT));
      if (tmpN.lengthSq() < 1e-6) {
        if (i > 0 && prevN.lengthSq() > 0.1) {
          tmpN.copy(prevN).addScaledVector(tmpT, -prevN.dot(tmpT));
        } else {
          const alt = Math.abs(tmpT.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
          tmpN.copy(alt).addScaledVector(tmpT, -alt.dot(tmpT));
        }
      }
      if (tmpN.lengthSq() < 1e-8) tmpN.set(0, 0, 1);
      else tmpN.normalize();
      if (i > 0 && tmpN.dot(prevN) < 0) tmpN.negate();
      prevN.copy(tmpN);

      tmpS.crossVectors(tmpN, tmpT);
      if (tmpS.lengthSq() < 1e-8) tmpS.set(1, 0, 0);
      else tmpS.normalize();

      const wScale = Math.max(1e-4, widthFn(t));
      const hScale = Math.max(1e-4, thickFn(t));

      for (let j = 0; j < pLen; j++) {
        const ps = profile2D[j][0] * wScale;
        const pn = profile2D[j][1] * hScale;
        const vx = tmpP.x + tmpS.x * ps + tmpN.x * pn;
        const vy = tmpP.y + tmpS.y * ps + tmpN.y * pn;
        const vz = tmpP.z + tmpS.z * ps + tmpN.z * pn;
        positions.push(vx, vy, vz);
        uvs.push(j / pLen, t);

        if (colorFn) {
          const c = colorFn(t, j / pLen, vx, vy, vz, tmpCol) || tmpCol;
          colors.push(c.r, c.g, c.b);
        } else {
          colors.push(baseColor.r, baseColor.g, baseColor.b);
        }
      }
    }

    for (let i = 0; i < lenSegs; i++) {
      for (let j = 0; j < pLen; j++) {
        const jn = (j + 1) % pLen;
        const a = i * pLen + j;
        const b = i * pLen + jn;
        const c = (i + 1) * pLen + j;
        const d = (i + 1) * pLen + jn;
        indices.push(a, b, d, a, d, c);
      }
    }

    if (capStart) {
      const p0 = curve.getPoint(0);
      const cIdx = positions.length / 3;
      positions.push(p0.x, p0.y, p0.z);
      uvs.push(0.5, 0);
      const c0 = colorFn ? (colorFn(0, 0, p0.x, p0.y, p0.z, tmpCol) || tmpCol) : baseColor;
      colors.push(c0.r, c0.g, c0.b);
      for (let j = 0; j < pLen; j++) indices.push(cIdx, (j + 1) % pLen, j);
    }

    if (capEnd) {
      const p1 = curve.getPoint(1);
      const base = lenSegs * pLen;
      const cIdx = positions.length / 3;
      positions.push(p1.x, p1.y, p1.z);
      uvs.push(0.5, 1);
      const c1 = colorFn ? (colorFn(1, 0, p1.x, p1.y, p1.z, tmpCol) || tmpCol) : baseColor;
      colors.push(c1.r, c1.g, c1.b);
      for (let j = 0; j < pLen; j++) indices.push(cIdx, base + j, base + ((j + 1) % pLen));
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return sanitizeGeometry(geom);
  }

  const HAIR_PROFILE = [
    [ 1.00, -0.10],
    [ 0.70,  0.40],
    [ 0.00,  0.72],
    [-0.70,  0.40],
    [-1.00, -0.10],
    [-0.55, -0.34],
    [ 0.00, -0.40],
    [ 0.55, -0.34]
  ];

  const TUBE8_PROFILE = (function () {
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      pts.push([Math.cos(a), Math.sin(a)]);
    }
    return pts;
  })();

  const FLAT_STRAP_PROFILE = [
    [ 1.00,  0.00],
    [ 0.72,  0.48],
    [ 0.00,  0.60],
    [-0.72,  0.48],
    [-1.00,  0.00],
    [-0.72, -0.46],
    [ 0.00, -0.56],
    [ 0.72, -0.46]
  ];

  function buildHairLock(ctrlPts, width, thick, rootCol, midCol, tipCol, headCenter, segs, rootScale, tipScale) {
    return buildSweptProfile(ctrlPts, HAIR_PROFILE, segs || 9, {
      widthFn: function (t) {
        const rEnv = lerp(rootScale !== undefined ? rootScale : 0.78, 1.0, smoothstep(0, 0.22, t));
        const tEnv = 1.0 - (1.0 - (tipScale !== undefined ? tipScale : 0.08)) * Math.pow(smoothstep(0.32, 1.0, t), 1.45);
        return width * rEnv * tEnv;
      },
      thickFn: function (t) {
        const rEnv = lerp(0.80, 1.0, smoothstep(0, 0.2, t));
        const tEnv = 1.0 - 0.88 * Math.pow(smoothstep(0.36, 1.0, t), 1.45);
        return thick * rEnv * tEnv;
      },
      refNormalFn: function (p) {
        const v = new THREE.Vector3(p.x - headCenter.x, (p.y - headCenter.y) * 0.75, p.z - headCenter.z);
        return v.lengthSq() > 1e-6 ? v.normalize() : new THREE.Vector3(0, 1, 0);
      },
      colorFn: function (t, vf, x, y, z, out) {
        if (t < 0.45) out.copy(rootCol).lerp(midCol, t / 0.45);
        else out.copy(midCol).lerp(tipCol, (t - 0.45) / 0.55);
        if (vf > 0.62) out.multiplyScalar(0.82);
        return out;
      }
    });
  }

  function makeBox(w, h, d, color, pos, rot, segs) {
    const s = segs || 1;
    const g = new THREE.BoxGeometry(w, h, d, s, s, s);
    colorizeGeometry(g, color);
    if (pos || rot) transformGeo(g, pos, rot);
    return sanitizeGeometry(g);
  }

  function makeSphere(r, ws, hs, color, pos, rot, scale) {
    const g = new THREE.SphereGeometry(r, ws, hs);
    colorizeGeometry(g, color);
    if (pos || rot || scale) transformGeo(g, pos, rot, scale);
    return sanitizeGeometry(g);
  }

  function makeCylinder(rt, rb, h, segs, color, pos, rot, scale) {
    const g = new THREE.CylinderGeometry(rt, rb, h, segs, 1);
    colorizeGeometry(g, color);
    if (pos || rot || scale) transformGeo(g, pos, rot, scale);
    return sanitizeGeometry(g);
  }

  // ---------------------------------------------------------------------------
  // 3. Procedural CanvasTexture Generators (Face, Eye, 2016-17 Kit, Shorts, Socks)
  // ---------------------------------------------------------------------------
  function createCanvasTex(w, h, drawFn) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }

  function drawClubCrest(ctx, cx, cy, r) {
    ctx.save();
    ctx.translate(cx, cy);
    // Stylized original royal circular emblem (gold border, white field, deep-navy diagonal sash, gold crown)
    ctx.beginPath();
    ctx.arc(0, r * 0.08, r * 0.84, 0, TAU);
    ctx.fillStyle = '#f8f9fc';
    ctx.fill();
    ctx.lineWidth = r * 0.14;
    ctx.strokeStyle = '#d4a63a';
    ctx.stroke();

    // Diagonal royal navy-blue sash
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, r * 0.08, r * 0.76, 0, TAU);
    ctx.clip();
    ctx.strokeStyle = '#1e2c6b';
    ctx.lineWidth = r * 0.30;
    ctx.beginPath();
    ctx.moveTo(-r * 0.75, -r * 0.48);
    ctx.lineTo(r * 0.75, r * 0.64);
    ctx.stroke();

    // Gold monogram arcs inside crest
    ctx.strokeStyle = '#cfa032';
    ctx.lineWidth = r * 0.09;
    ctx.beginPath();
    ctx.arc(0, r * 0.08, r * 0.44, -0.4, PI * 1.15);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.34, r * 0.30);
    ctx.lineTo(-r * 0.16, -r * 0.18);
    ctx.lineTo(0, r * 0.12);
    ctx.lineTo(r * 0.16, -r * 0.18);
    ctx.lineTo(r * 0.34, r * 0.30);
    ctx.stroke();
    ctx.restore();

    // Royal gold crown perched neatly above circle
    ctx.fillStyle = '#d8aa3c';
    ctx.beginPath();
    ctx.moveTo(-r * 0.50, -r * 0.62);
    ctx.lineTo(-r * 0.60, -r * 1.05);
    ctx.lineTo(-r * 0.22, -r * 0.84);
    ctx.lineTo(0, -r * 1.16);
    ctx.lineTo(r * 0.22, -r * 0.84);
    ctx.lineTo(r * 0.60, -r * 1.05);
    ctx.lineTo(r * 0.50, -r * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b92632';
    ctx.fillRect(-r * 0.44, -r * 0.72, r * 0.88, r * 0.12);
    ctx.restore();
  }

  function drawSportMark(ctx, cx, cy, r, color) {
    // Original crisp geometric 3-bar athletic mark
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = color;
    const bars = [
      { x: -r * 0.65, h: r * 0.55 },
      { x: -r * 0.12, h: r * 0.90 },
      { x:  r * 0.42, h: r * 1.25 }
    ];
    for (let i = 0; i < bars.length; i++) {
      ctx.save();
      ctx.translate(bars[i].x, r * 0.45);
      ctx.transform(1, 0, -0.38, 1, 0, 0);
      ctx.fillRect(0, -bars[i].h, r * 0.34, bars[i].h);
      ctx.restore();
    }
    ctx.restore();
  }

  function createJerseyTexture(player) {
    return createCanvasTex(1024, 1024, function (ctx, W, H) {
      const isGK = player.isGK;
      const baseBg = isGK ? '#1d93db' : '#f4f6fa';
      const darkTrim = isGK ? '#123a6b' : '#1e285a'; // 2016-17 deep indigo-navy detail
      const stripeCol = isGK ? '#123a6b' : '#1e285a';
      const textCol = isGK ? '#f7f9fc' : '#1d2759';

      ctx.fillStyle = baseBg;
      ctx.fillRect(0, 0, W, H);

      // Subtle breathable athletic fabric knit micro-pattern
      ctx.fillStyle = isGK ? 'rgba(255,255,255,0.045)' : 'rgba(30,40,90,0.025)';
      for (let y = 0; y < H; y += 8) {
        for (let x = (y % 16 === 0 ? 0 : 4); x < W; x += 8) {
          ctx.fillRect(x, y, 3, 2);
        }
      }

      // Subtle sculpted shading on fabric folds (waist & chest contour)
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0.0, 'rgba(0,0,0,0.06)');
      grad.addColorStop(0.18, 'rgba(255,255,255,0.04)');
      grad.addColorStop(0.75, 'rgba(0,0,0,0.02)');
      grad.addColorStop(1.0, 'rgba(0,0,0,0.09)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // GK geometric tonal chest & shoulder motif (2016-17 GK style)
      if (isGK) {
        ctx.fillStyle = 'rgba(14, 58, 114, 0.22)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(W, 0);
        ctx.lineTo(W, H * 0.22);
        ctx.lineTo(W * 0.75, H * 0.17);
        ctx.lineTo(W * 0.50, H * 0.22);
        ctx.lineTo(W * 0.25, H * 0.17);
        ctx.lineTo(0, H * 0.22);
        ctx.closePath();
        ctx.fill();
      }

      // Signature 2016-17 Three Vertical Deep-Navy Side Stripes!
      // Right flank sits at u=0 / u=1 (x=0 and x=W), Left flank sits at u=0.5 (x=W*0.5)
      ctx.fillStyle = stripeCol;
      const stripeW = 11;
      const stripeGap = 10;
      const stripeTop = H * 0.14;
      const stripeBot = H * 0.94;
      const drawSideTriplet = function (cx) {
        for (let k = -1; k <= 1; k++) {
          const sx = cx + k * (stripeW + stripeGap) - stripeW * 0.5;
          ctx.fillRect(sx, stripeTop, stripeW, stripeBot - stripeTop);
        }
      };
      drawSideTriplet(W * 0.5);
      // Split across u=0 / u=1 seam seamlessly
      drawSideTriplet(0);
      drawSideTriplet(W);

      // Bottom subtle hem stitch accent
      ctx.fillStyle = darkTrim;
      ctx.fillRect(0, H * 0.972, W, H * 0.012);

      // --- FRONT CHEST (centered at u = 0.25 -> x = 256; left-to-right verified!) ---
      const frontX = W * 0.25;

      // Subtle front polo button placket detail at top center chest
      if (!isGK) {
        ctx.fillStyle = '#e7ebf3';
        ctx.fillRect(frontX - 14, 0, 28, H * 0.17);
        ctx.strokeStyle = 'rgba(30,40,90,0.22)';
        ctx.lineWidth = 2;
        ctx.strokeRect(frontX - 14, 0, 28, H * 0.17);
        // Deep-navy inner placket trim
        ctx.fillStyle = darkTrim;
        ctx.fillRect(frontX - 2, 0, 4, H * 0.155);
      }

      // Right Chest (viewer's left, x = frontX - 96): athletic 3-bar emblem
      drawSportMark(ctx, frontX - 98, H * 0.245, 23, textCol);

      // Left Chest (viewer's right, x = frontX + 96): Club Crest Badge
      drawClubCrest(ctx, frontX + 96, H * 0.245, 32);

      // Front Sponsor Typography ("Fly Emirates") centered cleanly across chest
      ctx.save();
      ctx.fillStyle = textCol;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'italic 700 44px Georgia, "Times New Roman", serif';
      ctx.save();ctx.translate(frontX,H*.383);ctx.scale(1,1.57);ctx.fillText('Fly',0,0);ctx.restore();
      ctx.font = '700 58px Georgia, "Times New Roman", serif';
      ctx.save();ctx.translate(frontX,H*.47);ctx.scale(1,1.56);ctx.fillText('Emirates',0,0);ctx.restore();
      ctx.restore();

      // --- BACK OF JERSEY (centered at u = 0.75 -> x = 768; left-to-right verified!) ---
      const backX = W * 0.75;

      // Back top subtle dark-navy neck band detail
      ctx.fillStyle = darkTrim;
      ctx.fillRect(backX - 88, 0, 176, H * 0.035);

      // Player Name across upper back
      ctx.save();
      ctx.fillStyle = textCol;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const nameLen = player.shirtName.length;
      const nameSize = nameLen >= 11 ? 42 : (nameLen >= 8 ? 48 : 54);
      ctx.font = '800 ' + nameSize + 'px "Arial Narrow", "Impact", Arial, sans-serif';
      ctx.save();ctx.translate(backX,H*.235);ctx.scale(1,1.46);ctx.fillText(player.shirtName,0,0,252);ctx.restore();

      // Bold iconic Real Madrid 2016-17 Back Number
      const numSize = player.number.length > 1 ? 235 : 260;
      ctx.font = '900 ' + numSize + 'px "Arial Black", "Impact", Arial, sans-serif';
      ctx.save();ctx.translate(backX,H*.535);ctx.scale(.85,1.95);ctx.fillText(player.number,0,0,266);

      // Crisp inner pinstripe detail inside number (classic 2016-17 aesthetic)
      ctx.lineWidth = 4;
      ctx.strokeStyle = isGK ? 'rgba(18,58,107,0.45)' : 'rgba(244,246,250,0.45)';
      ctx.strokeText(player.number,0,0,266);ctx.restore();

      // Tiny miniature crest dot at lower base of jersey number
      drawClubCrest(ctx, backX, H * 0.725, 13);
      ctx.restore();
    });
  }

  function createShortsLegTexture(player, isRightLeg) {
    return createCanvasTex(512, 512, function (ctx, W, H) {
      const isGK = player.isGK;
      ctx.fillStyle = isGK ? '#1d93db' : '#f4f6fa';
      ctx.fillRect(0, 0, W, H);

      const stripeCol = isGK ? '#123a6b' : '#1e285a';
      const textCol = isGK ? '#f7f9fc' : '#1e285a';

      // Outer leg seam: for left leg (+X), outer side is u = 0.5; for right leg (-X), outer side is u = 0/1
      const outerU = isRightLeg ? 0.0 : 0.5;
      ctx.fillStyle = stripeCol;
      const sw = 10, sg = 8;
      const drawTriplet = function (cx) {
        for (let k = -1; k <= 1; k++) {
          ctx.fillRect(cx + k * (sw + sg) - sw * 0.5, 0, sw, H * 0.96);
        }
      };
      drawTriplet(outerU * W);
      if (isRightLeg) drawTriplet(W);

      // Bottom subtle hem line
      ctx.fillStyle = 'rgba(30,40,90,0.16)';
      ctx.fillRect(0, H * 0.94, W, H * 0.02);

      // Front of leg is at u = 0.25 -> x = 128
      if (isRightLeg) {
        // Authentic small player number on lower front right thigh
        ctx.fillStyle = textCol;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '900 84px "Arial Black", Arial, sans-serif';
        ctx.save();ctx.translate(W*.226,H*.736);ctx.scale(.85,1.75);ctx.fillText(player.number,0,0);ctx.restore();
      } else {
        // Club crest on lower front left thigh
        drawClubCrest(ctx, W * 0.276, H * 0.76, 36);
      }
    });
  }

  function createSockTexture(player) {
    return createCanvasTex(256, 512, function (ctx, W, H) {
      const isGK = player.isGK;
      ctx.fillStyle = isGK ? '#1d93db' : '#f3f5f9';
      ctx.fillRect(0, 0, W, H);

      const navy = isGK ? '#123a6b' : '#1e285a';

      // Ribbed knit subtle vertical texture
      ctx.fillStyle = isGK ? 'rgba(255,255,255,0.05)' : 'rgba(30,40,90,0.035)';
      for (let x = 0; x < W; x += 6) ctx.fillRect(x, 0, 2, H);

      // Classic 2016-17 Fold-Over Sock Cuff Bands at top (y = 0..0.20*H)
      ctx.fillStyle = navy;
      ctx.fillRect(0, H * 0.035, W, H * 0.026);
      ctx.fillRect(0, H * 0.080, W, H * 0.026);
      ctx.fillRect(0, H * 0.125, W, H * 0.026);

      // Subtle front shin text detail ("RMCF" style monogram) at front u = 0.25 -> x = 64
      ctx.fillStyle = isGK ? '#eef5fc' : navy;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 22px Arial, sans-serif';
      ctx.fillText('RMCF', W * 0.25, H * 0.44);
    });
  }

  function createEyeTexture(player) {
    return createCanvasTex(256, 256, function (ctx, W, H) {
      const cx = W * 0.5, cy = H * 0.5;
      // Warm realistic sclera (off-white with gentle corner warmth & upper eyelid shadow)
      const scGrad = ctx.createRadialGradient(cx, cy, W * 0.14, cx, cy, W * 0.52);
      scGrad.addColorStop(0.0, '#eee4dc');
      scGrad.addColorStop(0.75, '#d6c5b9');
      scGrad.addColorStop(1.0, '#b89b8c');
      ctx.fillStyle = scGrad;
      ctx.fillRect(0, 0, W, H);

      // Iris disc (realistic adult iris proportion ~0.27 of eyeball radius)
      const irisR = W * 0.211;
      const baseCol = new THREE.Color(player.iris);
      const darkRim = '#' + baseCol.clone().multiplyScalar(0.35).getHexString();
      const midIris = '#' + baseCol.getHexString();
      const lightIris = '#' + baseCol.clone().lerp(new THREE.Color('#c89c68'), 0.42).getHexString();

      const iGrad = ctx.createRadialGradient(cx, cy, irisR * 0.28, cx, cy, irisR);
      iGrad.addColorStop(0.0, '#100c0b');
      iGrad.addColorStop(0.40, '#140f0e');
      iGrad.addColorStop(0.46, lightIris);
      iGrad.addColorStop(0.78, midIris);
      iGrad.addColorStop(0.92, darkRim);
      iGrad.addColorStop(1.0, 'rgba(20,16,16,0.2)');
      ctx.beginPath();
      ctx.arc(cx, cy, irisR, 0, TAU);
      ctx.fillStyle = iGrad;
      ctx.fill();

      // Delicate radial iris fibers
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < 42; i++) {
        const a = (i / 42) * TAU;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,235,205,0.20)' : 'rgba(15,10,8,0.24)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * irisR * 0.42, Math.sin(a) * irisR * 0.42);
        ctx.lineTo(Math.cos(a) * irisR * 0.88, Math.sin(a) * irisR * 0.88);
        ctx.stroke();
      }
      ctx.restore();

      // Crisp black pupil
      ctx.beginPath();
      ctx.arc(cx, cy, irisR * 0.42, 0, TAU);
      ctx.fillStyle = '#0c090a';
      ctx.fill();

      // Soft upper eyelid ambient shadow cast across top of cornea/sclera
      const lidShadow = ctx.createLinearGradient(0, cy - irisR * 1.4, 0, cy + irisR * 0.25);
      lidShadow.addColorStop(0.0, 'rgba(35,22,18,0.42)');
      lidShadow.addColorStop(0.55, 'rgba(35,22,18,0.12)');
      lidShadow.addColorStop(1.0, 'rgba(35,22,18,0.0)');
      ctx.fillStyle = lidShadow;
      ctx.fillRect(0, 0, W, H);

      // Sharp dual specular corneal catchlights
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.beginPath();
      ctx.arc(cx + irisR * 0.34, cy - irisR * 0.32, irisR * 0.145, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(240,248,255,0.72)';
      ctx.beginPath();
      ctx.arc(cx - irisR * 0.36, cy + irisR * 0.30, irisR * 0.075, 0, TAU);
      ctx.fill();
    });
  }

  /**
   * 512x512 High-Detail Face CanvasTexture mapped directly onto head (theta, phi) UVs:
   *   cx = ((theta + PI) / TAU) * 512,  cy = (phi / PI) * 512
   * Guarantees crisp visible lips, nostril depth, natural skin warmth, and beard root blending!
   */
  function createFaceTexture(player) {
    return createCanvasTex(1024,1024,function(ctx,W,H){ctx.scale(2,2);W/=2;H/=2;
      const f = player.face;
      const toX = function (theta) { return ((theta + PI) / TAU) * W; };
      const toY = function (phi) { return (phi / PI) * H; };

      // 1. Natural warm skin base
      ctx.fillStyle = player.skin;
      ctx.fillRect(0, 0, W, H);

      // 2. Subtle organic skin pore & tone mottling
      for (let i = 0; i < 160; i++) {
        const px = seededNoise(i * 3.1 + player.index * 19) * W;
        const py = (0.28 + seededNoise(i * 7.3 + player.index) * 0.62) * H;
        const pr = 10 + seededNoise(i * 11.7) * 26;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,236,220,0.035)' : 'rgba(90,48,30,0.032)';
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, TAU);
        ctx.fill();
      }

      // 3. Soft warm forehead & nose-bridge highlights
      const noseHi = ctx.createRadialGradient(toX(0), toY(0.56 * PI), 4, toX(0), toY(0.56 * PI), 36);
      noseHi.addColorStop(0, 'rgba(255,244,232,0.11)');
      noseHi.addColorStop(1, 'rgba(255,244,232,0)');
      ctx.fillStyle = noseHi;
      ctx.fillRect(toX(-0.3), toY(0.42 * PI), toX(0.3) - toX(-0.3), toY(0.66 * PI) - toY(0.42 * PI));

      // 4. Healthy cheek & ear warmth (subtle blush)
      for (let s = -1; s <= 1; s += 2) {
        const chx = toX(s * 0.50);
        const chy = toY(0.61 * PI);
        const chGrad = ctx.createRadialGradient(chx, chy, 4, chx, chy, 38);
        chGrad.addColorStop(0, player.blush);
        chGrad.addColorStop(1, 'rgba(180,100,80,0)');
        ctx.save();
        ctx.globalAlpha = 0.29;
        ctx.fillStyle = chGrad;
        ctx.beginPath();
        ctx.arc(chx, chy, 38, 0, TAU);
        ctx.fill();
        ctx.restore();
      }

      // 5. Orbital socket ambient occlusion & under-brow depth + subtle nasolabial folds
      for (let s = -1; s <= 1; s += 2) {
        const ox = toX(s * 0.34);
        const oy = toY(0.505 * PI);
        const oGrad = ctx.createRadialGradient(ox, oy, 5, ox, oy, 26);
        oGrad.addColorStop(0, 'rgba(58,32,22,0.34)');
        oGrad.addColorStop(0.7, 'rgba(72,42,30,0.14)');
        oGrad.addColorStop(1, 'rgba(72,42,30,0)');
        ctx.fillStyle = oGrad;
        ctx.beginPath();
        ctx.arc(ox, oy, 26, 0, TAU);
        ctx.fill();

        // Subtle athletic nasolabial contour line from nose wing toward mouth corner
        ctx.strokeStyle = 'rgba(75,40,28,0.04)';
        ctx.lineWidth = 1.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(toX(s * 0.13), toY(0.635 * PI));
        ctx.quadraticCurveTo(toX(s * 0.24), toY(0.68 * PI), toX(s * 0.25), toY(0.735 * PI));
        ctx.stroke();
      }

      // 6. Crisp Nose Underside Shadow & Dark Nostril Cavities
      const noseUnderGrad = ctx.createRadialGradient(toX(0), toY(0.648 * PI), 2, toX(0), toY(0.648 * PI), 22);
      noseUnderGrad.addColorStop(0, 'rgba(55,28,18,0.36)');
      noseUnderGrad.addColorStop(1, 'rgba(55,28,18,0)');
      ctx.fillStyle = noseUnderGrad;
      ctx.beginPath();
      ctx.ellipse(toX(0), toY(0.648 * PI), 22 * f.noseW, 10, 0, 0, TAU);
      ctx.fill();

      for (let s = -1; s <= 1; s += 2) {
        ctx.fillStyle = 'rgba(42,19,14,0.72)';
        ctx.beginPath();
        ctx.ellipse(toX(s * 0.110 * f.noseW), toY(0.640 * PI), 3.6 * f.noseW, 2.16, s * -0.25, 0, TAU);
        ctx.fill();
      }

      // 7. Under-Jaw & Under-Chin Shading
      const jawGrad = ctx.createLinearGradient(0, toY(0.84 * PI), 0, toY(0.98 * PI));
      jawGrad.addColorStop(0, 'rgba(65,36,24,0)');
      jawGrad.addColorStop(1, 'rgba(55,28,18,0.38)');
      ctx.fillStyle = jawGrad;
      ctx.fillRect(0, toY(0.84 * PI), W, H * 0.16);


      for(let side of [-1,1]){
        ctx.save();
        ctx.translate(toX(side*.353),toY(.509*PI));
        ctx.scale(side,1);
        const shadow=(x,y,w,h,c)=>{
          ctx.save();ctx.translate(x,y);ctx.scale(w,h);
          const g=ctx.createRadialGradient(0,0,0,0,0,1);
          g.addColorStop(0,c);g.addColorStop(1,'rgba(77,32,23,0)');
          ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
        };
        shadow(0,-4,22,11,'rgba(59,25,19,.41)');
        shadow(0,12,20,7,'rgba(85,48,35,.21)');
        shadow(20,70,23,28,'rgba(94,52,34,.17)');
        shadow(-11,65,6,10,'rgba(79,33,24,.28)');
        shadow(0,96,6,6,'rgba(78,29,22,.26)');
        ctx.restore();
      }
      const bs=player.beardStyle;
      if(bs && bs!=='none'){
        const crop=ctx.getImageData(270,534,484,452);
        const data=crop.data;
        const base=parseInt(player.hairColor.slice(1),16);
        const cols=[(base>>16)&255,(base>>8)&255,base&255];
        for(let y=0;y<452;++y)for(let x=0;x<484;++x){
          const a=(x-242)*TAU/1024, h=(y+534)/1024;
          const d=beardDensity(bs,Math.abs(a),h);
          if(d<.001)continue;
          const ix=(y*484+x)*4;
          let noise=seededNoise(x*7.1+y*5.6+player.index);
          const w=Math.min(.985,d*(.77+.35*noise));
          for(let k=0;k<3;k++)data[ix+k]=lerp(data[ix+k],cols[k]+noise*14,w);
        }
        ctx.putImageData(crop,270,534);
        ctx.lineCap='round';
        for(let k=0;k<17000;k++){
          const a=2.64*seededNoise(k*91.4+player.index)-1.32;
          const h=.531+.395*seededNoise(k*19.7+5);
          const d=beardDensity(bs,Math.abs(a),h);
          if(d<.03) continue;
          const n=seededNoise(k*53.6),l=.4+1.95*d*n;
          ctx.strokeStyle=n>.94?'rgba(209,164,123,.22)':'rgba(20,13,10,.55)';
          ctx.globalAlpha=d;ctx.lineWidth=.34+.41*n;
          const x=toX(a), y=h*H;
          ctx.beginPath();ctx.moveTo(x,y);
          ctx.lineTo(x+l*(Math.abs(a)<.32&&h<.7?1.12:-.47)*Math.sign(a),y+l);
          ctx.stroke();
        }
        ctx.globalAlpha=1;
      }
      // 9. CLEAR, UNMISTAKABLE ANATOMICAL LIPS & MOUTH PARTING LINE!
      // Drawn AFTER beard layer so lips ALWAYS stand out crisply and naturally!
      const mW = 0.367;
      const lipCenterPhi = 0.703 * PI;
      const smileLift = 0.013 * PI * (0.62+f.smile);
      const lipX0 = toX(-mW);
      const lipX1 = toX(mW);
      const lipMidX = toX(0);
      const lipMidY = toY(lipCenterPhi);
      const cornerY = toY(lipCenterPhi - smileLift);
      const lipThick = 9.2 * f.lipFull;

      // Upper lip with Cupid's bow (slightly darker shade than lower lip, realistic lighting!)
      const upperCol = new THREE.Color(player.lip).multiplyScalar(0.84);
      ctx.fillStyle = '#' + upperCol.getHexString();
      ctx.beginPath();
      ctx.moveTo(lipX0, cornerY);
      ctx.quadraticCurveTo(toX(-mW * 0.42), lipMidY - lipThick * 0.92, toX(-mW * 0.16), lipMidY - lipThick * 0.82);
      ctx.quadraticCurveTo(lipMidX, lipMidY - lipThick * 0.58, toX(mW * 0.16), lipMidY - lipThick * 0.82);
      ctx.quadraticCurveTo(toX(mW * 0.42), lipMidY - lipThick * 0.92, lipX1, cornerY);
      ctx.quadraticCurveTo(lipMidX, lipMidY + 1.5, lipX0, cornerY);
      ctx.closePath();
      ctx.fill();

      // Lower lip pillow (slightly warmer/fuller with subtle specular highlight!)
      ctx.fillStyle = player.lip;
      ctx.beginPath();
      ctx.moveTo(lipX0 + 2, cornerY);
      ctx.quadraticCurveTo(lipMidX, lipMidY + 1.0, lipX1 - 2, cornerY);
      ctx.quadraticCurveTo(toX(mW * 0.55), lipMidY + lipThick * 1.15, lipMidX, lipMidY + lipThick * 1.12);
      ctx.quadraticCurveTo(toX(-mW * 0.55), lipMidY + lipThick * 1.15, lipX0 + 2, cornerY);
      ctx.closePath();
      ctx.fill();

      // Soft lower lip highlight
      ctx.fillStyle = 'rgba(255,232,224,0.125)';
      ctx.beginPath();
      ctx.ellipse(lipMidX, lipMidY + lipThick * 0.55, (lipX1 - lipX0) * 0.26, lipThick * 0.28, 0, 0, TAU);
      ctx.fill();

      // Crisp Dark Mouth Parting Crease & Subtle Smile Corner Dimples (100% readable at all distances!)
      ctx.strokeStyle = 'rgba(55, 28, 21, 0.67)';
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lipX0, cornerY);
      ctx.quadraticCurveTo(toX(-mW * 0.35), lipMidY + 1.2, lipMidX, lipMidY + 0.6);
      ctx.quadraticCurveTo(toX(mW * 0.35), lipMidY + 1.2, lipX1, cornerY);
      ctx.stroke();

      // Subtle mentolabial shadow right below lower lip
      ctx.fillStyle = 'rgba(65,34,24,0.095)';
      ctx.beginPath();
      ctx.ellipse(lipMidX, lipMidY + lipThick * 1.48, (lipX1 - lipX0) * 0.34, 4.5, 0, 0, TAU);
      ctx.fill();
    });
  }

  // ---------------------------------------------------------------------------
  // 4. High-Resolution Sculpted Adult Head, 3D Eyelids, Hairstyles & Beards
  // ---------------------------------------------------------------------------

  function beardDensity(style,a,h){
    if(!style||style==='none'||h<.515||a>1.44)return 0;
    const depth={fullDense:1,ramosBeard:.9,fullTrimmed:.92,shortTrim:.64,lightStubble:.21,lightGoatee:.62}[style]||0;
    const edge=.743-.193*smoothstep(.26,1.3,a)+.013*gauss(a-.175,.095);
    const field=smoothstep(edge-.043,edge+.047,h)*smoothstep(.968,.883,h)*smoothstep(1.39,1.05,a);
    const moust=.89*gauss(h-(.666+.089*a),.016)*smoothstep(.35,.19,a)*(1-.42*gauss(a,.031));
    const sides=.66*gauss(a-.326,.06)*gauss(h-.705,.035);
    return depth*Math.max(field*(style==='lightGoatee'?smoothstep(.39,.14,a):1),moust,sides);
  }
  function createAdultHeadEvaluator(player, headHeight) {
    const f = player.face;
    // Adult male head proportions (~0.238m tall for 1.85m player)
    const ry = headHeight * 0.484 * f.ry;
    const rx = ry * 0.752 * f.rx;
    const rz = ry * 0.85 * f.rz;
    const centerY = ry * 0.96;

    function evalPoint(theta, phi, out) {
      const sp = Math.sin(phi);
      const cp = Math.cos(phi);
      const st = Math.sin(theta);
      const ct = Math.cos(theta);
      const absT = Math.abs(theta);
      const frontMask = smoothstep(-0.25, 0.45, ct);
      const backMask = smoothstep(0.15, -0.55, ct);

      let localRx = rx;
      let localRy = ry;
      let localRz = rz;

      // Realistic occipital cranium curve at back of skull
      const occ = backMask * gauss(phi - 0.43 * PI, 0.22 * PI);
      localRz += rz * 0.11 * occ;
      localRy += ry * 0.03 * occ;

      // Subtle temple indentation
      const temple = gauss(absT - 0.90, 0.30) * gauss(phi - 0.42 * PI, 0.13 * PI);
      localRx -= rx * 0.028 * temple;

      // SOLID ADULT MALE JAW & CHIN (avoiding pointy chin completely!)
      // Keep lower face width broad down to mandibular gonion, tapering into a solid flat-rounded chin!
      const lowerMask = smoothstep(0.50 * PI, 0.90 * PI, phi);
      const jawHold = lerp(1.0, 0.86 + 0.14 * f.jawW, smoothstep(0.54 * PI, 0.78 * PI, phi));
      // Broaden sin(phi) gently in the chin zone so chin has real adult width instead of pinching to a point!
      const chinBroaden = 1.0 + 0.34 * f.chinW * gauss(phi - 0.855 * PI, 0.08 * PI) * frontMask;

      let x = sp * st * localRx * jawHold * (1.0 + 0.14 * lowerMask + 0.36*(chinBroaden-1.0));
      let y = centerY + cp * localRy;
      let z = sp * ct * localRz;

      // Sculpted Mandibular Jaw Angle (gonion) on both sides
      const gonion = gauss(absT - 0.96, 0.34) * gauss(phi - 0.735 * PI, 0.095 * PI);
      x += Math.sign(st) * rx * 0.077 * f.jawW * gonion;
      z += rz * 0.045 * f.jawW * gonion;

      // Solid Rounded-Square Adult Mentum Chin Platform (flat across front, never needle-point!)
      const chinFlat = Math.exp(-Math.pow(absT / (0.36 * f.chinW), 2.8)) * gauss(phi - 0.855 * PI, 0.068 * PI);
      z += rz * 0.094 * f.chinL * chinFlat;
      y -= ry * 0.016 * f.chinL * chinFlat;

      // Clean submental throat plane under jaw (pulls sharply back toward neck)
      const underJaw = smoothstep(0.875 * PI, 0.985 * PI, phi);
      z -= rz * 0.15 * underJaw * frontMask; z += rz * 0.155 * gauss(phi - PI*0.78,PI*0.15) * gauss(absT,0.76);
      y += ry * 0.06 * underJaw;

      // Sculpted Zygomatic Cheekbones (high athletic male cheekbones)
      const cheek = gauss(absT - 0.56, 0.28) * gauss(phi - 0.595 * PI, 0.105 * PI);
      x += Math.sign(st) * rx * 0.035 * f.cheek * cheek;
      z += rz * 0.046 * f.cheek * cheek;

      // Prominent Supraorbital Brow Ridge & Glabella
      const browRidge = gauss(absT, 0.58) * gauss(phi - 0.440 * PI, 0.048 * PI) * frontMask;
      z += rz * 0.056 * f.browThick * browRidge;

      // Deep Realistic Orbital Sockets (recessed cleanly behind brow & cheek)
      const lEyeD = Math.hypot((theta - 0.34) / 0.20, (phi - 0.515 * PI) / (0.064 * PI));
      const rEyeD = Math.hypot((theta + 0.34) / 0.20, (phi - 0.515 * PI) / (0.064 * PI));
      const socket = Math.exp(-lEyeD * lEyeD) + Math.exp(-rEyeD * rEyeD);
      z -= rz * 0.078 * socket;

      // Sculpted Individual Adult Nose (bridge, optional aquiline bump, defined tip, alar wings, subnasale)
      const nW = f.noseW;
      const nLen = f.noseL;
      const tipPhi = (0.606 + (nLen - 1.0) * 0.025) * PI;
      const bridgeMask = gauss(absT, 0.102 * nW) * smoothstep(0.455 * PI, 0.515 * PI, phi) * (1.0 - smoothstep(tipPhi - 0.01 * PI, tipPhi + 0.03 * PI, phi));
      const aquilineBump = f.aquiline * gauss(absT, 0.075 * nW) * gauss(phi - 0.545 * PI, 0.034 * PI);
      const tipMask = gauss(absT, 0.121 * nW) * gauss(phi - tipPhi, 0.034 * PI);
      const alaMask = (gauss(theta - 0.143 * nW, 0.074 * nW) + gauss(theta + 0.143 * nW, 0.074 * nW)) * gauss(phi - (tipPhi + 0.016 * PI), 0.022 * PI);
      const subNas = gauss(absT, 0.11 * nW) * gauss(phi - (tipPhi + 0.045 * PI), 0.020 * PI);

      z += rz * (0.115 * f.noseBridge * bridgeMask + 0.055 * aquilineBump + 0.152 * tipMask + 0.080 * alaMask - 0.045 * subNas);
      y -= ry * 0.022 * tipMask;

      // Philtrum columns & groove
      const philtrumGroove = gauss(absT, 0.038) * gauss(phi - 0.678 * PI, 0.020 * PI);
      z -= rz * 0.018 * philtrumGroove;

      // CLEAR 3D SCULPTED LIPS & MOUTH CREASE (matches Face CanvasTexture exact phi = 0.728*PI!)
      const mW = 0.367;
      const smileLift = 0.013 * PI * (0.62+f.smile) * Math.pow(clamp(absT / mW, 0, 1.15), 1.7);
      const phiLip = 0.703 * PI - smileLift;
      const lipHoriz = Math.exp(-Math.pow(absT / (mW * 0.90), 2.5));
      const cupids = 1.0 - 0.28 * gauss(absT, 0.042);

      const upperLip = lipHoriz * gauss(phi - (phiLip - 0.018 * PI), 0.015 * PI) * cupids;
      const mouthPart = lipHoriz * gauss(phi - phiLip, 0.0085 * PI);
      const lowerLip = lipHoriz * gauss(phi - (phiLip + 0.020 * PI), 0.017 * PI);
      const mentoFold = gauss(absT, 0.18) * gauss(phi - 0.785 * PI, 0.022 * PI);

      z += rz * (0.039 * f.lipFull * upperLip - 0.013 * mouthPart + 0.036 * f.lipFull * lowerLip - 0.024 * mentoFold);


      const h=phi/PI, age=player.index, a=absT;
      const taper=[.034,.01,.066,.027,.022,.006,.056,.029,.049,.013,.044][age];
      x*=1-taper*gauss(h-.696,.12)-.053*gauss(h-.874,.079);
      x+=rx*.009*gauss(h-.603,.055)*gauss(a,.28)*Math.sin(age+1);
      const e=(a-.353)/.175;
      const lid=.515-.002*e+.0015*e*e;
      const peri=gauss(e,1.06);
      const upper=lid-.023+.012*e*e;
      const lower=lid+.018-.008*e*e;
      z+=rz*peri*(.026*gauss(h-lid,.014)+.019*gauss(h-upper,.008)
                 -.019*gauss(h-upper+.01,.006)+.018*gauss(h-lower,.012)
                 -.012*gauss(h-lower-.012,.009));
      z-=rz*(.015*gauss(h-.616,.026)*gauss(a-.216,.041)
           +.014*gauss(h-.636,.014)*gauss(a-.11,.048));
      const fold=a-.18-.185*smoothstep(.612,.716,h);
      z+=rz*gauss(h-.68,.06)*(.013*gauss(fold-.068,.07)-.011*gauss(fold,.035));
      z+=rz*(.047*gauss(a,.49)*gauss(h-.713,.105)+.014*gauss(a,.26)*gauss(h-.805,.05)
           -.019*gauss(a-.37,.071)*gauss(h-.703,.019)-.025*gauss(a-.724,.224)*gauss(h-.674,.056));
      y+=ry*.012*gauss(h-.708,.046)*gauss(a-.30,.13)*Math.sin(age*1.63+1)*Math.sign(st);
      if(h>.525&&a<1.44){
        const dep=beardDensity(player.beardStyle,a,h);
        const soft=dep*dep*smoothstep(.655,.799,h);
        z+=rz*.064*soft*ct;
        y-=ry*.039*soft;
        x+=rx*.046*soft*st;
      }
      if (out) { out.set(x, y, z); return out; }
      return new THREE.Vector3(x, y, z);
    }

    function evalNormal(theta, phi) {
      const eps = 0.010;
      const p0 = evalPoint(theta, phi);
      const pT = evalPoint(theta + eps, phi);
      const pP = evalPoint(theta, clamp(phi + eps, 0.010, PI - 0.010));
      const vP = pP.sub(p0);
      const vT = pT.sub(p0);
      const n = new THREE.Vector3().crossVectors(vP, vT);
      if (n.lengthSq() < 1e-10) return new THREE.Vector3(0, phi < PI * 0.5 ? 1 : -1, 0);
      return n.normalize();
    }

    return { rx: rx, ry: ry, rz: rz, centerY: centerY, evalPoint: evalPoint, evalNormal: evalNormal };
  }

  function buildHighResHeadMesh(evalHead) {
    // 84 x 64 = 10,752 triangles -> silky-smooth adult facial sculpture!
    const segU = 148;
    const segV = 138;

    const thetas = [];
    for (let iu = 0; iu <= segU; iu++) {
      const s = (iu / segU) * 2 - 1;
      // Concentrate front-face resolution while maintaining exact UV mapping
      const shaped = 0.48 * s + 0.52 * s * s * s;
      thetas.push(shaped * PI);
    }

    const phis = [];
    for (let iv = 0; iv <= segV; iv++) {
      const t = iv / segV;
      const shaped = t + 0.045 * Math.sin(TAU * t);
      phis.push(lerp(0.014, PI - 0.014, clamp(shaped, 0, 1)));
    }

    const positions = [];
    const uvs = [];
    const indices = [];
    const p = new THREE.Vector3();

    for (let iv = 0; iv <= segV; iv++) {
      const phi = phis[iv];
      const v = 1.0 - phi / PI;
      for (let iu = 0; iu <= segU; iu++) {
        const theta = thetas[iu];
        const u = (theta + PI) / TAU;
        evalHead.evalPoint(theta, phi, p);
        positions.push(p.x, p.y, p.z);
        uvs.push(u, v);
      }
    }

    const stride = segU + 1;
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = iv * stride + iu;
        const b = a + 1;
        const c = (iv + 1) * stride + iu;
        const d = c + 1;
        indices.push(a, c, b, c, d, b);
      }
    }

    // Close tiny north & south poles cleanly without degenerate normals
    const topCenter = evalHead.evalPoint(0, 0.002);
    const topIdx = positions.length / 3;
    positions.push(topCenter.x, topCenter.y, topCenter.z);
    uvs.push(0.5, 1.0);
    for (let iu = 0; iu < segU; iu++) indices.push(topIdx, iu, iu + 1);

    const botCenter = evalHead.evalPoint(0, PI - 0.002);
    const botIdx = positions.length / 3;
    const botBase = segV * stride;
    positions.push(botCenter.x, botCenter.y, botCenter.z);
    uvs.push(0.5, 0.0);
    for (let iu = 0; iu < segU; iu++) indices.push(botIdx, botBase + iu + 1, botBase + iu);

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return sanitizeGeometry(geom);
  }

  function buildSculptedEars(evalHead, player) {
    const geoms = [];
    const s = evalHead.ry / 0.120;
    const skinCol = new THREE.Color(player.skin);
    const earShade = new THREE.Color(player.skinShadow);

    for (let side = -1; side <= 1; side += 2) {
      const anchor = evalHead.evalPoint(side * 1.50, 0.565 * PI); anchor.x -= side*0.0078*s;
      // Sculpted outer helix rim via curved tube
      const helixPts = [
        [anchor.x + side * 0.003 * s, anchor.y + 0.016 * s, anchor.z + 0.008 * s],
        [anchor.x + side * 0.013 * s, anchor.y + 0.024 * s, anchor.z - 0.004 * s],
        [anchor.x + side * 0.015 * s, anchor.y + 0.004 * s, anchor.z - 0.016 * s],
        [anchor.x + side * 0.012 * s, anchor.y - 0.018 * s, anchor.z - 0.012 * s],
        [anchor.x + side * 0.006 * s, anchor.y - 0.026 * s, anchor.z + 0.001 * s]
      ];
      geoms.push(buildSweptProfile(helixPts, TUBE8_PROFILE, 12, {
        widthFn: function (t) { return lerp(0.0048, 0.0062, Math.sin(t * PI)) * s; },
        thickFn: function (t) { return lerp(0.0044, 0.0056, Math.sin(t * PI)) * s; },
        color: skinCol.getHex()
      }));

      // Inner pinna bowl & soft earlobe
      const pinna = new THREE.SphereGeometry(0.019 * s, 14, 10);
      colorizeGeometry(pinna, function (x, y, z, nx, ny, nz, idx, out) {
        out.copy(skinCol);
        if (z > 0.002 * s && Math.abs(y) < 0.012 * s) out.lerp(earShade, 0.52);
        return out;
      });
      transformGeo(pinna, [anchor.x + side * 0.007 * s, anchor.y - 0.002 * s, anchor.z - 0.005 * s], [0.05, -side * 0.34, side * 0.14], [0.65, 1.34, 0.88]);
      geoms.push(pinna);

      geoms.push(makeSphere(0.0075 * s, 10, 8, skinCol, [anchor.x + side * 0.005 * s, anchor.y - 0.025 * s, anchor.z - 0.002 * s], null, [0.75, 0.95, 0.82]));
    }
    return geoms;
  }

  function buildEyeballMesh(r, sx, sy, sz) {
    // Custom front-projected UV sphere so iris texture maps sharply onto front cornea (+Z) with zero pole distortion!
    const g = new THREE.SphereGeometry(r, 24, 16);
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      if (z >= 0) {
        const u = clamp(0.5 + x / (2.0 * r), 0.02, 0.98);
        const v = clamp(0.5 + y / (2.0 * r), 0.02, 0.98);
        uv.setXY(i, u, v);
      } else {
        uv.setXY(i, 0.03, 0.5);
      }
      pos.setXYZ(i, x * sx, y * sy, z * sz);
    }
    g.computeVertexNormals();
    return sanitizeGeometry(g);
  }

  function buildEyesEyelidsAndBrows(evalHead, player) {
    const eyeGeoms = [];
    const lidGeoms = [];
    const browGeoms = [];

    const sHead = evalHead.ry / 0.120;
    const eyeR = 0.0138 * sHead;
    const eyeSX = 1.04, eyeSY = 0.96, eyeSZ = 0.94;
    const eyeTheta = 0.353;
    const eyePhi = 0.515 * PI;

    const skinCol = new THREE.Color(player.skin);
    const lidCreaseCol = new THREE.Color(player.skinShadow);
    const lashCol = new THREE.Color(player.hairColor).multiplyScalar(0.55);
    const browCol = new THREE.Color(player.hairColor).multiplyScalar(0.92);

    for (let side = -1; side <= 1; side += 2) {

      const vertices=[], uv=[], indices=[], upper=[], lower=[];
      const U=34, V=10;
      for(let i=0;i<=U;i++){
        const t=2*i/U-1,env=Math.pow(Math.max(0,1-t*t),.81);
        const th=side*(eyeTheta+0.171*t);
        for(let j=0;j<=V;j++){
          const q=j/V;
          const phi=eyePhi + ((.034-.074*q)*env-.008*t+.002*t*t);
          const pt=evalHead.evalPoint(th,phi);
          pt.z+=sHead*(.0011+.0038*env*(1-.5*Math.pow(2*q-1,2)));
          vertices.push(pt.x,pt.y,pt.z);
          uv.push(.5+.48*t*side,.49+(q-.5)*.314*env);
          if(j===V||j===0)(j===V?upper:lower).push(pt.clone());
          if(i<U&&j<V){
            const A=i*(V+1)+j,B=A+V+1;
            if(side>0)indices.push(A,B,A+1,A+1,B,B+1);
            else indices.push(A,A+1,B,A+1,B+1,B);
          }
        }
      }
      const eye=new THREE.BufferGeometry();
      eye.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
      eye.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      eye.setIndex(indices); eye.computeVertexNormals(); eyeGeoms.push(eye);
      for(const arc of [upper,lower]){
        const up=arc===upper;
        lidGeoms.push(buildSweptProfile(arc,TUBE8_PROFILE,22,{
          widthFn:t=>sHead*(.00015+(up ? .00105 : .00051)*Math.sin(PI*t)),
          thickFn:t=>sHead*.0007,
          color:up?lashCol.getHex():lidCreaseCol.getHex()
        }));
      }

      for(const up of [true,false]){
        const path=[];
        for(let i=0;i<=18;i++){
          const t=i/9-1, env=Math.sqrt(Math.max(0,1-t*t));
          const th=side*(eyeTheta+.168*t);
          const phi=eyePhi+(up?-.077:.062)*env-.005*t+.001;
          const p=evalHead.evalPoint(th,phi);
          p.z+=.00043*sHead; path.push(p);
        }
        lidGeoms.push(buildSweptProfile(path,TUBE8_PROFILE,22,{
          widthFn:t=>sHead*.00047*Math.pow(Math.max(0,Math.sin(PI*t)),.53),
          thickFn:t=>sHead*.00037,
          color:lidCreaseCol.clone().multiplyScalar(up ? .54 : .88).getHex()
        }));
      }
      // 4. Sculpted 3D Adult Eyebrows (tailored thickness & angle per player)
      const browPts = [];
      const bThick = player.face.browThick;
      const bTilt = player.face.browTilt;
      for (let k = 0; k <= 6; k++) {
        const u = k / 6; // 0 inner -> 1 outer
        const th = side * lerp(0.139, 0.672, u);
        const arch = Math.sin(Math.pow(u, 1.23) * PI) * (0.009 + 0.041*bTilt);
        const tilt = (u - 0.45) * bTilt * 0.045;
        const ph = (0.476 - arch - tilt + .002*side*Math.sin(player.index)) * PI;
        const bp = evalHead.evalPoint(th, ph);
        const bn = evalHead.evalNormal(th, ph);
        bp.addScaledVector(bn, 0.00054 * sHead);
        browPts.push(bp);
      }
      browGeoms.push(buildSweptProfile(browPts, FLAT_STRAP_PROFILE, 10, {
        widthFn: function (t) { return 0.0031*bThick*lerp(1.15,.025,t*t)*(.13+.87*smoothstep(0,.13,t)) * sHead; },
        thickFn: function (t) { return 0.0014 * bThick * lerp(1.0, 0.45, t) * sHead; },
        refNormalFn: function () { return new THREE.Vector3(0, 0.25, 1).normalize(); },
        color: browCol.getHex()
      }));
    }

    return { eyeGeoms: eyeGeoms, lidGeoms: lidGeoms, browGeoms: browGeoms };
  }

  // ---------------------------------------------------------------------------
  // 5. Individual Hairstyles & Sculpted 3D Beards (11 Distinct Player Looks!)
  // ---------------------------------------------------------------------------
  function buildScalpHairCap(evalHead, player, thicknessScale) {
    const segU = 102;
    const segV = 45;
    const s = evalHead.ry / 0.120;
    const baseCol = new THREE.Color(player.hairColor);
    const rootCol = baseCol.clone().multiplyScalar(0.70);
    const hiCol = new THREE.Color(player.hairHighlight);
    const tmpCol = new THREE.Color();
    const isShortFade = (player.hairStyle === 'varaneFade' || player.hairStyle === 'casemiroBuzz' || player.hairStyle === 'benzemaBuzz' || player.hairStyle === 'navasCrop');

    const positions = [];
    const colors = [];
    const indices = [];

    for (let iv = 0; iv <= segV; iv++) {
      const vf = iv / segV;
      for (let iu = 0; iu <= segU; iu++) {
        const uf = iu / segU;
        const theta = (uf * 2 - 1) * PI;
        const absT = Math.abs(theta);

        let maxPhi;
        if (absT < 0.78) {
          // Crisp realistic adult male hairline (slight natural temple recession)
          const templeRecess = gauss(absT - 0.56, 0.20) * 0.013 * PI;
          maxPhi = lerp((0.331+.008*Math.sin(player.index)) * PI, 0.405 * PI, smoothstep(0.55, 0.78, absT)) - templeRecess;
        } else if (absT < 1.54) {
          maxPhi = lerp(0.405 * PI, 0.595 * PI, smoothstep(0.78, 1.54, absT));
        } else {
          maxPhi = lerp(0.595 * PI, 0.715 * PI, smoothstep(1.54, PI, absT));
        }

        const phi = lerp(0.0001, maxPhi, vf);
        const p = evalHead.evalPoint(theta, phi);
        const n = evalHead.evalNormal(theta, phi);

        // Taper side fade smoothly on faded styles, fuller top crown
        const sideFade = isShortFade ? lerp(1.0, 0.35, smoothstep(0.32 * PI, 0.66 * PI, phi)) : 1.0;
        const crownBoost = 0.0041 * thicknessScale * Math.exp(-Math.pow(phi / (0.40 * PI), 2));
        const bodyThick = 0.0039 * thicknessScale * sideFade * (1.0 - 0.62 * Math.pow(vf, 2.0));
        const outDist = (iv === segV ? -0.0008 : (0.0021 + bodyThick + crownBoost)) * s;
        n.set(p.x,(p.y-evalHead.centerY)*0.93,p.z).normalize();
        if(iv===0){p.set(0,evalHead.centerY+evalHead.ry*1.002,0); n.set(0,1,0);}
        p.addScaledVector(n, outDist);

        positions.push(p.x, p.y, p.z);

        const texGrain = 0.78 + 0.44 * seededNoise(iu * 19 + iv * 37 + player.index);
        tmpCol.copy(baseCol).lerp(hiCol, gauss(phi - 0.24 * PI, 0.15 * PI) * 0.55);
        tmpCol.lerp(rootCol, smoothstep(0.70, 1.0, vf) * 0.65).multiplyScalar(texGrain);
        colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
      }
    }

    const stride = segU + 1;
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = iv * stride + iu;
        const b = a + 1;
        const c = (iv + 1) * stride + iu;
        const d = c + 1;
        indices.push(a, c, b, c, d, b);
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return sanitizeGeometry(geom);
  }

  function buildPlayerHairAndBeard(evalHead, player) {
    const geoms = [];
    const s = evalHead.ry / 0.120;
    const headCenter = new THREE.Vector3(0, evalHead.centerY, 0);
    const midCol = new THREE.Color(player.hairColor);
    const rootCol = midCol.clone().multiplyScalar(0.68);
    const tipCol = new THREE.Color(player.hairHighlight);
    const style = player.hairStyle;

    function surfPt(theta, phi, outDist, dy, dz) {
      const p = evalHead.evalPoint(theta, phi);
      const n = evalHead.evalNormal(theta, phi);
      p.addScaledVector(n, outDist * s);
      if (dy) p.y += dy * s;
      if (dz) p.z += dz * s;
      return p;
    }

    function addLock(pts, w, th, seed, segs, rS, tS) {
      const j = 0.90 + seededNoise(seed * 13.7 + player.index * 5) * 0.20;
      geoms.push(buildHairLock(
        pts, w * s, th * s,
        rootCol.clone().multiplyScalar(j),
        midCol.clone().multiplyScalar(j),
        tipCol.clone().multiplyScalar(j),
        headCenter, segs || 8, rS, tS
      ));
    }

    // 1. Base Scalp Hair Cap (thickness tuned per haircut)
    const capThick = (style === 'marceloAfro') ? 1.55
      : (style === 'modricFlow' || style === 'ramosQuiff' || style === 'ronaldoCrest') ? 1.15
      : (style === 'baleTopknot' || style === 'kroosSidePart' || style === 'carvajalPart') ? 1.05
      : 0.72;
    geoms.push(buildScalpHairCap(evalHead, player, capThick));

    // 2. Signature Individual Hairstyles!
    if (style === 'marceloAfro') {
      // MARCELO: Iconic voluminous multi-layered curly Afro halo!
      const rings = [
        { phi: 0.08 * PI, count: 8,  lift: 0.044, rad: 0.024 },
        { phi: 0.19 * PI, count: 16, lift: 0.048, rad: 0.025 },
        { phi: 0.31 * PI, count: 22, lift: 0.050, rad: 0.025 },
        { phi: 0.44 * PI, count: 22, lift: 0.045, rad: 0.024 },
        { phi: 0.56 * PI, count: 16, lift: 0.036, rad: 0.022 },
        { phi: 0.68 * PI, count: 10, lift: 0.024, rad: 0.018 }
      ];
      let kIdx = 0;
      for (let r = 0; r < rings.length; r++) {
        const rg = rings[r];
        for (let i = 0; i < rg.count; i++) {
          const th = ((i / rg.count) * 2 - 1) * PI + (r % 2) * (PI / rg.count);
          const absT = Math.abs(th);
          // Clear face cleanly below forehead hairline & around ears
          if (rg.phi > 0.27 * PI && absT < 0.78) continue;
          if (rg.phi > 0.44 * PI && absT < 1.25) continue;

          const n1 = seededNoise(kIdx * 5.3 + 1);
          const n2 = seededNoise(kIdx * 9.1 + 2);
          const p0 = surfPt(th, rg.phi, 0.008);
          const p1 = surfPt(th + (n1 - 0.5) * 0.24, rg.phi + 0.05 * PI, rg.lift * (0.85 + 0.35 * n2));
          const p2 = surfPt(th + (n2 - 0.5) * 0.32, rg.phi + 0.11 * PI, rg.lift * (0.72 + 0.30 * n1), -0.006);
          addLock([p0, p1, p2], rg.rad * 0.92, rg.rad * 0.65, kIdx, 6, 0.85, 0.55);

          // Curly ringlet coil puff at crown/outer halo
          const cCol = midCol.clone().multiplyScalar(0.84 + 0.26 * n1);
          const puff = makeSphere(rg.rad * (0.78 + 0.30 * n2) * s, 9, 7, cCol, [p1.x, p1.y, p1.z]);
          geoms.push(puff);
          kIdx++;
        }
      }
    } else if (style === 'modricFlow') {
      // LUKA MODRIC: Iconic medium-length straight-wavy sandy-blonde flowing hair to mid-neck!

      for(const side of [-1,1])for(let k=0;k<39;++k){
        const f=k/38,w=.07*Math.sin(8.3*k+side);
        const a=lerp(1.14,PI,f),b=lerp(1.74,PI,f);
        const pts=[
          surfPt(side*(f*1.15+.016),(.284-.21*f)*PI,.005),
          surfPt(side*(.39+f*1.75),(.213-.125*f)*PI,.017+w*.033),
          surfPt(side*(a-.14),(.329-.12*f)*PI,.013),
          surfPt(side*(a+.14+w),.483*PI,.016+w*.055),
          surfPt(side*(b-w),.619*PI,.018+w*.05,-.01),
          surfPt(side*(b+w),.686*PI,.029+w*.071,-.018-.024*f)
        ];
        addLock(pts,.011,.0067,k+46,14,.53,.31);
      }
      // Subtle thin dark hairband tucking Modric's hair cleanly back from forehead
      const hbPts = [];
      for (let k = 0; k <= 16; k++) {
        const th = lerp(-1.55, 1.55, k / 16);
        const ph = lerp(0.215 * PI, 0.52 * PI, smoothstep(.49, 1.55, Math.abs(th)));
        hbPts.push(surfPt(th, ph, 0.023));
      }
      geoms.push(buildSweptProfile(hbPts, FLAT_STRAP_PROFILE, 16, {
        widthFn: function () { return 0.0038 * s; },
        thickFn: function () { return 0.0020 * s; },
        refNormalFn: function (p) { return p.clone().sub(headCenter).normalize(); },
        color: 0x1a1c22
      }));
    } else if (style === 'baleTopknot') {
      // GARETH BALE: Slicked-back top layers converging tightly into iconic sculpted man-bun/topknot!
      const knotP = surfPt(PI, 0.29 * PI, 0.026);
      const count = 24;
      for (let i = 0; i < count; i++) {
        const u = (i / (count - 1)) * 2 - 1;
        const th0 = u * 1.38;
        const p0 = surfPt(th0, 0.327 * PI, 0.003);
        const p1 = surfPt(th0 * 0.72, 0.14 * PI, 0.013);
        const p2 = surfPt(th0 >= 0 ? lerp(th0, PI, 0.65) : lerp(th0, -PI, 0.65), 0.17 * PI, 0.020);
        addLock([p0, p1, p2, knotP.clone()], 0.0102, 0.0055, i + 100, 12, 0.22, 0.45);
      }
      // Elastic hair tie + sculpted twisted topknot bun at upper-back crown!
      geoms.push(makeCylinder(0.015 * s, 0.015 * s, 0.009 * s, 14, 0x18191e, [knotP.x, knotP.y, knotP.z - 0.005 * s], [0.65, 0, 0]));
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * TAU;
        const bunPts = [
          new THREE.Vector3(knotP.x + Math.cos(a) * 0.008 * s, knotP.y + Math.sin(a) * 0.008 * s, knotP.z - 0.005 * s),
          new THREE.Vector3(knotP.x + Math.cos(a + 0.6) * 0.024 * s, knotP.y + Math.sin(a + 0.6) * 0.022 * s + 0.008 * s, knotP.z - 0.024 * s),
          new THREE.Vector3(knotP.x + Math.cos(a + 1.4) * 0.020 * s, knotP.y + Math.sin(a + 1.4) * 0.018 * s - 0.004 * s, knotP.z - 0.038 * s),
          new THREE.Vector3(knotP.x + Math.cos(a + 2.2) * 0.007 * s, knotP.y + Math.sin(a + 2.2) * 0.007 * s - 0.006 * s, knotP.z - 0.014 * s)
        ];
        addLock(bunPts, 0.0145, 0.0095, 140 + k, 8, 0.65, 0.50);
      }
    } else if (style === 'ramosQuiff' || style === 'ronaldoCrest' || style === 'kroosSidePart' || style === 'carvajalPart') {
      // SCULPTED LAYERED QUIFF / SIDE-PARTED CREST (Ramos, Ronaldo, Kroos, Carvajal)
      const isRamos = style === 'ramosQuiff';
      const isCR7 = style === 'ronaldoCrest';
      const isKroos = style === 'kroosSidePart';
      const liftH = isRamos ? 0.016 : (isCR7 ? 0.014 : (isKroos ? 0.010 : 0.011));
      const lockCount = isRamos || isCR7 ? 36 : 28;
      const partTheta = isCR7 ? 0.62 : (isRamos ? 0.66 : (isKroos ? -0.58 : -0.55));
      const sweepDir = partTheta > 0 ? -1 : 1;

      for (let i = 0; i < lockCount; i++) {
        const row = i % 3; // 3 overlapping crown-to-front tiers
        const frac = Math.floor(i / 3) / Math.max(1, Math.floor(lockCount / 3) - 1);
        const startPhi = lerp(0.07, 0.216, frac) * PI;
        const th0 = partTheta + sweepDir * (0.04 + row * 0.24);
        const th1 = th0 + sweepDir * lerp(0.32, 0.55, 1 - frac * 0.4);
        const th2 = th1 + sweepDir * 0.28;
        const jitter = (seededNoise(i * 7.1 + player.index) - 0.5) * 0.005;


        const u=i/(lockCount-1), th=lerp(-1.10,1.10,u);
        const turn=sweepDir*(isRamos ? .48 : isCR7 ? .30 : .60);
        const vol=liftH*(1-.33*th*th)+jitter;
        const pts=[
          surfPt(th, (.311+.041*th*th-.011*gauss(Math.abs(th)-.56,.18))*PI, .0037),
          surfPt(th+turn*.33,(.24+.045*th*th)*PI, .007+vol),
          surfPt(th+turn, (.132+.041*th*th)*PI, .005+vol),
          surfPt(th+turn*2, (.067+.036*th*th)*PI, .008)
        ];
        addLock(pts,.0062,.0037,200+i,10,.53,.13);
      }

      // Tapered back & nape hair layers
      for (let i = 0; i < 14; i++) {
        const th = lerp(-2.85, 2.85, i / 13);
        if (Math.abs(th) < 1.25) continue;
        const pts = [
          surfPt(th, 0.24 * PI, 0.013),
          surfPt(th, 0.48 * PI, 0.011),
          surfPt(th, 0.61 * PI, 0.001)
        ];
        addLock(pts, 0.017, 0.007, 320 + i, 6, 0.75, 0.18);
      }
    } else {
      // SHORT CRISP ATHLETIC CROP / FADE (Varane, Casemiro, Benzema, Navas)
      const isNavas = style === 'navasCrop';
      const topLift = isNavas ? 0.012 : 0.0084;
      const count = 158;
      for (let i = 0; i < count; i++) {
        const u = seededNoise(i * 3.7 + player.index * 11);
        const v = seededNoise(i * 8.3 + player.index * 7);
        const phi0 = lerp(0.055, 0.213, Math.sqrt(u)) * PI;
        const th0 = (v * 2 - 1) * PI;
        const pts = [
          surfPt(th0, phi0, 0.005),
          surfPt(th0 + (isNavas ? -0.14 : 0.05), phi0 + 0.05 * PI, topLift),
          surfPt(th0 + (isNavas ? -0.26 : 0.09), phi0 + 0.11 * PI, topLift * 0.65)
        ];
        addLock(pts, 0.008, 0.0031, 360 + i, 6, 0.68, 0.12);
      }
    }

    return geoms;
  }

  // ---------------------------------------------------------------------------
  // 6. Full Adult Pro Footballer Body Builders (Jersey, Collar, Shorts, Limbs, Boots)
  // ---------------------------------------------------------------------------
  function buildNeckAndHeadGroup(player, H, mats) {
    const headHeight = H * 0.126; // ~0.240m for 1.85m adult athlete (7.7 heads tall!)
    const evalHead = createAdultHeadEvaluator(player, headHeight);

    const headWrap = new THREE.Group();
    headWrap.name = 'head_assembly';

    // Muscular sculpted adult neck with sternocleidomastoid & trapezius taper
    const neckR = headHeight * 0.219 * Math.sqrt(player.build.shoulder);
    const neckH = headHeight * 0.42;
    const neckRings = [
      { y: -neckH * 0.72, z: -0.004, rx: neckR * 1.38, rz: neckR * 1.24 },
      { y: -neckH * 0.30, z: -0.004, rx: neckR * 1.08, rz: neckR * 1.05 },
      { y:  neckH * 0.10, z: -0.002, rx: neckR * 0.98, rz: neckR * 1.00 },
      { y:  neckH * 0.55, z:  0.000, rx: neckR * 0.97, rz: neckR * 1.00 },
      { y:  neckH * 0.72, z:  0.000, rx: neckR * 1.06, rz: neckR * 1.06 }
    ];
    const neckGeo = buildLoftGeometry(neckRings, 28, { useColor: true, color: player.skin });
    // Subtle chin cast shadow at top of neck
    const nCol = neckGeo.attributes.color;
    const nPos = neckGeo.attributes.position;
    const skinBase = new THREE.Color(player.skin);
    const skinSh = new THREE.Color(player.skinShadow);
    for (let i = 0; i < nPos.count; i++) {
      const f = smoothstep(neckH * 0.15, neckH * 0.85, nPos.getY(i));
      const c = skinBase.clone().lerp(skinSh, f * 0.48);
      nCol.setXYZ(i, c.r, c.g, c.b);
    }
    const neckMesh = new THREE.Mesh(neckGeo, mats.skinSolid);
    neckMesh.name = 'neck';
    headWrap.add(neckMesh);

    const skullGroup = new THREE.Group();
    skullGroup.name = 'skull';
    skullGroup.position.set(0, neckH * 0.35, 0.014);
    skullGroup.rotation.set(player.stance.headPitch, player.stance.headYaw, 0);
    headWrap.add(skullGroup);

    // High-res sculpted head with UV-mapped Face CanvasTexture
    const headMesh = new THREE.Mesh(buildHighResHeadMesh(evalHead), mats.faceTex);
    headMesh.name = 'head_face';
    skullGroup.add(headMesh);

    // Sculpted 3D ears + 3D eyelids (skinSolid vertex-colored material)
    const eyeBundle = buildEyesEyelidsAndBrows(evalHead, player);
    const earAndLidGeo = mergeGeometries(buildSculptedEars(evalHead, player).concat(eyeBundle.lidGeoms), true);
    if (earAndLidGeo) {
      const m = new THREE.Mesh(earAndLidGeo, mats.skinSolid);
      m.name = 'ears_eyelids';
      skullGroup.add(m);
    }

    // High-res UV-mapped eyeballs
    const eyesGeo = mergeGeometries(eyeBundle.eyeGeoms, false);
    if (eyesGeo) {
      const m = new THREE.Mesh(eyesGeo, mats.eyeTex);
      m.name = 'eyes';
      skullGroup.add(m);
    }

    // Individual hairstyle + sculpted 3D beard + 3D eyebrows
    const hairBeardGeoms = buildPlayerHairAndBeard(evalHead, player).concat(eyeBundle.browGeoms);
    const hairGeo = mergeGeometries(hairBeardGeoms, true);
    if (hairGeo) {
      const m = new THREE.Mesh(hairGeo, mats.hair);
      m.name = 'hair_and_beard';
      skullGroup.add(m);
    }

    return headWrap;
  }

  function buildJerseyAndCollar(player, H, mats) {
    const b = player.build;
    const torsoH = H * 0.305; // waist hem to shoulder top (~0.564m)
    const shRx = H * 0.109 * b.shoulder;
    const chRx = H * 0.104 * b.chest;
    const waRx = H * 0.090 * b.waist;
    const chRz = H * 0.065 * b.chest;
    const waRz = H * 0.067 * b.waist;

    const jerseyGroup = new THREE.Group();
    jerseyGroup.name = 'jersey_torso';

    // 32 vertical rings x 64 radial segments -> crisp muscular athletic drape & realistic fabric folds!
    const ringCount = 32;
    const rings = [];
    for (let i = 0; i < ringCount; i++) {
      const t = i / (ringCount - 1); // 0 bottom hem -> 1 collar base
      const y = lerp(-torsoH * 0.22, torsoH * 0.86, t);
      let rx, rz, zOff = 0, sq = 0.22;

      if (t < 0.04) {
        // Thick tucked inner bottom hem lip so jersey is 100% solid from below!
        const f = t / 0.04;
        rx = lerp(waRx * 0.96, waRx * 1.07, f);
        rz = lerp(waRz * 0.96, waRz * 1.08, f);
      } else if (t < 0.38) {
        const f = (t - 0.04) / 0.34;
        rx = lerp(waRx * 1.07, lerp(waRx, chRx, 0.35), smoothstep(0, 1, f));
        rz = lerp(waRz * 1.08, waRz * 1.04, f);
        zOff = 0.002 * Math.sin(f * PI);
      } else if (t < 0.78) {
        // Broad athletic pectoral chest & lats V-taper
        const f = (t - 0.38) / 0.40;
        rx = lerp(lerp(waRx, chRx, 0.35), shRx * 0.97, smoothstep(0, 1, f));
        rz = lerp(waRz * 1.04, chRz * 1.06, Math.sin(f * PI * 0.65));
        zOff = 0.007 * Math.sin(f * PI);
        sq = 0.24;
      } else {
        // Muscular trapezius slope up into collar opening
        const f = (t - 0.78) / 0.22;
        rx = lerp(shRx * 0.97, H * 0.042, Math.pow(f, 2.50));
        rz = lerp(chRz * 1.06, H * 0.040, Math.pow(f, 2.50));
        zOff = lerp(0.002, -0.004, f);
        sq = lerp(0.24, 0.08, f);
      }

      // Subtle natural horizontal & oblique fabric creases near waist and chest
      const foldWave = (t > 0.08 && t < 0.86) ? (0.0024 * Math.sin(t * 22.0 + player.index)) : 0;
      rings.push({
        y: y,
        z: zOff,
        rx: rx + foldWave+ .0155 * (1-smoothstep(0,.34,t)),
        rz: rz + foldWave * 0.8+.012*(1-smoothstep(0,.28,t)),
        sq: sq,
        v: clamp(t, 0, 1),
        deform: function (px, py, pz, ang) {
          // Subtle anatomical pectoral & spine channel contour on athletic jersey
          const frontPec = smoothstep(0.42, 0.72, t) * (1.0 - smoothstep(0.72, 0.88, t));
          const pecLift = frontPec * Math.max(0, Math.cos(ang)) * (1.0 - 0.45 * gauss(Math.sin(ang), 0.18));
          const backSpine = smoothstep(0.18, 0.76, t) * Math.max(0, -Math.cos(ang)) * gauss(Math.sin(ang), 0.16);
          const q=(.0036*Math.sin(42*t+Math.sin(ang*4))+.0031*Math.sin(29*t+ang*5))*(1-smoothstep(.06,.46,t));
          return [px+q*Math.sin(ang),py+.003*Math.sin(ang*3)*(1-t), pz+q*Math.cos(ang) + pecLift * 0.007 * b.chest + backSpine * 0.005];
        }
      });
    }

    const torsoGeo = buildLoftGeometry(rings, 64, { capBottom: true, capTop: true });
    const torsoMesh = new THREE.Mesh(torsoGeo, mats.jerseyTex);
    torsoMesh.name = 'jersey_body';
    jerseyGroup.add(torsoMesh);

    // 2016-17 Signature Fold-Down White Polo Collar with Deep-Navy Trim & Buttons!
    // (For GK Navas: sleek dark-navy & sky-blue ribbed athletic crew/V collar)
    const collarY = torsoH * 0.855;
    const collarR = H * 0.042;
    const collarGeoms = [];
    const whiteCol = new THREE.Color(0xf4f6fa);
    const navyCol = new THREE.Color(player.isGK ? 0x123a6b : 0x1e285a);

    if (!player.isGK) {
      // Inner stand-up collar base (closes gap snugly around neck)
      collarGeoms.push(buildLoftGeometry([
        { y: collarY - 0.006, z: -0.004, rx: collarR * 0.96, rz: collarR * 0.96, color: navyCol },
        { y: collarY + 0.016, z: -0.004, rx: collarR * 0.94, rz: collarR * 0.94, color: whiteCol },
        { y: collarY + 0.032, z: -0.004, rx: collarR * 1.00, rz: collarR * 0.98, color: whiteCol }
      ], 32, { useColor: true, capTop: false, capBottom: false }));

      // 3D Sculpted Folded-Over Polo Collar Flaps (solid double-walled 3D thickness + crisp deep-navy edge!)
      for (let side = -1; side <= 1; side += 2) {
        const segU = 18;
        const segV = 8;
        const flapThick = 0.0042;
        const cPos = [];
        const cCol = [];
        const cIdx = [];
        const tmpC = new THREE.Color();

        // Layer 0 = outer surface (0..surfCount-1), Layer 1 = inner underside (surfCount..2*surfCount-1)
        const st = segU + 1;
        const surfCount = (segV + 1) * st;
        for (let layer = 0; layer < 2; layer++) {
          const rShift = layer === 0 ? 0.0 : -flapThick;
          for (let iv = 0; iv <= segV; iv++) {
            const vf = iv / segV; // 0 fold crest -> 1 outer lapel tip
            for (let iu = 0; iu <= segU; iu++) {
              const uf = iu / segU; // 0 back center -> 1 front lapel point
              const ang = side * lerp(PI, 0.24, uf);
              const sinA = Math.sin(ang);
              const cosA = Math.cos(ang);
              const drop = lerp(0.030, 0.046, Math.pow(uf, 1.4)) * vf;
              const flare = lerp(0.004, 0.022 + 0.008 * uf, Math.pow(vf, 0.85));
              const rCur = collarR * 1.02 + flare + rShift;
              const px = sinA * rCur;
              const py = collarY + 0.032 - drop + 0.006 * Math.sin(vf * PI) - (layer === 1 ? 0.0015 : 0);
              const pz = -0.004 + cosA * rCur;
              cPos.push(px, py, pz);

              // Deep-navy trim along outer edge & underside edge of white polo collar!
              tmpC.copy((vf > 0.82 || (layer === 1 && vf > 0.65)) ? navyCol : whiteCol);
              cCol.push(tmpC.r, tmpC.g, tmpC.b);
            }
          }
        }
        // Outer & inner faces (verified outward CCW)
        for (let iv = 0; iv < segV; iv++) {
          for (let iu = 0; iu < segU; iu++) {
            const a = iv * st + iu, b = a + 1, c = (iv + 1) * st + iu, d = c + 1;
            const a2 = surfCount + a, b2 = surfCount + b, c2 = surfCount + c, d2 = surfCount + d;
            if (side > 0) {
              cIdx.push(a, b, d, a, d, c);
              cIdx.push(a2, d2, b2, a2, c2, d2);
            } else {
              cIdx.push(a, d, b, a, c, d);
              cIdx.push(a2, b2, d2, a2, d2, c2);
            }
          }
        }
        // Close bottom rim (iv = segV) & front lapel edge (iu = segU) so collar is 100% watertight solid!
        for (let iu = 0; iu < segU; iu++) {
          const a = segV * st + iu, b = a + 1;
          const a2 = surfCount + a, b2 = surfCount + b;
          if (side > 0) cIdx.push(a, a2, b2, a, b2, b);
          else cIdx.push(a, b2, a2, a, b, b2);
        }
        for (let iv = 0; iv < segV; iv++) {
          const a = iv * st + segU, c = (iv + 1) * st + segU;
          const a2 = surfCount + a, c2 = surfCount + c;
          if (side > 0) cIdx.push(a, c, c2, a, c2, a2);
          else cIdx.push(a, c2, c, a, a2, c2);
        }

        const flap = new THREE.BufferGeometry();
        flap.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3));
        flap.setAttribute('color', new THREE.Float32BufferAttribute(cCol, 3));
        flap.setIndex(cIdx);
        flap.computeVertexNormals();
        collarGeoms.push(sanitizeGeometry(flap));
      }

      // 3D Front Polo Placket Strip + 2 Crisp Small Deep-Navy Buttons anchored flush to actual chest rings!
      const rHi = rings[27]; // upper chest just below collar
      const rLo = rings[22]; // mid-upper chest placket base
      const zHi = (rHi.z || 0) + rHi.rz;
      const zLo = (rLo.z || 0) + rLo.rz;
      const midPlacketY = 0.5 * (rHi.y + rLo.y);
      const midPlacketZ = 0.5 * (zHi + zLo) + 0.003;
      const placketLen = Math.hypot(rHi.y - rLo.y, zHi - zLo);
      const placketTilt = -Math.atan2(zLo - zHi, rHi.y - rLo.y);
      collarGeoms.push(makeBox(0.024, placketLen, 0.007, 0xf1f3f8, [0, midPlacketY, midPlacketZ], [placketTilt, 0, 0]));
      for (let bIdx = 0; bIdx < 2; bIdx++) {
        const bf = bIdx === 0 ? 0.28 : 0.68;
        const by = lerp(rHi.y, rLo.y, bf);
        const bz = lerp(zHi, zLo, bf) + 0.0075;
        collarGeoms.push(makeCylinder(0.0044, 0.0044, 0.004, 10, navyCol, [0, by, bz], [PI * 0.5 + placketTilt, 0, 0]));
      }
    } else {
      // Goalkeeper sculpted ribbed collar (dark navy outer + sky-blue inner trim)
      collarGeoms.push(buildLoftGeometry([
        { y: collarY - 0.006, z: -0.004, rx: collarR * 1.06, rz: collarR * 1.06, color: navyCol },
        { y: collarY + 0.012, z: -0.004, rx: collarR * 1.02, rz: collarR * 1.02, color: navyCol },
        { y: collarY + 0.024, z: -0.004, rx: collarR * 0.96, rz: collarR * 0.96, color: 0x1d93db }
      ], 32, { useColor: true, capTop: false, capBottom: false }));
    }

    const collarMerged = mergeGeometries(collarGeoms, true);
    if (collarMerged) {
      const m = new THREE.Mesh(collarMerged, mats.clothSolid);
      m.name = 'jersey_collar';
      jerseyGroup.add(m);
    }

    return { group: jerseyGroup, torsoH: torsoH, shRx: shRx, collarY: collarY };
  }

  function buildArmAssembly(side, player, H, mats) {
    // side = +1 left (+X), -1 right (-X)
    const b = player.build;
    const upperLen = H * 0.168;
    const foreLen = H * 0.152;
    const armR = H * 0.029 * b.arm;
    const isLong = player.longSleeve;
    const kitCol = new THREE.Color(player.isGK ? 0x1d93db : 0xf4f6fa);
    const navyCol = new THREE.Color(player.isGK ? 0x123a6b : 0x1e285a);
    const skinCol = new THREE.Color(player.skin);
    const skinSh = new THREE.Color(player.skinShadow);

    const shGroup = new THREE.Group();
    shGroup.name = (side > 0 ? 'left' : 'right') + '_arm';

    // 1. Upper Arm Sleeve (with seamless deltoid shoulder cap & turned-in cuff lip!)

    const elbGroup = new THREE.Group();
    elbGroup.position.set(0,-upperLen,0);
    elbGroup.rotation.set(side>0 ? player.stance.lElb : player.stance.rElb,0,-side*.075);
    shGroup.add(elbGroup);
    const L=H/1.85, C=armR/.05365;
    // Cross-sections in the bent sleeve frame. The elbow is a single smooth arc.
    const armSections=[
      [-foreLen-.016,.021,.032],[-foreLen-.008,.022,.032],[-foreLen+.013,.024,.033],
      [-foreLen+.038,.023,.032],[-foreLen+.08,.026,.036],[-foreLen+.115,.030,.039],
      [-foreLen+.159,.035,.041],[-.085,.039,.045],[-.056,.040,.046],
      [-.028,.040,.045],[-.005,.039,.044],[.018,.040,.045],[.047,.043,.049],
      [.079,.046,.054],[.112,.051,.060],[.139,.053,.063],[.174,.054,.062]];
    function armRing(row,i){
      const [h,w,d]=row, long=isLong?1.14:1;
      const p=h+upperLen;
      const cuff=isLong && h<-foreLen+.034;
      return {y:h-upperLen,rx:w*long*C,rz:d*long*C,
        color:isLong?(cuff?(player.id==='bale'?kitCol:navyCol):kitCol):skinCol,
        deform(x,y,z,a){
          const bend=1-smoothstep(-.039,.035,h);
          const l=new THREE.Vector3(x,h,z).applyEuler(elbGroup.rotation);
          let dr=isLong?.0019*Math.sin(106*h+2*a+Math.cos(a*5))*gauss(h,.128):.0010*Math.cos(a*3+6*h);
          const inner=Math.max(0,Math.cos(a));
          return [lerp(x,l.x,bend)+Math.sin(a)*dr,
                  lerp(h,l.y,bend)-upperLen,
                  lerp(z,l.z,bend)+dr*Math.cos(a)-.0035*inner*gauss(h,.02)]
        }}
    }
    const armMat=isLong?mats.clothSolid:mats.skinSolid;
    const fore=armSections.map(armRing);
    if(!isLong){
      const foreMesh=new THREE.Mesh(buildLoftGeometry(fore,32,{useColor:true,capBottom:false}),armMat);
      foreMesh.name='forearm';shGroup.add(foreMesh)
    }
    const sleeveRows=[
      [-.211,.054,.065,.000],[-.209,.058,.070,0],[-.195,.058,.071,0],[-.192,.057,.071,0],
      [-.169,.058,.072,0],[-.140,.059,.074,0],[-.115,.060,.076,.000],
      [-.090,.063,.079,.000],[-.061,.067,.081,-.002],[-.032,.068,.081,-.003],
      [-.010,.067,.080,-.005],[.010,.065,.077,-.008],[.027,.061,.074,-.012],
      [.042,.055,.066,-.015],[.056,.046,.058,-.019],[.067,.036,.047,-.024],
      [.075,.025,.035,-.031],[.080,.014,.019,-.037],[.081,.003,.007,-.041]
    ];
    const seam=sleeveRows.map(([h,w,d,s],i)=>({
      y:h*L,rx:w*C,rz:d*C,x:side*s*L,color:!isLong&&i<3?navyCol:kitCol,
      deform(x,y,z,a){
        const wrinkle=.0026*Math.sin(76*h+3*a)*gauss(h+.133,.064);
        return [x+wrinkle*Math.sin(a),y-side*.014*Math.sin(a)*smoothstep(-.129,.03,h),z+wrinkle*Math.cos(a)]
      }
    }));
    const clothRings=isLong?fore.filter(q=>q.y<-.184*L).concat(seam.slice(4)):seam;
    const sleeve=new THREE.Mesh(buildLoftGeometry(clothRings,32,{useColor:true,capBottom:!isLong}),mats.clothSolid);
    sleeve.name='upper_sleeve';shGroup.add(sleeve);
    if(player.captain&&side>0){
      const stripe=[0,.005,.016,.018,.030,.032,.043,.044,.054,.056].map((h,i)=>({
        y:-.181*L+h,rx:C*(.062+h*.061),rz:C*(.077+.070*h),
        color:([1,2,6,7].includes(i)?0xc8262e:0xe8ba38)
      }));
      shGroup.add(new THREE.Mesh(buildLoftGeometry(stripe,32,{useColor:true}),mats.clothSolid))
    }

    // White athletic wrist tape for Bale (authentic detail!)
    if (player.id === 'bale') {
      const tape = new THREE.Mesh(makeCylinder(armR * 0.758, armR * 0.75, 0.030, 18, 0xf6f7fa, [0, -foreLen + 0.008, 0]), mats.clothSolid);
      tape.name = 'wrist_tape';
      elbGroup.add(tape);
    }

    // 3. Detailed 5-Finger Sculpted Hand OR Pro Padded Goalkeeper Glove!
    const wy = -foreLen;
    const hS = H / 1.85;
    if (player.isGK) {
      // PRO GOALKEEPER GLOVE (wide wrist strap + padded white latex palm + blue/navy embossed backhand + 5 padded fingers!)
      const gloveGeoms = [];
      const latexW = 0xf4f7fb;
      const gkBlue = 0x1e95df;
      const gkNavy = 0x13335e;

      // Wide wrap-around velcro wrist cuff
      gloveGeoms.push(makeCylinder(0.036 * hS, 0.035 * hS, 0.062 * hS, 18, latexW, [0, wy + 0.010 * hS, 0]));
      gloveGeoms.push(makeCylinder(0.038 * hS, 0.038 * hS, 0.022 * hS, 18, gkNavy, [0, wy + 0.010 * hS, 0]));

      // Thick padded glove palm (white latex inside -side*X, blue/navy embossed backhand outside +side*X)
      const gPalm = buildLoftGeometry([
        { y: wy - 0.100 * hS, z: 0.004 * hS, rx: 0.024 * hS, rz: 0.048 * hS, sq: 0.34 },
        { y: wy - 0.052 * hS, z: 0.002 * hS, rx: 0.028 * hS, rz: 0.050 * hS, sq: 0.32 },
        { y: wy - 0.012 * hS, z: 0.000,      rx: 0.029 * hS, rz: 0.040 * hS, sq: 0.24 }
      ], 20, {
        useColor: true,
        colorFn: function (x, y, z, ang, vf, out) {
          return (x * -side > 0.002) ? out.setHex(latexW) : out.setHex(vf > 0.45 ? gkBlue : gkNavy);
        }
      });
      gloveGeoms.push(gPalm);

      // Thick padded GK thumb + 4 padded grip fingers
      const thumbPts = [
        [-side * 0.010 * hS, wy - 0.034 * hS, 0.036 * hS],
        [-side * 0.024 * hS, wy - 0.072 * hS, 0.058 * hS],
        [-side * 0.034 * hS, wy - 0.106 * hS, 0.056 * hS]
      ];
      gloveGeoms.push(buildSweptProfile(thumbPts, TUBE8_PROFILE, 7, {
        widthFn: function (t) { return lerp(0.0155, 0.0130, t) * hS; },
        thickFn: function (t) { return lerp(0.0145, 0.0125, t) * hS; },
        colorFn: function (t, vf, x, y, z, out) { return out.setHex(vf < 0.5 ? latexW : gkBlue); }
      }));

      const gkFingers = [
        { z:  0.033, len: 0.092, r: 0.0120 },
        { z:  0.011, len: 0.100, r: 0.0124 },
        { z: -0.011, len: 0.094, r: 0.0120 },
        { z: -0.032, len: 0.078, r: 0.0108 }
      ];
      for (let f = 0; f < gkFingers.length; f++) {
        const gf = gkFingers[f];
        const pts = [
          [0,                  wy - 0.094 * hS,                   gf.z * hS],
          [-side * 0.012 * hS, wy - (0.094 + gf.len * 0.54) * hS, (gf.z + 0.002) * hS],
          [-side * 0.032 * hS, wy - (0.094 + gf.len) * hS,        (gf.z + 0.004) * hS]
        ];
        gloveGeoms.push(buildSweptProfile(pts, TUBE8_PROFILE, 7, {
          widthFn: function (t) { return lerp(gf.r, gf.r * 0.86, t) * hS; },
          thickFn: function (t) { return lerp(gf.r, gf.r * 0.86, t) * hS; },
          colorFn: function (t, vf, x, y, z, out) { return out.setHex(vf < 0.5 ? latexW : (t > 0.6 ? gkNavy : gkBlue)); }
        }));
      }

      const gMesh = new THREE.Mesh(mergeGeometries(gloveGeoms, true), mats.leather);
      gMesh.name = 'gk_glove';
      elbGroup.add(gMesh);
    } else {
      // REALISTIC SCULPTED ADULT HAND (wrist + anatomical palm + thenar pad + thumb + 4 graduated fingers!)
      const handGeoms = [];
      handGeoms.push(makeCylinder(0.022 * hS, 0.021 * hS, 0.026 * hS, 22, skinCol, [0, wy + 0.002, 0]));
      handGeoms.push(buildLoftGeometry([
        { y: wy - 0.090 * hS, z: 0.004 * hS, rx: 0.015 * hS, rz: 0.039 * hS, sq: 0.30 },
        { y: wy - 0.048 * hS, z: 0.002 * hS, rx: 0.019 * hS, rz: 0.041 * hS, sq: 0.28 },
        { y: wy - 0.010 * hS, z: 0.000,      rx: 0.022 * hS, rz: 0.031 * hS, sq: 0.20 }
      ], 18, {
        useColor: true,
        colorFn: function (x, y, z, ang, vf, out) {
          return out.copy(skinCol).lerp(skinSh, (x * -side > 0.006 * hS) ? 0.24 : 0.0);
        }
      }));
      // Thumb muscle pad (thenar eminence)
      handGeoms.push(makeSphere(0.016 * hS, 10, 8, skinCol, [-side * 0.008 * hS, wy - 0.042 * hS, 0.022 * hS], null, [0.85, 1.35, 0.90]));

      // Sculpted Thumb
      const thumbPts = [
        [-side * 0.010 * hS, wy - 0.032 * hS, 0.030 * hS],
        [-side * 0.020 * hS, wy - 0.064 * hS, 0.048 * hS],
        [-side * 0.028 * hS, wy - 0.094 * hS, 0.046 * hS]
      ];
      handGeoms.push(buildSweptProfile(thumbPts, TUBE8_PROFILE, 7, {
        widthFn: function (t) { return lerp(0.0105, 0.0078, t) * hS; },
        thickFn: function (t) { return lerp(0.0098, 0.0074, t) * hS; },
        color: skinCol.getHex()
      }));

      // 4 Graduated Anatomically Curled Fingers
      const curlMul = (player.id === 'ramos' || player.id === 'ronaldo' || player.id === 'casemiro') ? 1.45 : 1.0;
      const fingers = [
        { z:  0.027, len: 0.084, r: 0.0080 },
        { z:  0.009, len: 0.093, r: 0.0082 },
        { z: -0.009, len: 0.085, r: 0.0078 },
        { z: -0.026, len: 0.068, r: 0.0070 }
      ];
      for (let f = 0; f < fingers.length; f++) {
        const fs = fingers[f];
        const fPts = [
          [0,                            wy - 0.086 * hS,                   fs.z * hS],
          [-side * 0.009 * curlMul * hS, wy - (0.086 + fs.len * 0.52) * hS, (fs.z + 0.002) * hS],
          [-side * 0.026 * curlMul * hS, wy - (0.086 + fs.len * 0.94) * hS, (fs.z + 0.004) * hS]
        ];
        handGeoms.push(buildSweptProfile(fPts, TUBE8_PROFILE, 7, {
          widthFn: function (t) { return lerp(fs.r, fs.r * 0.72, t) * hS; },
          thickFn: function (t) { return lerp(fs.r, fs.r * 0.72, t) * hS; },
          color: skinCol.getHex()
        }));
      }

      const handMesh = new THREE.Mesh(mergeGeometries(handGeoms, true), mats.skinSolid);
      handMesh.name = 'hand';
      elbGroup.add(handMesh);
    }

    return shGroup;
  }

  function buildFootballBootWithStuds(player, H, mats) {
    const hS = H / 1.85;
    const bootCol = new THREE.Color(player.boot.main);
    const accCol = new THREE.Color(player.boot.accent);
    const soleCol = new THREE.Color(player.boot.sole);
    const laceCol = new THREE.Color(player.boot.laces);

    const geoms = [];
    const studH = 0.015 * hS; // Real 1.5cm molded football studs!
    const soleY = studH;      // Soleplate sits cleanly atop the studs (stud bottom = local y = 0!)

    // 1. Sleek Aerodynamic Sculpted Football Boot Upper + Rigid Soleplate
    const bootRings = [
      { y: soleY,              z: 0.056 * hS, rx: 0.044 * hS, rz: 0.130 * hS, sq: 0.34 },
      { y: soleY + 0.010 * hS, z: 0.058 * hS, rx: 0.047 * hS, rz: 0.135 * hS, sq: 0.34 },
      { y: soleY + 0.028 * hS, z: 0.052 * hS, rx: 0.045 * hS, rz: 0.128 * hS, sq: 0.30 },
      { y: soleY + 0.050 * hS, z: 0.036 * hS, rx: 0.041 * hS, rz: 0.106 * hS, sq: 0.24 },
      { y: soleY + 0.072 * hS, z: 0.012 * hS, rx: 0.038 * hS, rz: 0.074 * hS, sq: 0.18 },
      { y: soleY + 0.094 * hS, z: -0.002 * hS, rx: 0.037 * hS, rz: 0.052 * hS, sq: 0.14 }
    ];
    geoms.push(buildLoftGeometry(bootRings, 32, {
      useColor: true,
      colorFn: function (x, y, z, ang, vf, out) {
        if (y <= soleY + 0.011 * hS) return out.copy(soleCol);
        if (z < -0.025 * hS && y < soleY + 0.082 * hS) return out.copy(accCol); // molded heel counter
        if (y > soleY + 0.084 * hS) return out.copy(accCol);                    // padded collar rim
        return out.copy(bootCol);
      }
    }));

    // Sporty aerodynamic side trim accents on both flanks of boot
    for (let fs = -1; fs <= 1; fs += 2) {
      for (let k = 0; k < 3; k++) {
        geoms.push(makeBox(
          0.005 * hS, 0.036 * hS, 0.009 * hS, accCol,
          [fs * 0.044 * hS, soleY + 0.040 * hS, (0.012 + k * 0.022) * hS],
          [-0.36, fs * 0.12, 0]
        ));
      }
    }

    // Tongue & 5 crisp sculpted shoelace bars across instep
    geoms.push(makeBox(0.044 * hS, 0.048 * hS, 0.014 * hS, bootCol, [0, soleY + 0.082 * hS, 0.050 * hS], [-0.46, 0, 0]));
    for (let k = 0; k < 5; k++) {
      const f = k / 4;
      const ly = soleY + lerp(0.048, 0.080, f) * hS;
      const lz = lerp(0.118, 0.058, f) * hS;
      geoms.push(makeBox((0.044 - f * 0.005) * hS, 0.006 * hS, 0.008 * hS, laceCol, [0, ly, lz], [0.24, 0, 0]));
    }

    // 2. 12 Sculpted 3D Football Cleat Studs (4 heel + 8 forefoot, tips resting flush at local y = 0!)
    const studCoords = [
      // 4 Heel studs
      [-0.024, -0.048], [ 0.024, -0.048],
      [-0.026, -0.012], [ 0.026, -0.012],
      // 8 Forefoot & toe traction studs
      [-0.030,  0.048], [ 0.030,  0.048],
      [-0.032,  0.086], [ 0.032,  0.086],
      [-0.024,  0.122], [ 0.024,  0.122],
      [ 0.000,  0.068], [ 0.000,  0.148]
    ];
    for (let i = 0; i < studCoords.length; i++) {
      const sc = studCoords[i];
      // Tapered molded stud (wider base at soleplate, crisp tip at y = 0)
      geoms.push(makeCylinder(
        0.0072 * hS, 0.0044 * hS, studH + 0.003 * hS, 10, accCol,
        [sc[0] * hS, studH * 0.5 + 0.001 * hS, sc[1] * hS]
      ));
      // Dark metallic/carbon stud tip cap at exact bottom y = 0
      geoms.push(makeCylinder(
        0.0046 * hS, 0.0040 * hS, 0.0035 * hS, 10, soleCol,
        [sc[0] * hS, 0.00175 * hS, sc[1] * hS]
      ));
    }

    const mesh = new THREE.Mesh(mergeGeometries(geoms, true), mats.leather);
    mesh.name = 'football_boot';
    return mesh;
  }

  function buildLegAssembly(side, player, H, mats) {
    // side = +1 left (+X), -1 right (-X)
    const b = player.build;
    const thighLen = H * 0.232;
    const shinLen = H * 0.228;
    const ankleH = H * 0.056;
    const thighR = H * 0.044 * b.thigh;
    const calfR = H * 0.033 * b.calf;
    const skinCol = new THREE.Color(player.skin);
    const skinSh = new THREE.Color(player.skinShadow);

    const hipGroup = new THREE.Group();
    hipGroup.name = (side > 0 ? 'left' : 'right') + '_leg';

    // 1. Athletic Shorts Leg (tucked closed around upper thigh, UV-mapped with 3 stripes + number/crest!)

    const shortLen=thighLen*.649;
    const kneeGroup=new THREE.Group(),kneeFlex=side>0?player.stance.lKnee:player.stance.rKnee;
    kneeGroup.name='knee';kneeGroup.position.set(0,-thighLen,0);
    kneeGroup.rotation.set(kneeFlex,0,0);hipGroup.add(kneeGroup);
    const sockTopY=-shinLen*.137;
    const legRings=[];
    for(let j=0;j<=32;j++){
      let f=j/32, h=lerp(sockTopY-.024,thighLen-shortLen+.045,f);
      const t=smoothstep(.012,.177,h);
      const r=lerp(calfR*.908,thighR*.98,t)+.0047*gauss(h-.004,.027)+.0034*gauss(h-.102,.065);
      legRings.push({y:-thighLen+h,rx:r,rz:r*1.085,z:Math.min(0,h)*kneeFlex,
         deform(x,y,z,a){
           const d=.008*gauss(h-.004,.024)*gauss(a,.39)-.0027*gauss(h-.036,.013)*gauss(a,.41)
                  +.007*gauss(h-.077,.041)*gauss(a+side*.64,.44)+.003*gauss(h-.105,.04)*gauss(a-side*.68,.41);
           return [x+Math.sin(a)*d,y,z+Math.cos(a)*d]
         }});
    }
    const upperLeg=new THREE.Mesh(buildLoftGeometry(legRings,36,{useColor:true,
       colorFn(x,y,z,a,f,c){return c.copy(skinCol).lerp(skinSh,.33*smoothstep(.68,.95,f)+.10*gauss(y+thighLen-.031,.012))}
    }),mats.skinSolid);
    upperLeg.name='thigh_knee_skin';hipGroup.add(upperLeg);

    // High Knee-Length Football Sock (with athletic gastrocnemius calf curve + front shin-guard contour + cuff roll!)
    const sockRings = [];
    const sSteps = 44;
    for (let i = 0; i <= sSteps; i++) {
      const f = i / sSteps; // 0 ankle -> 1 sock cuff top
      const y = lerp(-shinLen - 0.015, sockTopY, f);
      // Pronounced athletic footballer calf muscle curve + slim Achilles ankle
      const calfBulge = gauss(f - 0.66, 0.22) * 0.175;
      const shinGuard = gauss(f - 0.48, 0.25) * 0.08;
      const cuffRoll = gauss(f - 0.96, 0.05) * 0.06;
      const rx = lerp(calfR * 0.58, calfR * 0.970, Math.pow(f, 0.55)) * (1.0 + calfBulge * 0.72 + cuffRoll);
      const rz = lerp(calfR * 0.68, calfR * 1.00, Math.pow(f, 0.55)) * (1.0 + calfBulge + shinGuard + cuffRoll);
      const zBack = -calfBulge * calfR * 0.38; // calf projects anatomically backward (-Z)
      let w=.00195*Math.sin(f*90)*gauss(f-.15,.14);sockRings.push({ y: y, z: zBack, rx: rx+w, rz: rz+w, v: f });
    }
    const sockMesh = new THREE.Mesh(buildLoftGeometry(sockRings, 32, { capBottom: true, capTop: true }), mats.sockTex);
    sockMesh.name = 'football_sock';
    kneeGroup.add(sockMesh);

    // 4. Ankle & Sculpted Football Boot with 12 3D Studs (separate footYaw child keeps sole strictly flat on y = 0!)
    const ankleGroup = new THREE.Group();
    ankleGroup.name = 'ankle';
    ankleGroup.position.set(0, -shinLen - ankleH, 0);
    const footYawGroup = new THREE.Group();
    footYawGroup.name = 'foot_yaw';
    footYawGroup.rotation.y = side > 0 ? player.stance.lFootYaw : player.stance.rFootYaw;
    footYawGroup.add(buildFootballBootWithStuds(player, H, mats));
    ankleGroup.add(footYawGroup);
    kneeGroup.add(ankleGroup);

    return { hipGroup: hipGroup, kneeGroup: kneeGroup, ankleGroup: ankleGroup, thighLen: thighLen, shinLen: shinLen, ankleH: ankleH };
  }

  // ---------------------------------------------------------------------------
  // 7. Player Material Bundle Builder (Per-Player Custom CanvasTextures)
  // ---------------------------------------------------------------------------
  function buildPlayerMaterials(player) {
    const faceTex = createFaceTexture(player);
    const eyeTex = createEyeTexture(player);
    const jerseyTex = createJerseyTexture(player);
    const shortsLeftTex = createShortsLegTexture(player, false);
    const shortsRightTex = createShortsLegTexture(player, true);
    const sockTex = createSockTexture(player);

    return {
      faceTex: new THREE.MeshStandardMaterial({
        color: faceTex ? 0xffffff : new THREE.Color(player.skin),
        map: faceTex || null,
        roughness: 0.71,
        metalness: 0.0
      }),
      skinSolid: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        vertexColors: true,
        roughness: 0.55,
        metalness: 0.0
      }),
      eyeTex: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: eyeTex || null,
        roughness: 0.34,
        metalness: 0.05
      }),
      hair: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        vertexColors: true,
        roughness: 0.79,
        metalness: 0.04
      }),
      jerseyTex: new THREE.MeshStandardMaterial({
        color: jerseyTex ? 0xffffff : (player.isGK ? 0x1d93db : 0xf4f6fa),
        map: jerseyTex || null,
        roughness: 0.78,
        metalness: 0.02
      }),
      clothSolid: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        vertexColors: true,
        roughness: 0.78,
        metalness: 0.02
      }),
      shortsLeftTex: new THREE.MeshStandardMaterial({
        color: shortsLeftTex ? 0xffffff : (player.isGK ? 0x1d93db : 0xf4f6fa),
        map: shortsLeftTex || null,
        roughness: 0.78,
        metalness: 0.02
      }),
      shortsRightTex: new THREE.MeshStandardMaterial({
        color: shortsRightTex ? 0xffffff : (player.isGK ? 0x1d93db : 0xf4f6fa),
        map: shortsRightTex || null,
        roughness: 0.78,
        metalness: 0.02
      }),
      sockTex: new THREE.MeshStandardMaterial({
        color: sockTex ? 0xffffff : (player.isGK ? 0x1d93db : 0xf3f5f9),
        map: sockTex || null,
        roughness: 0.84,
        metalness: 0.01
      }),
      leather: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        vertexColors: true,
        roughness: 0.34,
        metalness: 0.10
      })
    };
  }

  // ---------------------------------------------------------------------------
  // 8. Final Grounding, Centering, Finite Verification & Stats
  // ---------------------------------------------------------------------------
  function finalizeAndValidateStatue(root, bodyWrap, player) {
    root.updateMatrixWorld(true);
    const v = new THREE.Vector3();
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;
    let triangles = 0;
    let meshes = 0;
    let finiteOK = true;

    bodyWrap.traverse(function (obj) {
      if (!obj.isMesh || !obj.geometry) return;
      meshes += 1;
      obj.castShadow = true;
      obj.receiveShadow = true;

      const g = sanitizeGeometry(obj.geometry);
      const pos = g.attributes.position;
      const norm = g.attributes.normal;
      if (g.index) triangles += g.index.count / 3;
      else triangles += pos.count / 3;

      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
        if (!Number.isFinite(v.x) || !Number.isFinite(v.y) || !Number.isFinite(v.z)) {
          finiteOK = false;
        } else {
          if (v.x < minX) minX = v.x;
          if (v.x > maxX) maxX = v.x;
          if (v.y < minY) minY = v.y;
          if (v.y > maxY) maxY = v.y;
          if (v.z < minZ) minZ = v.z;
          if (v.z > maxZ) maxZ = v.z;
        }
        if (norm) {
          const nx = norm.getX(i), ny = norm.getY(i), nz = norm.getZ(i);
          if (!Number.isFinite(nx) || !Number.isFinite(ny) || !Number.isFinite(nz)) finiteOK = false;
        }
      }
    });

    const rawHeight = maxY - minY;
    // Scale gently if needed so metric height matches player's real standing height accurately!
    // (Allow Marcelo's lush Afro crown +0.035m natural hair height above skull)
    const desiredTop = player.hairStyle === 'marceloAfro' ? (player.height + 0.035) : player.height;
    const heightScale = (Number.isFinite(rawHeight) && rawHeight > 0.5) ? (desiredTop / rawHeight) : 1.0;

    bodyWrap.scale.setScalar(heightScale);
    bodyWrap.position.set(
      -0.5 * (minX + maxX) * heightScale,
      -minY * heightScale,
      -0.5 * (minZ + maxZ) * heightScale
    );
    root.updateMatrixWorld(true);

    // Exact post-grounding verification
    let postMinY = Infinity, postMaxY = -Infinity;
    bodyWrap.traverse(function (obj) {
      if (!obj.isMesh || !obj.geometry) return;
      const pos = obj.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
        if (v.y < postMinY) postMinY = v.y;
        if (v.y > postMaxY) postMaxY = v.y;
      }
    });

    root.userData.playerMeta = {
      index: player.index,
      name: player.displayName,
      shirtName: player.shirtName,
      number: player.number,
      isGK: player.isGK,
      targetHeight: player.height,
      actualHeight: Number((postMaxY - postMinY).toFixed(4)),
      soleY: Number(postMinY.toFixed(5)),
      triangles: Math.round(triangles),
      meshes: meshes,
      finiteVerified: finiteOK
    };
  }

  // ---------------------------------------------------------------------------
  // 9. Public Synchronous Factory: globalThis.makeMadridPlayer(index) -> THREE.Group
  // ---------------------------------------------------------------------------
  function makeMadridPlayer(index) {
    if (typeof THREE === 'undefined') {
      throw new Error('makeMadridPlayer requires global THREE (Three.js r160).');
    }

    const idx = ((Math.floor(Number(index) || 0) % PLAYERS.length) + PLAYERS.length) % PLAYERS.length;
    const player = PLAYERS[idx];
    const H = player.height;
    const b = player.build;
    const st = player.stance;
    const mats = buildPlayerMaterials(player);

    const root = new THREE.Group();
    root.name = 'madrid_2016_17_' + player.id + '_' + player.number;

    const bodyWrap = new THREE.Group();
    bodyWrap.name = 'statue_body';
    root.add(bodyWrap);

    // Skeletal static proportions (meters)
    const pelvisY = H * 0.516;
    const hipHalfX = H * 0.050 + (st.stanceW-0.25)*0.11;
    const shortsCol = new THREE.Color(player.isGK ? 0x1d93db : 0xf4f6fa);

    // 1. Pelvis / Shorts Waist Core (bridges jersey hem cleanly to both short legs!)
    const pelvisGroup = new THREE.Group();
    pelvisGroup.name = 'pelvis';
    pelvisGroup.position.set(0, pelvisY, 0);
    bodyWrap.add(pelvisGroup);


    // A pair of trousers is continuous at the pelvis; retain original club UVs on the legs.
    for(let s of [-1,1]){
      const rr=[],length=H*.232*.649;
      const foot=s>0?st.lFootZ:st.rFootZ;
      for(let j=0;j<=36;j++){
        const f=j/36,y=lerp(-length,.055,f),seam=smoothstep(.33,.62,f);
        const half=H*(.103-.015*smoothstep(.67,1,f))*(.87+.13*b.thigh);
        const x0=hipHalfX-.059*y;
        const rx=H*.049*b.thigh,rz=H*.060*b.thigh;
        rr.push({y,x:s*x0,rx,rz,v:f,
           deform(px,py,pz,a){
              const q=Math.sin(a),r=Math.cos(a),t=1+s*q;
              const xx=.5*half*t, zz=-.002+Math.sign(r)*H*(.069-.012*smoothstep(.79,1,f))*Math.sqrt(Math.max(0,1-(xx/half)**2))*smoothstep(0,.004,t);
              let fold=(.00235*Math.sin(a*7+2*f)+.00155*Math.sin(f*22+a*3))*Math.sin(PI*f);
              const cy=y+.0034*Math.cos(5*a+.38)*(1-f)**3;
              const dx=lerp(px,s*(xx-.0007),seam);
              const dz=lerp(pz+foot*.29*(1-f)+.003,zz,seam);
              return [dx+q*fold*smoothstep(0,.26,t),cy,dz+r*fold]
           }});
      }
      const mesh=new THREE.Mesh(buildLoftGeometry(rr,56,{}),s<0?mats.shortsRightTex:mats.shortsLeftTex);
      mesh.name='shorts_leg';pelvisGroup.add(mesh)
    }

    // 2. Torso, Jersey, Folded Polo Collar, Head & Arms
    const torsoPivot = new THREE.Group();
    torsoPivot.name = 'torso_pivot';
    torsoPivot.position.set(0, H * 0.072, 0);
    torsoPivot.rotation.set(st.torsoPitch, st.torsoYaw, 0);
    pelvisGroup.add(torsoPivot);

    const jerseyBundle = buildJerseyAndCollar(player, H, mats);
    torsoPivot.add(jerseyBundle.group);

    // Neck & Sculpted Adult Head mounted cleanly atop jersey collar
    const headWrap = buildNeckAndHeadGroup(player, H, mats);
    headWrap.position.set(0, jerseyBundle.collarY + H * 0.012, -0.003);
    torsoPivot.add(headWrap);

    // Left & Right Arms in natural static pose
    const shY = jerseyBundle.torsoH * 0.664;
    const shX = jerseyBundle.shRx * 0.936;

    const leftArm = buildArmAssembly(1, player, H, mats);
    leftArm.position.set(shX, shY, -0.004);
    leftArm.rotation.set(st.lShX, 0, .142+.51*st.lShZ);
    torsoPivot.add(leftArm);

    const rightArm = buildArmAssembly(-1, player, H, mats);
    rightArm.position.set(-shX, shY, -0.004);
    rightArm.rotation.set(st.rShX, 0, -.142+.51*st.rShZ);
    torsoPivot.add(rightArm);

    // 3. Left & Right Muscular Legs, High Socks & Football Boots with 3D Studs
    //    Level both feet cleanly onto the exact same ground plane y = 0!
    const leftLeg = buildLegAssembly(1, player, H, mats);
    const rightLeg = buildLegAssembly(-1, player, H, mats);
    const legRoll = .062;
    const lHipPitch = -Math.atan2(st.lFootZ, leftLeg.thighLen + leftLeg.shinLen) - st.lKnee * 0.45;
    const rHipPitch = -Math.atan2(st.rFootZ, rightLeg.thighLen + rightLeg.shinLen) - st.rKnee * 0.45;

    const lReachY = (-leftLeg.thighLen * Math.cos(lHipPitch) - (leftLeg.shinLen + leftLeg.ankleH) * Math.cos(lHipPitch + st.lKnee)) * Math.cos(legRoll);
    const rReachY = (-rightLeg.thighLen * Math.cos(rHipPitch) - (rightLeg.shinLen + rightLeg.ankleH) * Math.cos(rHipPitch + st.rKnee)) * Math.cos(legRoll);
    const lowReachY = Math.min(lReachY, rReachY);

    leftLeg.hipGroup.position.set(hipHalfX, lowReachY - lReachY, 0);
    leftLeg.hipGroup.rotation.set(lHipPitch, 0, legRoll);
    leftLeg.ankleGroup.rotation.set(-(lHipPitch + st.lKnee), 0, -legRoll);
    pelvisGroup.add(leftLeg.hipGroup);

    rightLeg.hipGroup.position.set(-hipHalfX, lowReachY - rReachY, 0);
    rightLeg.hipGroup.rotation.set(rHipPitch, 0, -legRoll);
    rightLeg.ankleGroup.rotation.set(-(rHipPitch + st.rKnee), 0, legRoll);
    pelvisGroup.add(rightLeg.hipGroup);

    // 4. Exact metric grounding (sole/stud bottoms at y = 0), horizontal centering (x = z = 0) & finite verification
    finalizeAndValidateStatue(root, bodyWrap, player);

    return root;
  }

  globalScope.makeMadridPlayer = makeMadridPlayer;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { makeMadridPlayer: makeMadridPlayer };
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));

;
