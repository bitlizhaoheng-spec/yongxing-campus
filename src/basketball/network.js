;
// Room snapshots are authoritative. Only the local aiming guide is predicted.
// No client assigns a winner, advances a loose ball or awards a point.
function makeNetworkCourt(physics,roster,notice){
 const base=makeCourtGame(physics,roster);
 const send=(act,data={})=>roomSession?.basket(act,data);
 const ball={x:0,y:0,z:0,vx:0,vy:0,vz:0};
 const online=new Set(),arms=new Set();
 let state=null,owner=null,flight=null,aim=null,guide=null,preferred=null,joined=false;
 let confirmed=false,lastEvent=-1,lastAdjust=0,dirty=false,report=false;
 let origin=null,at=0;
 const mine=()=>owner===current();
 function statsFor(p){
   const [made,attempts,steals]=state?.stats?.[p.i]||[0,0,0];
   return {made,attempts,steals};
 }
 function hand(){
   const p=current();
   p.h=aim.heading;
   Object.assign(ball,base.shotHand(p,aim));
   aim.hoop=physics.sight(ball,aim.heading).hoop;
 }
 function resetAim(){
   aim=guide=null;dirty=false;
 }
 function update(frame){
   if(!frame)return;
   state=frame;
   online.clear();for(const i of frame.members)online.add(i);
   for(const p of roster)if(p!==current())p.basketLow=frame.low?.[p.i]||0;
   if(joined&&online.has(current().i))confirmed=true;
   const old=owner;
   owner=roster[frame.owner]||null;
   if(owner!==old){preferred=null;resetAim()}
   const f=frame.flight;
   flight=f?{...f,from:roster[f.from],to:roster[f.to],hoop:physics.hoops[f.hoop]}:null;
   if(!mine()||!joined)resetAim();
   const [x,y,z,vx,vy,vz]=frame.ball;
   // Interpolate between network samples to draw passes and rebounds smoothly.
   // Never interpolate between two different owners or across a reset.
   origin=owner===old&&!owner&&Math.hypot(x-ball.x,z-ball.z,y-ball.y)<2.8?
     {x:ball.x,y:ball.y,z:ball.z}:null;
   at=performance.now();
   Object.assign(ball,{x,y,z,vx,vy,vz});
   if(aim)hand();
   const [n,kind,id]=frame.event;
   if(joined&&n>lastEvent&&lastEvent>=0&&kind&&id!=null){
     if(['goal','steal','intercept','catch','miss','loose','missHand'].includes(kind))
       notice(kind,roster[id],flight?.hoop||base.nearest(ball));
   }
   lastEvent=n;
   if(joined&&confirmed&&!online.has(current().i))return 'removed';
 }
 function sendAdjust(){
   if(!aim||!dirty||performance.now()-lastAdjust<88)return;
   if(send('adjust',{side:aim.side,lift:aim.lift,heading:aim.heading})){
     lastAdjust=performance.now();dirty=false;
   }
 }
 function tick(){
   if(aim){hand();sendAdjust();return}
   if(!state)return;
   if(origin){
     const f=clamp((performance.now()-at)/62.5,0,1);
     ball.x=origin.x+(state.ball[0]-origin.x)*f;
     ball.y=origin.y+(state.ball[1]-origin.y)*f;
     ball.z=origin.z+(state.ball[2]-origin.z)*f;
   }
   if(owner&&!state.aim){
     // Render from the ball's own last sample, never from the runner's position.
     // Cap the extrapolation to one server update; possession stays authoritative.
     const [x,y,z,vx,vy,vz]=state.ball;
     Object.assign(ball,{x,y,z,vx,vy,vz,live:true,carry:0});
     physics.step(ball,clamp((performance.now()-at)/1000,0,.0625));
   }
 }
 function start(p){
   // The first visitor goes to the free-throw area. Late arrivals leave the
   // existing play intact. Only the arriving player's own transform is set.
   const slots=[[0,0],[1.35,-.8],[-4.9,-4.4],[5.95,-5.25],[-6,1.88],[5.5,2.6],[-2.9,-8.55]];
   // Seat-specific first choices avoid stacking when several users join in the
   // same server tick. A lone occupant can always start next to the ball.
   const offset=online.size||roster.some(q=>q!==p&&q.model.root.visible)?p.i:0;
   let spot;
   for(const [u,v] of slots.slice(offset).concat(slots.slice(0,offset))){
     spot=base.world(-33+u,-13.6+v);
     if(![...online].some(i=>base.distance(roster[i],spot)<1.2))break;
   }
   yaw=pi-14*pi/180;
   placePerson(p,spot.x,spot.z,yaw,2);
   p.duelPose=null;preferred=null;report=false;confirmed=false;resetAim();
   joined=!!send('join');return joined;
 }
 function leave(){
   if(joined)send('leave');
   joined=confirmed=report=false;preferred=null;resetAim();
 }
 function disconnect(){
   joined=confirmed=report=false;preferred=null;resetAim();
   state=owner=flight=origin=null;online.clear();lastEvent=-1;
   for(const p of roster)p.basketLow=0;
   for(const p of arms)basketballPose(p,'');
   arms.clear();
 }
 function arm(p,paint){
   if(p.sport)return;
   if(!online.has(p.i)&&!arms.has(p))return;
   const a=mine()?aim:state?.aim;
   if(p===owner){
     const beat=state?.bounce;
     paint(p,a?'aim':beat?'dribble':'reach',ball,a?.side??beat?.hand,a?.lift,
       a?1:beat?Math.min(1,(1-beat.phase)*4):.45);arms.add(p);
   }else if(state?.reach?.includes(p.i)){
     paint(p,'reach',ball,0,0);arms.add(p);
   }else if(state?.follow?.includes(p.i)){
     const h=p.model.root.scale.x;paint(p,'follow',base.pos(p,.07*h,(3.17-base.drop(p))*h,.67*h),0,0);arms.add(p);
   }else if(arms.delete(p))paint(p,'');
 }
 function beginAim(p,heading=p.h){
   if(!mine()||aim||!Number.isFinite(heading))return false;
   aim={};physics.setAim(aim,heading,0);
   hand();
   if(!send('aim',{side:aim.side,lift:aim.lift,heading:aim.heading})){resetAim();return false}
   return true;
 }
 function adjust(p,heading,power,side=0){
   if(!aim||!mine()||!physics.setAim(aim,heading,power,side))return false;
   hand();guide=null;dirty=true;sendAdjust();
   return true;
 }
 function predict(){
   if(!aim||!mine())return null;
   return guide=physics.guide(current(),ball,aim,guide);
 }
 function release(){
   if(!mine()||!aim)return;
   // The room publishes the latest normalized speed just before this command.
   if(send('shoot',{side:aim.side,lift:aim.lift,heading:aim.heading,power:aim.power,
     travel:current().basketTravel??aim.heading}))resetAim();
 }
 function cancel(){
   if(!aim)return false;
   resetAim();send('cancel');return true;
 }
 function eligible(p,q){
   return !!q&&p!==q&&online.has(q.i)&&base.distance(p,q)<=25;
 }
 function receiver(p){
   if(eligible(p,preferred))return preferred;
   let best=null,score=Infinity;
   for(const i of online){
     const q=roster[i];if(!eligible(p,q))continue;
     const rank=base.distance(p,q)*.065+1.55*(1-cos(p.h-base.facing(p,q)));
     if(rank<score){score=rank;best=q}
   }
   return best;
 }
 function pass(p,q){
   if(!eligible(p,q))return false;
   p.h=base.facing(p,q);
   return send('pass',{to:q.i});
 }
 function select(i){
   const p=current(),q=roster[i];
   if(!q||p===q)return;
   if(!online.has(i)){hud.toast('这位同学还没上场');return}
   if(!aim)yaw=base.facing(p,q);
   if(mine()&&eligible(p,q)){preferred=q;hud.toast('传球目标 · '+names[i])}
   else hud.toast(names[i]+' · 距你约 '+Math.round(base.distance(p,q)/1.75)+' 米');
 }
 function find(){
   const p=current();
   yaw=base.facing(p,ball);
   if(owner)hud.toast('球在'+names[owner.i]+'手里');
   else if(flight||Math.hypot(ball.vx,ball.vy,ball.vz)>.05)hud.toast('球还在动，跑过去接球');
   else send('find');
 }
 function scoreboard(){
   return [...online].sort((a,b)=>a-b).map(i=>{
     const a=statsFor(roster[i]);return [names[i],a.made+' / '+a.attempts,String(a.steals)];
   });
 }
 return {world:base.world,local:base.local,inside:base.inside,nearest:base.nearest,distance:base.distance,
   facing:base.facing,pos:base.pos,start,leave,select,find,update,tick,disconnect,arm,statsFor,receiver,scoreboard,
   beginAim,adjust,cancel,release,predict,pass,
   handle:(p,hand,cancel=false)=>mine()&&!aim&&send('handle',cancel?{hand,cancel:true}:{hand}),
   dribble:(p,hand)=>mine()&&!aim&&send('bounce',{hand,travel:p.basketTravel??atan2(sin(p.h),cos(p.h))}),
   get bounce(){return state?.bounce},
   reach:()=>send('reach'),canTouch:p=>base.distance(p,ball)<(owner?1.52:1.95)*p.model.root.scale.x&&ball.y<p.y+p.air+base.reachHeight(p),
   get owner(){return owner},get ball(){return ball},get aim(){return aim},get flight(){return flight},
   get settled(){return !owner&&!flight&&hypot(ball.vx,ball.vy,ball.vz)<.05},
   get count(){return online.size},get report(){return report},toggle:()=>report=!report};
}
;
