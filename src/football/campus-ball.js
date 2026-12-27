// 两种练习共享的三维引导线。使用本地坐标和深度测试，不穿过人物或球门。
// 每条路径由一串小线段绘成，屏幕上的宽度基本恒定。球的运动只由各自物理模块负责。
window.pitchGuides = function (parent) {
  const T = window.THREE, root = new T.Group();
  root.name = '传射线路';
  parent.add(root);
  const ink = {shoot:0xffcf43, pass:0x45f6ff, live:0xfffcec};
  const pens = {};
  const limit = 1000;
  const eye = new T.Vector3(), center = new T.Vector3(), across = new T.Vector3();
  const a = new T.Vector3(), b = new T.Vector3(), view = new T.Vector3();
  const rotation = new T.Quaternion(), inverse = new T.Matrix4();
  for (const [key, color] of Object.entries(ink)) {
    const body = new T.Group();
    body.name = key; root.add(body);
    const geometry = new T.BufferGeometry();
    const buffer = new T.BufferAttribute(new Float32Array(limit * 6 * 3),3);
    buffer.setUsage(T.DynamicDrawUsage);
    geometry.setAttribute('position',buffer);
    const material = new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,
      opacity:.96,depthWrite:false,toneMapped:false});
    const ribbon = new T.Mesh(geometry,material);
    ribbon.frustumCulled = false;
    const tip = new T.Mesh(new T.RingGeometry(.67,1,28),material);
    tip.renderOrder = ribbon.renderOrder = key==='pass'?32:31;
    body.add(ribbon,tip);
    pens[key] = {body,tip,geometry,buffer};
  }
  function hide() {
    for (const p of Object.values(pens)) p.body.visible=false;
  }
  function draw(camera, paths) {
    hide();
    if(!root.visible) return;
    root.updateWorldMatrix(true,false);
    inverse.copy(root.matrixWorld).invert();
    eye.copy(camera.position).applyMatrix4(inverse);
    rotation.setFromRotationMatrix(new T.Matrix4().extractRotation(inverse)).multiply(camera.quaternion);
    const unit = 2*Math.tan(camera.fov*Math.PI/360) / Math.max(1,innerHeight);
    for(const [key,samples] of Object.entries(paths)){
      if(samples.length<2) continue;
      const {body,tip,geometry,buffer}=pens[key];
      let count=0, length=0;
      function vertex(v,t){
        buffer.setXYZ(count++,v.x+t*across.x,v.y+t*across.y,v.z+t*across.z);
      }
      a.fromArray(samples[0]);
      for(let i=1;i<samples.length && count<limit*6;i++){
        b.fromArray(samples[i]);
        const ds=a.distanceTo(b);
        if(ds>1e-5 && (key!=='pass'||(length%1.15)<.71)){
          center.lerpVectors(a,b,.5);
          view.subVectors(eye,center);
          across.subVectors(b,a).cross(view).normalize();
          const width=Math.max(.006,view.length()*unit*(key==='pass'?2.45:1.92));
          vertex(a,width);vertex(a,-width);vertex(b,width);
          vertex(a,-width);vertex(b,-width);vertex(b,width);
        }
        length+=ds;
        a.copy(b);
      }
      if(length<.14)continue;
      geometry.setDrawRange(0,count);
      buffer.needsUpdate=true;
      body.visible=true;
      tip.position.copy(a);
      tip.quaternion.copy(rotation);
      tip.scale.setScalar(a.distanceTo(eye)*unit*6.5);
    }
  }
  hide();
  return {hide,draw,root};
};


