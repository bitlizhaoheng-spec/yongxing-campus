;// 校园生活 · 12 名独立校服行人。坐标沿用校园模型，每米 1.75 单位。
// 仅从外层接收 dt，不设置定时器，不参与操控组的选人和碰撞。
;(()=>{
 const T=THREE,api=window.__play,ground=api.ground||api.schoolPath?.ground;
 const {PI,cos,sin,sqrt,atan2,hypot}=Math, tau=2*PI;
 const root=new T.Group(); root.name='课间 · 校园路人';scene.add(root);
 const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.86});
 const swatches=new Map();
 // 全身按各骨节的局部截面放样。每人一幅带顶点色的蒙皮网格。
 function person(i){
  const pos=[],ix=[],colors=[],weights=[],ids=[],bones=[];
  function joint(parent,x=0,y=0,z=0){
   const bone=new T.Bone();bone.position.set(x,y,z);bone.idx=bones.length;bones.push(bone);
   if(parent)parent.add(bone);
   bone.offset=bone.position.clone(); if(parent)bone.offset.add(parent.offset);return bone
  }
  const hips=joint(null,0,.88),spine=joint(hips,0,.05),head=joint(spine,0,.52);
  const skin=['#eab797','#f1c6aa','#d99e7e','#e8b193'][i%4],hair=['#28232a','#201c1b','#352720'][i%3];
  const style=[0,2,1,3,4,2,0,3,1,2,0,4][i],blue=[2,4,6,7,9,11].includes(i);
  const white='#faf9f4',navy='#17253c',main=blue?'#19293e':'#bac0c8',shoulder=blue?'#2582c7':white;
  const pants=blue?'#bbc2cc':'#19243d',trim=blue?'#16354f':'#92364b',shoe=['#263648','#b93842','#eeeeee','#356689'][i%4];
  const bag=['#713745','#263948','#327174','#4e5473'][i%4],hasBag=i===6||i>=5&&i%3!==2;
  function rgb(col){if(!swatches.has(col))swatches.set(col,new T.Color(col));return swatches.get(col)}
  // y、半宽、半深、前移、横移。由下往上，逆时针外法线。
  function loft(b,c,rows,n=10){
   const v=b.offset,base=pos.length/3;
   for(let k=0;k<rows.length;k++){
    const [y,w,d,z=0,x=0,col=c]=rows[k],q=rgb(col),start=base+k*n;
    for(let j=0;j<n;j++){
     const a=tau*j/n;
     pos.push(v.x+x+w*sin(a),v.y+y,v.z+z+d*cos(a));
     colors.push(q.r,q.g,q.b);ids.push(b.idx,0,0,0);weights.push(1,0,0,0);
     if(k){const f=start+j,h=start+(j+1)%n;ix.push(f-n,h-n,f,h-n,h,f)}
    }
   }
   const end=base+(rows.length-1)*n;
   for(let j=1;j<n-1;j++)ix.push(base,base+j+1,base+j,end,end+j,end+j+1)
  }
  function oval(b,c,x,y,z,w,h,d,n=7){
   loft(b,c,[[-.96,.24],[-.53,.85],[0,1],[.53,.85],[.96,.24]].map(([k,l])=>[y+h*k,w*l,d*l,z,x]),n)
  }
  function seam(b,c,x,y,z,w,h,d){
   loft(b,c,[[y-h,w,d,z,x],[y+h,w,d,z,x]],5)
  }
  // 骨盆和拉链外套，肩部拼接、立领、袖口、校牌。
  loft(hips,pants,[[-.107,.086,.068],[-.072,.142,.096],[-.022,.16,.113],[.047,.162,.111]],12);
  loft(spine,main,[[-.063,.183,.137],[-.044,.185,.138],[-.038,.19,.14],[.035,.177,.128],[.114,.155,.113],[.24,.17,.125,.004],[.283,.184,.128,.003],[.288,.185,.129,.003,0,trim],[.293,.186,.13,.003,0,white],[.307,.187,.13,.003,0,white],[.312,.188,.13,.003,0,shoulder],[.369,.201,.121,0,0,shoulder],[.418,.175,.093,0,0,shoulder],[.45,.084,.073,0,0,shoulder]],16);
  seam(spine,skin,0,.471,0,.066,.069,.064);
  loft(spine,navy,[[.419,.105,.087],[.474,.093,.082],[.48,.092,.081,0,0,white]],12);
  loft(spine,'#89929e',[[-.055,.004,.003,.138],[-.038,.004,.003,.141],[.118,.004,.003,.115],[.274,.004,.003,.136],[.364,.004,.003,.13],[.447,.004,.003,.081]],4);
  oval(spine,navy,.083,.352,.114,.022,.022,.005);
  oval(spine,'#e6f4ee',.083,.352,.119,.014,.011,.003);
  if(hasBag){
   loft(spine,bag,[[-.022,.115,.049,-.161],[.005,.152,.078,-.171],[.296,.147,.076,-.168],[.37,.112,.056,-.163],[.394,.073,.036,-.158]]);
   oval(spine,bag,0,.109,-.24,.121,.097,.027,10);
   seam(spine,'#c9b99c',0,.219,-.244,.034,.013,.006);
  }
  // 下颌、眼鼻、耳朵与发型。颜色与轮廓独立变化。
  loft(head,skin,[[-.006,.036,.039,.046],[.018,.065,.068,.024],[.068,.081,.086,.01],[.115,.09,.093,.005],[.168,.089,.09],[.21,.069,.067],[.231,.03,.038]],14);
  for(const s of [-1,1]){
   oval(head,skin,s*.086,.086,-.002,.014,.026,.014);
   oval(head,hair,s*.035,.098,.091,.014,.006,.005);
   oval(head,hair,s*.036,.116,.091,.019,.0034,.004);
   oval(head,'#fcf5ed',s*.035,.1,.096,.0023,.0022,.0018,5);
   if(i===2||i===7){
    for(const side of [-1,1])seam(head,hair,s*.035+side*.026,.098,.097,.0025,.015,.0025);
    for(const t of [-1,1])seam(head,hair,s*.035,.098+t*.015,.097,.027,.002,.002);
    seam(head,hair,0,.1,.097,.01,.0015,.002)
   }
  }
  oval(head,skin,0,.081,.096,.011,.018,.012);
  oval(head,'#ab5850',0,.046,.093,.016,.003,.003);
  oval(head,hair,0,.126,-.034,.097,.123,.084,12);
  loft(head,hair,[[.141,.096,.098],[.19,.099,.103],[.223,.08,.087],[.251,.036,.044,-.003,style===0?.027:0]],14);
  for(const s of [-1,1])oval(head,hair,s*.084,.14,.022,.015,.052,.034);
  if(style===0||style===3)for(let j=-3;j<=3;j++){
   oval(head,hair,j*.022,.154+.014*cos(j),.088-.005*j*j,.019,.029,.015)
  }
  if(style===1)oval(head,hair,-.034,.168,.075,.062,.037,.034,10);
  if(style===3)for(const s of [-1,1])oval(head,hair,s*.083,.069,-.025,.028,.104,.078,9);
  if(style===2||style===4){
   oval(head,trim,0,.163,-.115,.044,.038,.035);
   if(style===4)oval(head,hair,0,.205,-.138,.057,.059,.05,9);
   else loft(head,hair,[[-.107,.013,.023,-.186],[-.027,.034,.035,-.193],[.093,.049,.045,-.169],[.175,.042,.037,-.147],[.194,.018,.024,-.126]],9)
  }
  const limbs=[-1,1].map(s=>{
   const arm=joint(spine,s*.198,.367),elbow=joint(arm,0,-.295),thigh=joint(hips,s*.087),shin=joint(thigh,0,-.421),foot=joint(shin,0,-.421);
   loft(arm,shoulder,[[-.323,.052,.052],[-.261,.057,.06],[-.11,.064,.071],[-.036,.07,.079],[.024,.058,.061],[.047,.032,.035]],9);
   loft(elbow,shoulder,[[-.26,.04,.038,0,0,navy],[-.235,.043,.041,0,0,navy],[-.23,.048,.046],[-.092,.06,.062],[.012,.055,.059]],9);
   loft(elbow,skin,[[-.416,.01,.016,.018],[-.393,.021,.035,.011],[-.338,.026,.044],[-.3,.026,.038],[-.246,.032,.033]],8);
   oval(elbow,skin,-s*.02,-.338,.027,.014,.035,.015);
   seam(arm,white,s*.06,-.141,0,.006,.112,.014);
   if(hasBag)loft(spine,bag,[[.024,.015,.011,.049,s*.16],[.228,.018,.012,.086,s*.131],[.345,.018,.012,.101,s*.129],[.429,.019,.021,.057,s*.138],[.445,.021,.014,-.011,s*.137]],7);
   loft(thigh,pants,[[-.451,.05,.053],[-.426,.063,.067],[-.389,.067,.071],[-.326,.066,.07],[-.207,.079,.087],[-.089,.087,.092],[-.015,.071,.078],[.018,.062,.066]],10);
   loft(shin,pants,[[-.389,.05,.047],[-.362,.055,.052],[-.337,.056,.055],[-.311,.054,.052],[-.155,.067,.074,-.009],[-.068,.062,.066],[.009,.064,.067],[.037,.046,.05]],9);
   for(const [bone,cuts] of [[thigh,[[-.43,.063],[-.27,.074],[-.092,.087],[-.03,.074]]],[shin,[[-.377,.053],[-.174,.067],[-.046,.063],[.007,.063]]]])
    loft(bone,blue?navy:white,cuts.map(([y,x])=>[y,.004,.011,0,s*x]),5);
   loft(foot,white,[[-.006,.04,.04],[.04,.04,.04],[.075,.035,.035]],9);
   loft(foot,white,[[-.082,.052,.128,.055],[-.06,.059,.135,.055],[-.055,.061,.133,.055,0,shoe],[-.03,.059,.129,.05,0,shoe],[.014,.053,.078,.002,0,shoe],[.029,.05,.063,0,0,shoe]],10);
   for(let k=0;k<3;k++)seam(foot,white,0,.012-k*.009,.076+k*.021,.031,.0025,.005);
   return {s,arm,elbow,thigh,shin,foot}
  });
  const g=new T.BufferGeometry();
  for(const [key,data] of [['position',pos],['color',colors],['skinWeight',weights]])g.setAttribute(key,new T.Float32BufferAttribute(data,key==='skinWeight'?4:3));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));g.setIndex(ix);g.computeVertexNormals();
  const model=new T.SkinnedMesh(g,cloth);
  model.add(hips);model.bind(new T.Skeleton(bones));model.receiveShadow=true;
  model.boundingSphere=new T.Sphere(new T.Vector3(0,.85,0),1.12);
  model.name='同学 '+(i+1);
  const scale=1.75*[1,.944,1.047,.957,.978,1.015,.958,.967,.993,.959,1.02,.976][i];
  model.scale.setScalar(scale);root.add(model);
  // 球心在身体局部坐标中沿抛物线升降，最低点与场地相切。
  let ball;
  if(i===4){
    ball=new T.Mesh(new T.SphereGeometry(.119,18,14),new T.MeshStandardMaterial({color:0xd47330,roughness:.85}));
    ball.name='篮球 · 课间运球';
    const seam=new T.TorusGeometry(.119,.0038,4,28),rubber=new T.MeshBasicMaterial({color:0x33251d});
    for(let j=0;j<3;j++){
      const band=new T.Mesh(seam,rubber);
      band.rotation.set(j===1?PI*.5:0,j===2?PI*.5:0,0);ball.add(band);
    }
    model.add(ball);
  }
  function pose(t,cycle,pace){
   const jog=i<4,phase=t/.778%1,bounce=4*phase*(1-phase);
   if(ball){
     ball.position.set(-.363,.119+.742*bounce,.421);
     ball.rotation.set(t*2.5,.4,t*.65);
   }
   const dip=.051*(.5+.5*cos(cycle*4*PI))*pace;
   hips.position.y=.91-dip;hips.position.x=.018*sin(cycle*tau)*pace;
   spine.rotation.set((jog?.104:ball?.12:.022)+.039*pace,.081*cos(cycle*tau)*pace,-.016*sin(cycle*tau)*pace);
   head.rotation.set(-.016+.025*sin(2.33*t),.109*sin(t*1.23)+.32*(1-pace)*sin(1.65*t),.017*cos(t*2.4));
   for(const {s,arm,elbow,thigh,shin,foot} of limbs){
    const f=(cycle+(s<0?.5:0))%1,u=f<.5?2*f:2*f-1;
    const z=(jog?.377:.313)*pace*(f<.5?1-2*u:-cos(PI*u)),rise=f<.5?0:pace*(jog?.237:.108)*sin(PI*u)**2;
    const v=hips.position.y-.082-rise,half=Math.acos(Math.min(.99999,hypot(v,z)/.842));
    thigh.rotation.x=-atan2(z,v)-half;shin.rotation.x=half*2;
    foot.rotation.x=-thigh.rotation.x-shin.rotation.x+rise*1.21;
    arm.rotation.x=.12+.30*pace*cos(tau*f);arm.rotation.z=s*(.124+.021*pace);
    elbow.rotation.x=-.18-.18*pace+.062*pace*cos(tau*f);
    if(jog){
      arm.rotation.x=.41+.61*cos(tau*f);elbow.rotation.x=-1.28-.11*cos(tau*f);
    }else if(ball&&s<0){
      arm.rotation.x=-.15-.24*bounce;arm.rotation.z=-.28;
      elbow.rotation.x=-.34-.71*bounce;
    }else if(i===5||i===6){
      head.rotation.y=(i===5?-1:1)*.43*sin(t*1.29)**4;
    }
   }
  }
  return {model,pose,scale}
 }
 // 路线使用原场地的轴向。环道的直线和弯道相切，校道往返时先停下并自然转身。
 function path(x,z,deg,L,r=0){
  const a=deg*PI/180,A=cos(a),B=sin(a),len=L+PI*Math.abs(r||0);
  return {length:2*len,straight:!r,point(dist,side=0){
   const sign=dist<len?1:-1,d=dist%len,q=d<L?0:(d-L)/r;
   const u=sign*(Math.min(L,d)-L*.5+(r+side)*sin(q)),v=sign*(r+side)*cos(q);
   return [x+A*u-B*v,z+B*u+A*v,PI*.5-a+q+(sign<0?PI:0)]
  }}
 }
 const old=r=>path(296,336,104,120,r),newer=r=>path(622,630,13,71,r);
 const lane=(x,z,deg,L,offset)=>path(x-offset*sin(deg*PI/180),z+offset*cos(deg*PI/180),deg,L,0);
 const circuit=old(70.64),startRun=.5+85/circuit.length;
 const [cx,cz]=move(399,507,1,-14,14);
 const routes=[
  [circuit,startRun,4.75],[circuit,startRun,4.75],
  [circuit,startRun-3.46/circuit.length,4.75],[circuit,startRun-3.46/circuit.length,4.75],
  [path(cx,cz,104,14),.62,2.39],
  [lane(459,646,14,75,-18.5),.16,2.31],[lane(459,646,14,75,-20.3),.155,2.31],
  [newer(30.7),.11,2.04],[newer(33.84),.537,2.31],[newer(36),.705,2.15],
  [lane(622,630,13,64,48),.099,2.52],[lane(622,630,13,62,-44.7),.656,2.21]
 ];
 const tex=document.createElement('canvas');tex.width=tex.height=64;
 const ctx=tex.getContext('2d'),fade=ctx.createRadialGradient(32,32,1,32,32,32);
 fade.addColorStop(0,'#151323');fade.addColorStop(.51,'#151323ac');fade.addColorStop(1,'#15132300');
 ctx.fillStyle=fade;ctx.fillRect(0,0,64,64);
 const ink=new T.MeshBasicMaterial({map:new T.CanvasTexture(tex),transparent:true,opacity:.53,depthWrite:false});
 const quad=new T.PlaneGeometry(1.57,1.41);quad.rotateX(-PI*.5);
 const crowd=routes.map(([route,u,speed],i)=>{
  const shadow=new T.Mesh(quad,ink),p=person(i);
  p.model.add(shadow);shadow.scale.setScalar(1/p.scale);shadow.position.y=.015;
  const dist=u*route.length;
  return {...p,route,dist,speed,cycle:i*.17,pace:1,time:i*3.48,walk:i<2?15:5+(i*11%18),pause:0}
 });
 function step(p,dt,i){
  const {route:r}=p,L=r.length;
  p.time+=dt;
  let dir=0;
  if(r.straight){
   const end=p.dist<L/2?L/2:L,d=end-p.dist;
   if(!p.pause&&d<.012){p.pause=2.5;p.pace=0}
   if(p.pause){
    p.pause=Math.max(0,p.pause-dt);
    const q=Math.min(1,Math.max(0,(1.5-p.pause)/1.32));dir=PI*q*q*(3-2*q);
    if(!p.pause){p.dist=end%L;dir=0}
   }
   p.pace=Math.min(p.pace+dt*1.68,p.pause?0:Math.min(1,sqrt(d*.82)))
  }else if(i<4){p.pace=1
  }else{
   if(p.pause)p.pause=Math.max(0,p.pause-dt);
   else if((p.walk-=dt)<=0){p.pause=2.3+(i<2?1:i%4*.67);p.walk=14+(i<2?5:(i*7)%13)}
   p.pace=Math.max(0,Math.min(1,p.pace+(p.pause?-1:1)*dt*1.8))
  }
  let delta=dt*p.pace*p.speed;
  if(r.straight)delta=Math.min(delta,L*.5-p.dist%(L*.5)-.00001);
  p.dist=(p.dist+delta)%L;
  const [x,z,yaw]=r.point(p.dist,i<4&&i%2?2.08:0);
  const prior=p.model.position;
  if(dt>0)p.cycle=(p.cycle+hypot(prior.x-x,prior.z-z)/((i<4?1.8:1.252)*p.scale))%1;
  p.model.position.set(x,ground.floor(x,z)+.016,z);p.model.rotation.y=yaw+dir;
  p.pose(p.time,p.cycle,p.pace);
 }
 function update(dt=0){
  if(!root.visible||!Number.isFinite(dt))return;
  let remaining=Math.max(0,Math.min(1,dt));
  do{
   const d=Math.min(.06,remaining);
   for(let i=0;i<crowd.length;i++)step(crowd[i],d,i);
   remaining-=d
  }while(remaining>1e-8)
 }
 function toggle(visible){root.visible=!!visible;if(root.visible)update(0)}
 // 进入活动近景时将该组放到可见的起点，离开后仍继续其路线。
 function focus(id){
   const group=id==='trackDay'?[0,1,2,3]:id==='basketDay'?[4]:id==='dorm'?[5,6]:[];
   for(const i of group){
     const p=crowd[i];p.dist=p.route.length*routes[i][1];p.pause=0;p.pace=1;step(p,0,i);
   }
 }
 update(0);window.campusNPC={root,update,toggle,focus};
})();


