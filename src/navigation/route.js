function plan(x,z,id=-1){
 const p=current(),f=window.floorLink;
 const inRoom=f.inside(p.x,p.z),radio=id===radioPath.id,onStage=radioPath.inside(p.x,p.z);
 if(id<0&&(inRoom||onStage||radioPath.inside(x,z)))return;
 if(x<44||x>872||z<85||z>865)return;
 let lead=[],tail=[],a=p.x,b=p.z;
 if(radio&&onStage){
  route=radioPath.stairs(a,b,true);
 }else if(inRoom&&schoolStop(id)){
  route=f.route(a,b,id);
 }else{
  if(inRoom){
   lead=f.route(a,b,8);[a,b]=f.exit;
  }
  if(onStage){
   lead=radioPath.stairs(a,b,false);[a,b]=lead.at(-1);
   // 从中场穿到东侧过街口，避开大步长寻路在北梯与跑道间的死角。
   if(schoolStop(id)){
    const cross=pathing.find(a,b,311,333);
    if(cross.length){lead.push(...cross);[a,b]=lead.at(-1)}
   }
  }
  if(radio){
   tail=radioPath.stairs(a,b,true);[x,z]=tail.shift();
  }else if(schoolStop(id)&&id!==8){
   [x,z]=f.exit;tail=f.route(x,z,id);
  }
  if(radio){
   route=pathing.find(a,b,x,z);
   if(!route.length)route=pathing.find(a,b,x,z,1.25);
  }else if(schoolStop(id)&&hypot(a-x,b-z)>18){
    let q=[];
    for(const step of [2.05,2.35,2.75]){
      q=pathing.find(a,b,412,329,step);
      if(q.length)break;
    }
    const last=q.length?pathing.find(...q.at(-1),x,z,.62):[];
    route=last.length?q.concat(last):pathing.find(a,b,x,z);
  }else route=pathing.find(a,b,x,z,schoolStop(id)?.62:2.05);
  if(route.length)route=lead.concat(route,tail);
 }
 walkingTo=id;stuck=0;
 if(!route.length)hud.toast('这里有遮挡，请点附近的空地');
 else if(id>=0)hud.toast('前往'+places[id][2]+' · 方向键可接管');
 routeUI();wake()
}
function faceRadio(p){
 area=p.region=1;p.h=p.look=yaw=radioPath.yaw;tilt=.26;radius=8.55;
 quest.point(goal());el('pupilToast').hidden=true;
}
function visit(id,quick=false){
 if(campusMatch.game)campusMatch.leave();
 if(!api.active)action('enter');
 if(soccer)stopBall();
 if(photo)follow();
 clearInput();cancelRoute();standDown();
 const p=current(),f=window.floorLink;
 if(id===radioPath.id){
  el('pPlace').value=String(id);
  if(quick){
   [p.x,p.z]=radioPath.point;p.y=ground.floor(p.x,p.z);
   p.vy=p.air=p.speed=0;faceRadio(p);pose(p);matchUI();
  }else plan(...radioPath.point,id);
  paint();wake();return;
 }
 if(quick){
   [p.x,p.z]=f.exit;p.y=ground.floor(p.x,p.z);
   p.vy=p.air=p.speed=0;p.h=yaw=pi*167/180;tilt=.17;pose(p);
 }
 el('pPlace').value=String(id);
 const [x,z]=schoolStop(id)?f.dest(id):places[id];
 plan(x,z,id);
 paint();wake();
}


el('pRoute').onclick=()=>{if(route.length)cancelRoute();else{let id=+el('pPlace').value;plan(places[id][0],places[id][1],id)}};
el('pFollow').onclick=()=>{
 if(together){standDown();wake();return}
 const p=current();
 if(window.onSchoolLevel?.(p.x,p.z)){hud.toast('到室外后可以结伴走');return}
 together=true;trail=[[p.x,p.z]];
 for(const q of people){q.path=[];q.wait=0}
 routeUI();hud.toast('同伴会跟着你走');wake()
};
function steer(p,dx,dz,dt,dist){
 const diff=atan2(dx,dz)-p.h;
 p.h+=atan2(sin(diff),cos(diff))*(1-Math.exp(-dt*16));
 const k=clamp(dist/(7.35*dt),0,1),v=clamp((k-.32)/.68,0,1);
 p.speed+=(k-p.speed)*(1-Math.exp(-dt*14));p.phase+=dist*2*pi/(2.06+1.32*v*v*(3-2*v));
 p.y=ground.floor(p.x,p.z)
}
function friends(dt){
 if(!together)return;
 const p=current();
 if(window.onSchoolLevel?.(p.x,p.z)){standDown();return}
 if(!trail.length||hypot(p.x-trail[0][0],p.z-trail[0][1])>.48)trail.unshift([p.x,p.z]);
 if(trail.length>42)trail.length=42;
 let j=0;
 for(const q of people){
  if(q===p||window.onSchoolLevel?.(q.x,q.z))continue;j++;
  const [tx,tz]=trail[Math.min(trail.length-1,j*3)];
  let spacing=trail.length<j*3+1?1+j*.56:.16;
  if(hypot(tx-q.x,tz-q.z)<=spacing){q.speed*=Math.exp(-dt*17);continue}
  q.wait-=dt;
  if(q.wait<=0){
   if(pathing.clear(q.x,q.z,tx,tz))q.path=[];
   else if(!q.path?.length)q.path=pathing.find(q.x,q.z,tx,tz);
   q.wait=.58+j*.08;
  }
  const [u,v]=q.path?.[0]||[tx,tz],dx=u-q.x,dz=v-q.z,d=hypot(dx,dz);
  if(d<.15){q.path?.shift();continue}
  let stride=Math.min(d,dt*clamp(7.35*p.speed+d*2.5,2.25,8.8));
  const [x,z]=ground.move(q.x,q.z,dx*stride/d,dz*stride/d),dist=hypot(x-q.x,z-q.z);
  if(window.onSchoolLevel?.(x,z)){q.speed=0;continue}
  q.x=x;q.z=z;steer(q,dx,dz,dt,dist);
 }
}
function walkClick(e){
 if(photo||soccer||window.onSchoolLevel?.(current().x,current().z))return;
 const bb=canvas.getBoundingClientRect(),ray=new T.Raycaster();
 ray.setFromCamera(new T.Vector2((e.clientX-bb.left)*2/bb.width-1,1-(e.clientY-bb.top)*2/bb.height),gc);
 const u=ray.ray.direction,v=ray.ray.origin;
 if(u.y>-.034)return;
 let d=(.85-v.y)/u.y;
 d=(ground.floor(v.x+u.x*d,v.z+u.z*d)-v.y)/u.y;
 if(d>0&&d<155)plan(v.x+u.x*d,v.z+u.z*d)
}