// 鼠标按压使用输入时间戳，半速训练和低帧率下仍以真实的 320 ms 为阈值。
window.makeFootHold=function(parent,id,onDrag,onKick,onWake,keys,stick=()=>0){
  const badge=document.createElement('div');
  badge.id=id;badge.className='kickHint';
  badge.innerHTML='<b></b><i><em></em></i><span></span>';
  parent.appendChild(badge);
  const title=badge.querySelector('b'),sub=badge.querySelector('span'),fill=badge.querySelector('em');
  let held=null,enabled=false,linger=0;
  function ready(){
    badge.dataset.action='';
    badge.dataset.foot='';
    badge.dataset.power='';
    badge.dataset.bend='';
    badge.dataset.face='';
    title.textContent='左键左脚  ·  右键右脚';
    sub.textContent='短按传球，长按射门 · A / D 弧线';
  }
  function state(now=performance.now()){
    if(!held)return null;
    const elapsed=Math.max(0,(now-held.start)*.001);
    const kind=elapsed<.32?'pass':'shoot';
    const boost=Math.max(0,Math.min(1,(elapsed-.32)/1.02));
    const axis=+(keys.has('KeyD')||keys.has('ArrowRight'))- +(keys.has('KeyA')||keys.has('ArrowLeft'))+stick();
    if(Math.abs(axis)>.1){held.cut=Math.sign(axis);held.at=now}
    else if(now-held.at>110||keys.has('KeyW')||keys.has('KeyS'))held.cut=0;
    const turn=kind==='pass'?0:held.cut;
    const face=!turn?'正脚背':turn*(held.foot?1:-1)<0?'内脚背':'外脚背';
    const bend=turn*(face==='内脚背'?.42:.29);
    return {kind,boost,foot:held.foot,bend,face};
  }
  function display(shot,done=false){
    const {kind,foot,boost,bend,face}=shot,pass=kind==='pass';
    const percent=pass?100:Math.round(100*(.62+.38*boost));
    const label=foot?'右脚':'左脚';
    badge.dataset.action=kind;badge.dataset.foot=foot?'right':'left';badge.dataset.power=String(percent);
    badge.dataset.bend=String(bend);badge.dataset.face=face;
    title.textContent=label+' · '+(pass?'传球':face+'射门')+'  '+percent+'%';
    sub.textContent=(bend<0?'左弯 · ':bend>0?'右弯 · ':'')+(done?'已出脚':pass?'松开传球，继续按住切换射门':'拖动瞄准，松开射门');
    fill.style.width=percent+'%';
  }
  function draw(){
    const shot=state();
    if(shot)display(shot);
    else if(linger&&performance.now()>=linger){linger=0;ready()}
    return shot;
  }
  function cancel(){held=null;linger=0;ready()}
  function show(active){
    if(active!==enabled){enabled=active;cancel()}
    badge.hidden=!active;
  }
  function begin(e){
    if(!enabled||held||![0,2].includes(e.button))return;
    held={start:e.timeStamp,foot:e.button===2?1:0,button:e.button,id:e.pointerId,x:e.clientX,y:e.clientY,cut:0,at:e.timeStamp};
    draw();onWake();
  }
  function drag(e){
    if(!held||held.id!==e.pointerId)return;
    const mask=held.button===2?2:1;
    if(!(e.buttons&mask)){cancel();onWake();return}
    const dx=e.clientX-held.x,dy=e.clientY-held.y;
    held.x=e.clientX;held.y=e.clientY;
    if(dx||dy){onDrag(dx,dy);onWake()}
  }
  function end(e){
    if(!held||e.pointerId!==held.id)return;
    if(e.button!==held.button){cancel();onWake();return}
    const shot=state(e.timeStamp);
    held=null;linger=performance.now()+760;
    if(onKick(shot)===false)cancel();
    else display(shot,true);
    onWake();
  }
  function active(){return !!held}
  show(false);
  return {show,begin,drag,end,cancel,draw,active};
};


