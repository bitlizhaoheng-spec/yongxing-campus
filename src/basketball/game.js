;
// One shared ball. Commands operate on a player object, never on the HUD's slot number.
// This module has no camera, DOM, network or real-time clock dependency.
function makeCourtGame(physics, players, notify=()=>{}){
 const {sin,cos,hypot,atan2,PI}=Math, rad=14*PI/180, c=cos(rad),s=sin(rad);
 const {hoops,floor,radius}=physics;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const facing=(a,b)=>atan2(b.x-a.x,b.z-a.z);
 const stats=new Map(players.map(p=>[p,{attempts:0,made:0,steals:0}]));
 const state=new Map(players.map(p=>[p,{cool:0,reach:0,follow:0,side:0,lift:0}]));
 const height=p=>p.model?.root.userData.sport?.height/1.77||p.model?.root.scale.x||1;
 const drop=p=>.60*(p.basketLow||0);
 const reachHeight=p=>(3.25-drop(p))*height(p);
 const shotHand=(p,a)=>pos(p,(.075+.14*a.side)*height(p),(2.86+.07*a.lift-drop(p))*height(p),.54*height(p));
 const world=(u,v)=>({x:399+c*u-s*v,z:507+s*u+c*v});
 const local=({x,z})=>({u:(x-399)*c+(z-507)*s,v:(z-507)*c-(x-399)*s});
 const inside=(p,w=51,l=32)=>{const {u,v}=local(p);return Math.abs(u)<w&&Math.abs(v)<l};
 const nearest=p=>hoops.reduce((a,b)=>distance(p,a)<distance(p,b)?a:b);
 const pos=(p,side,y,forward)=>({x:p.x+sin(p.h)*forward-cos(p.h)*side,
   y:p.y+.012+(p.air||0)+y,z:p.z+cos(p.h)*forward+sin(p.h)*side});
 let owner=null,ball,aim=null,flight=null,bounce=null,protectedFor=0,settled=true,preview=null;
 let control=null;
 const statsFor=p=>stats.get(p);
 function reset(where){
   owner=aim=flight=preview=bounce=control=null;protectedFor=0;settled=true;
   ball={x:where.x,z:where.z,y:floor+radius,vx:0,vy:0,vz:0};
   for(const v of state.values())v.cool=v.reach=v.follow=v.palm=0;
 }
 function start(p){
   for(const a of stats.values())a.attempts=a.made=a.steals=0;
   reset(pos(p,.57,0,1.16));
 }
 const windowFor=p=>physics.beatWindow(ball,p,height(p));
 function handle(p,hand,cancel=false){
   if(owner!==p||aim||![-1,0,1].includes(hand))return false;
   if(hand){
     if(!control?.held||control.hand!==hand)control={hand,held:true,pending:true};
   }else if(cancel||!control?.pending)control=null;
   else control.held=false; // A quick click requests just the first contact.
   return true;
 }
 function guideDribble(dt){
   const a=state.get(owner);
   settled=false;
   if(!physics.guideHand(ball,owner,height(owner),control.hand,dt,a.palm<=0))return;
   a.palm=.40;
   bounce={hand:control.hand,phase:0};
   control.pending=false;
   if(!control.held)control=null;
 }
 function dribble(p,hand){
   if(owner!==p||aim||(hand!==1&&hand!==-1))return false;
   const a=state.get(p);
   if(a.palm>0)return false;
   a.palm=.18;
   if(!physics.pushBall(ball,p,height(p),hand)){
     notify('missHand',p);return false;
   }
   bounce={hand,phase:0};settled=false;
   return true;
 }
 function updateHeld(){
   if(!owner||!aim)return;
   owner.h=aim.heading;
   Object.assign(ball,shotHand(owner,aim),{vx:0,vy:0,vz:0,live:false});
   aim.hoop=physics.sight(ball,aim.heading).hoop;
 }
 function acquire(p,kind){
   const old=owner||flight?.from;
   owner=p;flight=aim=preview=bounce=control=null;protectedFor=.52;settled=false;
   const a=state.get(p);a.follow=a.reach=a.palm=0;
   if(kind==='steal'||kind==='intercept')stats.get(p).steals++;
   const h=height(p);
   physics.gather(ball,p,h,pos(p,0,0,.78*h));notify(kind,p,old);
 }
 function canTouch(p){
   const h=height(p),y=ball.y-p.y-(p.air||0);
   if(p===owner||!inside(p)||p.y>floor+.65||y<-.08||y>reachHeight(p))return false;
   if(owner&&protectedFor>0)return false;
   if(flight&&flight.from===p&&flight.age<.35)return false;
   const reach=owner?1.52:flight?1.57:1.95;
   if(distance(p,ball)>reach*h)return false;
   // A defender cannot take the ball straight through the carrier's back.
   return !owner||distance(p,owner)<.82||distance(p,ball)<distance(p,owner)+.26;
 }
 function touch(p){
   if(!canTouch(p))return false;
   const type=owner?'steal':flight?.type==='pass'&&flight.to!==p&&flight.from!==p?'intercept':
     flight?.type==='shot'&&!flight.bounced&&!ball.scored&&flight.from!==p?'intercept':
     flight?.to===p?'catch':'pickup';
   acquire(p,type);return true;
 }
 function reach(p){
   const a=state.get(p);
   if(owner===p||a.cool>0||!inside(p))return false;
   a.cool=.56;a.reach=.38;
   if((owner||flight)&&distance(p,ball)<3.6)p.h=facing(p,ball);
   return touch(p);
 }
 function beginAim(p,heading=p.h){
   if(owner!==p||aim||!Number.isFinite(heading))return false;
   control=bounce=null;aim={};physics.setAim(aim,heading,0);
   updateHeld();preview=null;return true;
 }
 function adjust(p,heading,power,side=0){
   if(owner!==p||!aim||!physics.setAim(aim,heading,power,side))return false;
   updateHeld();preview=null;return true;
 }
 function predict(){
   if(!aim)return null;
   return preview=physics.guide(owner,ball,aim,preview);
 }
 function cancel(p){
   if(owner!==p||!aim)return false;
   aim=preview=null;physics.gather(ball,p,height(p),null,true);return true;
 }
 function release(p){
   if(owner!==p||!aim)return false;
   updateHeld();
   const {side,lift}=physics.shotAim(p,ball,aim);
   ball=physics.launch(ball,aim.hoop,side,lift,aim.power,aim.heading);
   Object.assign(state.get(p),{follow:.47,side:aim.side,lift:aim.lift});
   flight={type:'shot',from:p,age:0,hoop:aim.hoop,bounced:false};
   stats.get(p).attempts++;owner=aim=preview=null;settled=false;
   notify('shoot',p);return true;
 }
 function receiver(p,exclude){
   let best=null,score=Infinity;
   for(const q of players){
     if(q===p||q===exclude||!inside(q)||q.y>floor+.65)continue;
     const d=distance(p,q);if(d<1.75||d>25)continue;
     const rank=d*.065+1.55*(1-cos(p.h-facing(p,q)));
     if(rank<score){score=rank;best=q}
   }
   return best;
 }
 function pass(p,to){
   if(owner!==p||!state.has(to)||to===p||!inside(to)||distance(p,to)>25)return false;
   const h=height(p),d=distance(p,to),t=clamp(d/15,.32,1.45);
   p.h=facing(p,to);
   const start=pos(p,0,(2.03-drop(p))*h,.76*h);
   ball={...start,vx:(to.x-start.x)/t,vz:(to.z-start.z)/t,
     vy:(to.y+(to.air||0)+(1.83-drop(to))*height(to)-start.y)/t+.5*9.81*1.75*t};
   flight={type:'pass',from:p,to,age:0,bounced:false};
   Object.assign(state.get(p),{follow:.31,side:0,lift:-1});
   owner=aim=preview=bounce=control=null;settled=false;notify('pass',p,to);return true;
 }
 function tick(dt){
   protectedFor=Math.max(0,protectedFor-dt);
   if(owner&&aim){
     if(!inside(owner)||owner.y>floor+.65){
       reset(world(-33,-12));notify('out');return;
     }
     updateHeld();
   }else if(!settled){
     if(bounce&&(bounce.phase+=dt/.32)>=1)bounce=null;
     if(flight)flight.age+=dt;
     const e=physics.step(ball,dt);
     if(e.goal&&flight?.type==='shot'){
       stats.get(flight.from).made++;notify('goal',flight.from,e.goal);
     }
     if(e.hit){
       if(flight)flight.bounced=true;
       if(e.hit==='floor'&&flight?.type==='shot'&&!ball.scored){
         notify('miss',flight.from);flight=null;
       }
       if(e.hit==='floor'&&flight?.type==='pass')flight=null;
     }
     if(e.rest){settled=true;flight=null}
     if(owner&&control&&inside(owner)&&distance(owner,ball)<=1.85*height(owner))guideDribble(dt);
     if(owner&&(settled||!inside(owner)||distance(owner,ball)>1.85*height(owner))){
       const previous=owner;
       owner=bounce=control=null;protectedFor=0;
       notify('loose',previous);
     }
     if(!inside(ball,51.5,32.7)){
       const {u,v}=local(ball);reset(world(clamp(u,-48,48),clamp(v,-29,29)));notify('out');
     }
   }
   // Active steals have priority over an automatic catch by the intended receiver.
   for(const [p,a] of state){
     if(a.cool>0)a.cool=Math.max(0,a.cool-dt);
     if(a.palm>0)a.palm=Math.max(0,a.palm-dt);
     if(a.follow>0)a.follow=Math.max(0,a.follow-dt);
     if(a.reach>0){a.reach=Math.max(0,a.reach-dt);touch(p)}
   }
   if(flight?.type==='pass'&&distance(flight.to,ball)<.82&&flight.age>.12)touch(flight.to);
 }
 function arm(p,paint){
   const a=state.get(p);
   if(p===owner)paint(p,aim?'aim':bounce?'dribble':'reach',ball,aim?.side??bounce?.hand,aim?.lift,
     aim?1:bounce?Math.min(1,(1-bounce.phase)*4):.45);
   else if(a?.reach)paint(p,'reach',ball,0,0,Math.min(1,a.reach*12));
   else if(a?.follow){
     const h=height(p);
     paint(p,'follow',pos(p,(.07+.24*a.side)*h,(3.17+.15*a.lift-drop(p))*h,.67*h),
       a.side,a.lift,Math.min(1,a.follow*4));
   }else paint(p,'');
 }
 reset(world(-33,-12));
 return {start,reset,world,local,inside,distance,facing,nearest,pos,statsFor,canTouch,reach,
   beginAim,adjust,cancel,release,predict,pass,receiver,tick,arm,shotHand,reachHeight,drop,windowFor,dribble,handle,
   get bounce(){return bounce},
   get owner(){return owner},get aim(){return aim},get ball(){return ball},get flight(){return flight},
   get settled(){return settled},get protectedFor(){return protectedFor}};
}
;
