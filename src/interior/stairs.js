function makeStair(){
  const scene=new T.Scene();
  scene.background=new T.Color('#fffeef');
  const sky=new T.HemisphereLight(0xf2f6ff,0x92786a,1.45);
  const sun=new T.DirectionalLight(0xfffcf1,2.1);
  sun.position.set(1,6,-5);scene.add(sky,sun);
  let seed=12013;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const choose=arr=>arr[Math.floor(rnd()*arr.length)];
  const rise=.16,run=.28,slope=rise/run,top=16*rise,L=15*run;
  const white='#fffefa';
  function pad(w,h){
    const el=document.createElement('canvas');el.width=w;el.height=h;
    return el.getContext('2d');
  }
  function tex(ctx,repeat=false){
    const t=new T.CanvasTexture(ctx.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
    if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
    return t;
  }
  // Pack quads by material. The colours include the broad shadows cast by the stairwell.
  function batch(name,map=null,steel=false){
    const xyz=[],cols=[],uv=[],ix=[];
    function quad(a,b,c,d,col=white,rect=[0,0,1,1]){
      const i=xyz.length/3,[u,v,U,V]=rect;
      ix.push(i,i+1,i+2,i,i+2,i+3);
      xyz.push(...a,...b,...c,...d);uv.push(u,v,U,v,U,V,u,V);
      for(let j=0;j<4;j++){
        const color=Array.isArray(col)?col[j]:col;
        const k=color.isColor?color:new T.Color(color);cols.push(k.r,k.g,k.b);
      }
    }
    quad.finish=()=>{
      const g=new T.BufferGeometry();g.setIndex(ix);
      for(const [key,arr,count] of [['position',xyz,3],['uv',uv,2],['color',cols,3]])
        g.setAttribute(key,new T.Float32BufferAttribute(arr,count));
      const opts={map,vertexColors:true,side:T.DoubleSide};
      let mat;
      if(steel){
        g.computeVertexNormals();
        mat=new T.MeshPhongMaterial({...opts,shininess:86,specular:0xf4f6ff,emissive:0x191714});
      }else mat=new T.MeshBasicMaterial(opts);
      const m=new T.Mesh(g,mat);m.name=name;scene.add(m);
    };
    return quad;
  }
  const shell=batch('楼梯间 · 墙体和采光口');
  const rail=batch('楼梯间 · 不锈钢护栏',null,true);
  const front=(q,l,r,b,t,z,c,uv)=>q([l,b,z],[r,b,z],[r,t,z],[l,t,z],c,uv);
  const flat=(q,l,r,y,z,Z,c,uv)=>q([l,y,z],[r,y,z],[r,y,Z],[l,y,Z],c,uv);
  const side=(q,x,b,t,z,Z,c)=>q([x,b,z],[x,b,Z],[x,t,Z],[x,t,z],c);
  const wash=(a,b)=>[a,a,b,b];
  const foot=(left,right)=>[left,right,right,left];

  flat(shell,-2,2,0,4,0,'#292328');
  // Solid stringer under the inside edge of the balustrade.
  shell([-1.31,.014,0],[-1.032,.014,0],[-1.032,2.414,-L],[-1.31,2.414,-L],wash('#241d21','#554e4a'));
  front(shell,-1.32,-1.032,-.02,top,-L,'#413c3c');
  flat(shell,-1.6,.94,top,-L,-5.9,wash('#aca9a1','#fffef8'));
  front(shell,-1.65,1.3,top,3.72,-5.83,wash('#ede8de','#fffef9'));
  front(shell,-1.65,1.3,3.72,3.763,-5.72,'#ccc9bb');
  flat(shell,-1.67,1.28,3.763,-5.71,-5.99,'#fffcf4');
  side(shell,-1.32,-.08,6.1,-5.85,3.5,foot('#868180','#292329'));
  side(shell,-1.205,.16,5.63,-3.76,3.5,foot('#52484a','#332b2c'));
  front(shell,-1.31,-1.16,.1,5.6,-3.74,'#756e6c');
  side(shell,.94,top,5.68,-5.85,-4.38,foot('#fffef3','#bdb5a2'));
  front(shell,.823,.951,top,5.6,-4.34,foot('#ddd6c7','#908375'));
  side(shell,.824,top,5.63,-5.85,-4.34,foot('#fcfbf5','#ede6d7'));
  flat(shell,-1.68,1.36,5.64,3.5,-5.92,wash('#736a68','#fffcf5'));
  front(shell,-1.6,1.22,5.18,5.66,-5.12,wash('#fffcf7','#e6e4e3'));
  flat(shell,-1.6,1.22,5.18,-5.12,-5.9,'#e9e7e3');
  // A bright, open landing. Exterior branches recede behind the parapet.
  const ext=pad(1024,768);
  ext.fillStyle='#fffff9';ext.fillRect(0,0,1024,768);
  function limb(x,y,ang,r,len){
    const X=x+Math.cos(ang)*len,Y=y+Math.sin(ang)*len;
    ext.beginPath();ext.moveTo(x,y);ext.quadraticCurveTo((x+X)/2,(y+Y)/2+len*.105,X,Y);
    ext.strokeStyle=r>4?'#676a49':'#a0ac72';ext.lineWidth=r;ext.stroke();
    if(r>2){
      limb(X,Y,ang+.09+rnd()*.52,r*.62,len*.72);
      limb(X,Y,ang-.12-rnd()*.54,r*.68,len*.67);
    }
  }
  limb(1130,622,-2.57,17,338);limb(930,791,-1.68,9,269);
  for(let i=0;i<475;i++){
    let x=170+rnd()*882,y=rnd()*763;
    if(x<480&&y<300&&rnd()<.92)continue;
    const hue=choose(['#effacb','#dfefc5','#d0eeb4','#c4e6ac','#bedf90','#a2d879','#dff7b9']);
    for(let j=0;j<46;j++){
      const t=rnd()*Math.PI*2,d=rnd()**.65*65;
      ext.fillStyle=rnd()>.94?'#88bb6b':hue;
      ext.globalAlpha=.34+.52*rnd();
      ext.beginPath();ext.ellipse(x+Math.cos(t)*d,y+Math.sin(t)*d*.78,3+rnd()*9,1+rnd()*5,t,0,Math.PI*2);ext.fill();
    }
  }
  const exterior=batch('楼梯间 · 窗外树梢',tex(ext));
  front(exterior,-2.83,2.14,2.46,6.92,-7.9,white);

  // Irregular chips in the polished dark terrazzo. The treads catch more light than the risers.
  const stone=pad(512,512),img=stone.createImageData(512,512);
  for(let k=0;k<img.data.length;k+=4){
    const v=155+Math.floor(rnd()*51);
    img.data[k]=v+8;img.data[k+1]=v;img.data[k+2]=v+2;img.data[k+3]=255;
  }
  stone.putImageData(img,0,0);
  for(let j=0;j<17300;j++){
    let x=rnd()*512,y=rnd()*512,d=.3+3.65*rnd()**3;
    stone.fillStyle=choose(['#5146479c','#fdf7eaaf','#e7dbcdcb','#756865a8','#524a4b7a']);
    stone.beginPath();stone.moveTo(x-d,y);stone.lineTo(x+.7*d,y-.65*d);stone.lineTo(x+d,y+.2*d);stone.lineTo(x-d*.33,y+.8*d);stone.fill();
  }
  const steps=batch('楼梯间 · 十六级深色水磨石',tex(stone,true));
  // Abstract groups of strokes at approximate handwriting scale, no copied text.
  function strokes(g,x,y,w,h,lines,alpha){
    g.save();g.fillStyle='rgba(33,27,26,'+alpha+')';
    const dy=h/lines,s=dy*.6;
    for(let j=0;j<lines;j++){
      const len=w*(.56+rnd()*.43);
      for(let x0=x;x0<x+len;x0+=s*1.1){
        if(rnd()<.09)continue;
        g.save();g.translate(x0,y+j*dy+s*rnd()*.13);g.rotate((rnd()-.5)*.23);
        for(let k=0;k<6;k++){
          const xx=s*rnd()*.68,yy=s*rnd()*.64;
          g.fillRect(xx,yy,k%2?.08*s:.53*s,k%2?.61*s:.093*s);
        }
        g.restore();
      }
    }
    g.restore();
  }
  const paper=pad(1024,2048);
  const slips=[null,'#dc2a64','#ae199a','#eb6878','#94403f',null,'#811831','#aa167d',null,'#8b1c2b',null,'#a71540','#a01062','#c95058','#bd2635','#d06738'];
  for(let i=0;i<16;i++){
    if(!slips[i])continue;
    const yy=i*128;
    paper.fillStyle=slips[i];paper.fillRect(0,yy,1024,128);
    strokes(paper,175,yy+21,770,87,2,.57);
    const g=paper.createLinearGradient(0,yy,0,yy+128);
    for(const [p,c] of [[0,'#2d132798'],[.24,'#732c2503'],[.72,'#e5919700'],[.83,'#fffafa47'],[.88,'#ffffff09'],[1,'#34172745']])g.addColorStop(p,c);
    paper.fillStyle=g;paper.fillRect(0,yy,1024,128);
    for(let t=0;t<9;t++){
      paper.fillStyle='rgba(255,252,250,'+(.04+.18*rnd())+')';
      paper.fillRect(1024*rnd(),yy+128*rnd(),15+rnd()*144,1+rnd()*5);
    }
  }
  const notes=batch('楼梯间 · 踏步红纸',tex(paper));
  for(let i=0;i<16;i++){
    const y=rise*(i+1),z=-i*run,q=rnd(),uv=[q,q,q+2.34,q+.201];
    front(steps,-1.035,.94,y-rise,y,z,wash('#504349','#30262c'),uv);
    front(steps,-1.035,.94,y-.027,y-.003,z+.012,wash('#272026','#8c8790'),[q,q,q+2.34,q+.034]);
    flat(steps,-1.035,.94,y,z+.012,z-run,wash('#928a91','#423d45'),[q,q,q+2.34,q+.361]);
    flat(shell,-1.035,.94,y+.0004,z+.01,z,'#8e8990');
    if(slips[i]){
      const w=.642+.059*(rnd()-.5),x=(rnd()-.5)*.083,dy=i===6?.065:.112;
      const b=y-rise+.014,t=b+dy,offset=(rnd()-.5)*.01;
      const u=1-(i+1)/16;
      notes([x-w*.5,b,z+.0028],[x+w*.5,b+offset,z+.0028],[x+w*.5,t+offset,z+.0036],[x-w*.5,t,z+.0036],
        i<5?'#fff9fb':'#d9c8c9',[.01,u+.002,.99,u+.0605]);
      for(const dir of [-1,1]){
        const l=x+dir*w*.5-.027;
        front(shell,l,l+.075,t-.013,t-.003,z+.0046,dir<0?'#73606c':'#776b72');
      }
    }
  }
  // On the right, ceramic tile stops along a diagonal just below the paper wall.
  const wall=pad(2560,2048),scale=400,wallZ=-4.4,wallT=5.12;
  const X=z=>(z-wallZ)*scale,Y=y=>(wallT-y)*scale;
  const heightAt=z=>1.7-slope*z;
  const bg=wall.createLinearGradient(0,0,2560,1700);
  bg.addColorStop(0,'#f2eee9');bg.addColorStop(.41,'#c1b6b2');bg.addColorStop(1,'#877978');
  wall.fillStyle=bg;wall.fillRect(0,0,2560,2048);
  wall.save();wall.beginPath();wall.moveTo(0,Y(heightAt(wallZ)));wall.lineTo(2560,Y(heightAt(2)));
  wall.lineTo(2560,2048);wall.lineTo(0,2048);wall.closePath();wall.clip();
  const tileLight=wall.createLinearGradient(0,0,2350,0);
  for(const [p,c] of [[0,'#fffdf1'],[.155,'#f5eede'],[.4,'#b7a697'],[.8,'#967f75'],[1,'#8d7770']])tileLight.addColorStop(p,c);
  wall.fillStyle=tileLight;wall.fillRect(0,0,2560,2048);
  const shine=wall.createLinearGradient(0,0,930,0);
  shine.addColorStop(0,'#ffffffd8');shine.addColorStop(.83,'#effffb3f');shine.addColorStop(1,'#fffffa00');
  wall.fillStyle=shine;wall.fillRect(0,0,1240,Y(2.54));
  wall.fillStyle='#d8e7af66';wall.fillRect(0,Y(4),570,164);
  for(let xx=0;xx<2560;xx+=160){
    wall.fillStyle='#56464363';wall.fillRect(xx,0,1.7,2048);
    wall.fillStyle='#fff6dd67';wall.fillRect(xx+1.8,0,1.08,2048);
  }
  for(let yy=8;yy<2048;yy+=120){
    wall.fillStyle='#463f395e';wall.fillRect(0,yy,2560,1.6);
    wall.fillStyle='#fffcf34a';wall.fillRect(0,yy+1.6,2560,1.12);
  }
  const damp=wall.createLinearGradient(X(-2.2),Y(2.32),X(-2.54),Y(1.725));
  damp.addColorStop(0,'#1f131200');damp.addColorStop(.61,'#231c1708');damp.addColorStop(1,'#251a17a1');
  wall.fillStyle=damp;wall.fillRect(0,0,2560,2048);wall.restore();
  wall.strokeStyle='#fff7e3ad';wall.lineWidth=3;wall.stroke();
  const hues=['#a64080','#bc6489','#326291','#5483ab','#dd9a55','#d1ac49','#827883','#98af57','#cec7b9','#779698','#264b81'];
  function slip(z,y,w,h,color,angle=0,kind=0){
    const width=w*scale,height=h*scale;
    wall.save();wall.translate(X(z),Y(y));wall.rotate(angle);wall.translate(-width/2,-height/2);
    wall.shadowColor='#2017179a';wall.shadowBlur=8;wall.shadowOffsetX=2;wall.shadowOffsetY=4;
    wall.fillStyle=color;wall.fillRect(0,0,width,height);
    wall.shadowColor='transparent';
    const glow=wall.createLinearGradient(0,0,width,height);
    glow.addColorStop(0,'#fffbeb35');glow.addColorStop(.4,'#ffffff05');glow.addColorStop(.75,'#0b060c14');glow.addColorStop(1,'#280f151f');
    wall.fillStyle=glow;wall.fillRect(0,0,width,height);
    if(kind===1){
      wall.fillStyle='#532e2c';wall.fillRect(0,0,width,height);
      wall.strokeStyle='#cfad6e';wall.lineWidth=2;wall.strokeRect(5,5,width-10,height-10);
      wall.fillStyle='#dcc184';wall.fillRect(width*.12,height*.18,width*.76,height*.64);
      strokes(wall,width*.23,height*.34,width*.6,height*.38,4,.56);
    }else if(h>.135)strokes(wall,width*.073,height*.12,width*.85,height*.81,Math.min(14,Math.round(h*18)),kind===2?.26:.56);
    for(const s of [0,1]){
      wall.save();wall.translate(s*width,0);wall.rotate(s?-.75:.75);
      wall.fillStyle='#fffef340';wall.fillRect(-7,-16,14,34);
      wall.fillStyle='#ffffff69';wall.fillRect(-4,-15,1.4,31);
      wall.restore();
    }
    wall.strokeStyle='#f9eaeb68';wall.lineWidth=1.05;wall.strokeRect(0,0,width,height);
    wall.restore();
  }
  // Centres and outlines follow the oblique view, without reproducing its private writing.
  for(const spec of [
    [.98,2.27,.5,.5,'#1b547b',-.021],[1.02,2.88,.57,.55,'#aea6a0',.015],
    [.2,2.72,.53,.53,'#71342b',-.05,1],[.27,2.115,.48,.53,'#b0891c',-.045],
    [-.31,2.38,.38,.37,'#c9bf4e',-.101],[-.24,2.88,.39,.52,'#756a69',-.05],
    [-.27,3.47,.44,.52,'#aca6a0',.006],[-.76,3.13,.46,.52,'#a64d81',-.11],
    [-.75,2.56,.51,.49,'#824778',-.071],[-1.36,2.96,.54,.65,'#719d3f',.052],
    [-1.39,3.58,.46,.46,'#bc679b',.087],[-1.72,3.96,.43,.57,'#de8c70',-.035],
    [-.92,3.77,.52,.36,'#b9b2ad',.02],[-2.2,3.53,.58,.52,'#819bb8',-.05],
    [-2.25,4.17,.55,.62,'#6da6c8',.08],[-2.84,4.21,.48,.53,'#dfb648',-.015],
    [-2.89,3.64,.42,.49,'#999697',.05],[-3.46,4.27,.49,.62,'#ababa5',.028],
    [1.112,1.665,.237,.437,'#39616c',-.03],[.795,1.64,.255,.496,'#c39734',.057],
    [.54,1.71,.223,.206,'#8b9982',.065],[.41,1.21,.55,.25,'#327998',.3],
    [-1.67,2.4,.36,.285,'#24512c',.38,2],[-1.262,2.178,.405,.36,'#194472',.49,2],
    [-.84,1.969,.36,.205,'#1f486b',.49,2],[-.321,1.634,.49,.346,'#712568',.432,2],
    [-.56,1.531,.21,.137,'#5c1951',.43,2]
  ])slip(...spec);
  for(let i=0;i<15;i++){
    const z=-4.18+i*.152;
    slip(z,heightAt(z)-.095,.138,.126,choose(hues),.45);
  }
  for(const [z,y] of [[-.24,2.09],[-.13,2.01],[.892,1.963],[-1.88,3.019],[-1.94,3.29],[-2.08,3.17],[-1.88,3.47],[-3.99,4.51]]){
    slip(z,y,.078,.092,choose(['#be3932','#5680a9','#c3a125','#587838']),.34*(rnd()-.5));
  }
  const az=batch('楼梯间 · 斜线瓷砖与彩纸墙',tex(wall));
  side(az,.94,0,wallT,wallZ,2,white);
  side(shell,.94,wallT,5.72,wallZ,2,foot('#f2eee9','#b3a7a5'));
  side(shell,.94,0,5.72,2,4,'#8f8382');
  // Stainless handrail, smaller return rail, nosing posts and foot flanges.
  function rod(y,z,Y,Z,r,x=-.987){
    const dy=Y-y,dz=Z-z,norm=Math.hypot(dy,dz),N=r>.02?16:10;
    const at=(yy,zz,i)=>{
      const b=i*2*Math.PI/N,dx=r*Math.cos(b),v=r*Math.sin(b);
      return [x+dx,yy+v*dz/norm,zz-v*dy/norm];
    };
    const steel=i=>{
      const t=i/N*2*Math.PI;
      return new T.Color('#f2eee9').multiplyScalar(.145+.38*Math.sin(2*t+.51)**6+.81*Math.cos(t-1.2)**14);
    };
    for(let i=0;i<N;i++){
      const c=steel(i),d=steel(i+1);
      rail(at(y,z,i),at(Y,Z,i),at(Y,Z,i+1),at(y,z,i+1),[c,c,d,d]);
    }
  }
  rod(1.087,.038,3.513,-4.208,.037);
  rod(3.513,-4.208,3.513,-5.45,.037);
  rod(.862,.014,3.273,-4.204,.016);
  rod(3.273,-4.204,3.273,-5.45,.016);
  rod(.283,.014,2.694,-4.204,.017);
  for(let i=0;i<=30;i++){
    const z=-i*run*.5,y=rise-slope*z,major=i%6===0;
    rod(major?y-.004:y+.127,z,y+(major?.931:.699),z,major?.024:.009);
    if(major)rod(y,z,y+.071,z,.039);
  }
  for(let i=0;i<8;i++)rod(top,-4.34-.15*i,3.28,-4.34-.15*i,.01);
  for(const group of [shell,steps,rail,notes,exterior,az])group.finish();
  // 13: horizontal wall composition. 12: low, head-on vertical photograph.
  return {scene,views:[[-.958,1.84,1.74,1.97,2.52,-2.31,63.46],[-.12,1.07,1.96,.299,1.094,-3.023,65.12]]};
}

;