function makeFootball(scene,ground){
  const G=typeof THREE==='undefined'?T:THREE, R=.234, group=new G.Group();
  group.name='课间足球';group.visible=false;scene.add(group);
  // 截角二十面体的十二块黑色五边形与二十块白色六边形，共用一套网格。
  function makeBall(){
    const pts=[],cols=[],normals=[],white=new G.Color('#fffef1'),black=new G.Color('#172332');
    const pent=new Map(),base=new G.IcosahedronGeometry(1,0);
    const src=base.attributes.position;
    function face(poly,col){
      const mid=poly.reduce((q,v)=>q.add(v),new G.Vector3()).normalize();
      for(let i=0;i<poly.length;i++){
        let a=poly[i],b=poly[(i+1)%poly.length];
        if(a.clone().cross(b).dot(mid)<0)[a,b]=[b,a];
        for(const n of [mid,a,b]){
          const r=n===mid?R:R*.964;
          pts.push(n.x*r,n.y*r,n.z*r);normals.push(n.x,n.y,n.z);
          cols.push(col.r,col.g,col.b);
        }
      }
    }
    for(let i=0;i<src.count;i+=3){
      const tri=[0,1,2].map(j=>new G.Vector3().fromBufferAttribute(src,i+j).normalize()),q=[];
      for(let j=0;j<3;j++){
        const a=tri[j],k=a.toArray().join(',');
        if(!pent.has(k))pent.set(k,[]);
        for(const d of [2,1]){
          const v=a.clone().lerp(tri[(j+d)%3],1/3).normalize();
          q.push(v);if(d===1)pent.get(k).push(v);
        }
      }
      face(q,white);
    }
    for(const [key,q] of pent){
      const n=new G.Vector3(...key.split(',').map(Number)),t=n.clone().cross(q[0]).normalize(),b=n.clone().cross(t);
      const angle=v=>Math.atan2(v.dot(b),v.dot(t));
      face(q.sort((a,c)=>angle(a)-angle(c)),black);
    }
    base.dispose();
    const g=new G.BufferGeometry();
    for(const [name,arr] of [['position',pts],['color',cols],['normal',normals]])g.setAttribute(name,new G.Float32BufferAttribute(arr,3));
    const m=new G.Mesh(g,new G.MeshStandardMaterial({vertexColors:true,roughness:.77}));
    m.name='黑白足球';m.castShadow=true;return m;
  }
  const ball=makeBall(),shadow=new G.Mesh(new G.CircleGeometry(.27,20),new G.MeshBasicMaterial({color:0x182c1c,transparent:true,opacity:.35,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;group.add(ball,shadow);
  const axis=new G.Vector3();
  let field=null,goals=0;
  const pos=ball.position;
  function local(u,v){return [field.x+u*field.c-v*field.s,field.z+u*field.s+v*field.c]}
  function target(){return field?[...local(field.length,0),'对面球门']:null}
  function place(){
    const {lift}=live;
    const y=ground.floor(pos.x,pos.z);
    pos.y=y+R+lift;
    shadow.position.set(pos.x,y+.021,pos.z);
    shadow.material.opacity=.42/(1+lift*1.95);
    shadow.scale.setScalar(1+lift*.32);
  }
  function reset(area,keep=false,free=null){
    if(!keep || field?.area!==area)goals=0;
    field=null;resetMotion();
    group.visible=area===1||area===3;
    if(!group.visible)return null;
    const big=area===1,a=(big?104:13)*Math.PI/180;
    field={area,c:Math.cos(a),s:Math.sin(a),x:big?296:622,z:big?336:630,
      length:big?75.5:44,width:big?49.5:22,mouth:big?6.5:4,bar:big?4.35:3.45};

    // 换人重开时先检查球和人的落点。已占用时，沿罚球区横向找空位，仍对准球门。
    const [gx,gz]=local(field.length,0);
    for(let row=0;row<=5;row++){
      for(let lane=0;lane<13;lane++){
        const v=(lane%2?1:-1)*Math.ceil(lane/2)*2.35;
        const [x,z]=local(field.length-(big?30:23)-1.82-row*4.6,v);
        const h=Math.atan2(gx-x,gz-z),bx=x+1.82*Math.sin(h),bz=z+1.82*Math.cos(h);
        if(free&&!free(x,z,bx,bz))continue;
        pos.set(bx,0,bz);ball.quaternion.identity();place();
        return {x,z,h};
      }
    }
    group.visible=false;return null
  }
  // 预览和实踢分别持有一份状态，均调用同一个 120 Hz 积分器。
  // 以下 integrate 的原始步进、门柱碰撞和出界判定由构建脚本从基线注入。
  const TICK=1/120;
  let credit=0, lastKick='';
  const live={pos};
  function resetMotion(){
    Object.assign(live,{ended:'',vx:0,vz:0,vy:0,lift:0,cooldown:0,phase:0,dribble:false,turn:0});
    credit=0;lastKick='';
  }
  function integrate(state,p,kick,angle,preview=false) {
    const pos=state.pos, dt=TICK;
    let {ended,vx,vz,vy,lift,cooldown,phase,dribble,turn}=state;
        const f=field,fx=Math.sin(kick?angle:p.h),fz=Math.cos(kick?angle:p.h),speed=Math.max(0,Math.min(1,p.speed||0));
    const d=Math.hypot(pos.x-p.x,pos.z-p.z);
    let msg='';
    if(kick&&!ended){
      if(d>2.18||lift>.65||cooldown>0)msg='far';
      else{

        const pass=(kick.kind||kick)==='pass',boost=kick.boost||0;
        const power=pass?14.6+speed*2.2:(26.8+speed*4.8)*(1+boost*(.38/.62));
        turn=pass?0:(kick.bend||0)*.66;
        vx=power*fx;vz=power*fz;vy=pass?0:5.25+speed*.7+3.2*boost;
        cooldown=.34;dribble=false;msg='kick';
      }
    }

    const n=Math.max(1,Math.ceil(dt*100)),h=dt/n;
    for(let k=0;k<n;k++){
      const x=pos.x,z=pos.z;
      cooldown=Math.max(0,cooldown-h);
      const dist=Math.hypot(x-p.x,z-p.z);
      if(!ended&&cooldown<=0&&lift<.11&&speed>.025&&dist<(dribble?2.72:1.87)){
        turn=0;dribble=true;phase+=h*(7+speed*6);
        const reach=1.07+.21*speed+.115*Math.sin(phase),gain=1-Math.exp(-23*h);
        pos.x+=(p.x+fx*reach-x)*gain;pos.z+=(p.z+fz*reach-z)*gain;
        vx=fx*speed*2.4;vz=fz*speed*2.4;vy=lift=0;
      }else{
        dribble=false;
        const v=Math.hypot(vx,vz);

        // 简化的横向转向率。D 为画面右侧，沿 +Z 前进时向 -X 转弯。
        if(turn&&!ended){
          const theta=turn*h,c=Math.cos(theta),s=Math.sin(theta),x=vx;
          vx=x*c-vz*s;vz=x*s+vz*c;
          turn*=Math.exp(-(lift>0||vy>0?.49:2.25)*h);
        }
        const loss=ended?Math.exp(-17*h):lift>0||vy>0?Math.exp(-.18*h):v>0?Math.max(0,1-7.8*h/v):0;
        vx*=loss;vz*=loss;pos.x+=vx*h;pos.z+=vz*h;
        if(lift>0||vy>0){
          vy-=17.2*h;lift+=vy*h;
          if(lift<=0){lift=0;vy=vy< -1.26?-vy*.34:0}
        }
      }
      let u=(pos.x-f.x)*f.c+(pos.z-f.z)*f.s,v=(pos.z-f.z)*f.c-(pos.x-f.x)*f.s;
      // 前柱投影。碰柱的球按碰撞法向反弹，整球越过球门线才计分。
      if(!ended && Math.abs(Math.abs(u)-f.length)<.55 && lift<f.bar){
        const du=u-Math.sign(u)*f.length,dv=v-Math.sign(v||1)*f.mouth,r=Math.hypot(du,dv);
        if(r<R+.23&&r>.00001){
          const nx=(du*f.c-dv*f.s)/r,nz=(du*f.s+dv*f.c)/r,rel=Math.min(0,vx*nx+vz*nz);
          pos.x+=nx*(R+.23-r);pos.z+=nz*(R+.23-r);
          vx-=1.63*rel*nx;vz-=1.63*rel*nz;cooldown=.22;dribble=false;
          u=(pos.x-f.x)*f.c+(pos.z-f.z)*f.s;v=(pos.z-f.z)*f.c-(pos.x-f.x)*f.s;
        }
      }
      const dx=pos.x-x,dz=pos.z-z,travel=Math.hypot(dx,dz);
      if(!preview&&travel>1e-7)ball.rotateOnWorldAxis(axis.set(dz/travel,0,-dx/travel),travel/R);
      if(!ended&&(Math.abs(u)>f.length+R||Math.abs(v)>f.width+R)){
        const goal=u>f.length+R&&Math.abs(v)+R<f.mouth-.2&&lift+2*R<f.bar;
        if(goal&&!preview)goals++;
        ended=msg=goal?'goal':'out';dribble=false;
      }
    }

    Object.assign(state,{ended,vx,vz,vy,lift,cooldown,phase,dribble,turn});
    return msg;
  }
  function step(dt,p,kick,angle=p.h) {
    if(!field||!group.visible) return '';
    if(kick?.kind){p={...p,speed:kick.speed??p.speed};angle=kick.angle??angle}
    credit+=Math.min(.16,Math.max(0,dt));
    let message='';
    // 有输入时在本帧立即出脚，并从下一帧扣除不足的一步。
    while (kick||credit>=TICK-1e-9) {
      const event=integrate(live,p,kick,angle);
      if(event==='kick')lastKick=(kick.kind||kick)==='pass'?'pass':'shoot';
      if(event)message=event;
      kick=false;credit-=TICK;
    }
    place();return message;
  }
  function forecast(p,angle,kind) {
    const state={...live,pos:pos.clone()};
    const points=[[pos.x,pos.y,pos.z]];
    const absent={x:1e6,z:1e6,h:angle,speed:0};
    for(let i=0;i<600;i++){
      const result=integrate(state,i===0&&kind?p:absent,i===0&&kind,angle,true);
      if(result==='far')return [];
      const {x,z}=state.pos,stop=state.ended||
        (state.lift===0&&Math.hypot(state.vx,state.vz,state.vy)<.05);
      if(i%2===0||stop)points.push([x,ground.floor(x,z)+R+state.lift,z]);
      if(stop) break;
    }
    return points;
  }
  function ready(p){
    return group.visible&&field&&!live.ended&&Math.hypot(pos.x-p.x,pos.z-p.z)<=2.18 && live.lift<=.65 && live.cooldown<=0;
  }
  function paths(p,angle,selected) {
    if(!group.visible||!field||live.ended)return {};
    if(ready(p)){
      if(selected)return {[selected.kind]:forecast(p,angle,selected)};
      return {shoot:forecast(p,angle,'shoot'),pass:forecast(p,angle,'pass')};
    }
    if(Math.hypot(live.vx,live.vy,live.vz)>.05)
      return {[lastKick||'live']:forecast(p,angle,false)};
    return {};
  }
  return {group,reset,step,target,score:()=>goals,ball,paths,ready};


}

;

// 八方向寻路。用与键盘行走相同的墙边、地面高度和人物半径检验路径。
