// Ordinary after-school routines. Paths are in the same world as the tour.
function makeAfterClass({person,ground,cloth,ink,quad}){
 const {sin,cos,hypot,atan2,PI}=Math,unit=1.75,turn=14*PI/180;
 const root=new T.Group(),landing=new T.Group(),hall=new T.Group(),court=new T.Group();
 root.name='课后 · 楼下、外廊与球场';scene.add(root);root.add(landing,hall,court);
 const stage={wait:landing,books:hall,game:court};
 const {smoothstep:s,lerp}=T.MathUtils;
 const cue=(t,a,b,r)=>s(t,a,a+r)*(1-s(t,b-r,b));
 const out=(u,v)=>floorLink.world(u,v),courtAt=(x,z)=>move(399,507,-33+x,z,14);
 const vec=(x,y,z)=>new T.Vector3(x,y,z);
 const eyes={
    wait:[out(19.69,9.69),out(15.89,11.2),3.63,2.31,42],
    books:[out(5.16,4.42),out(5.66,.42),8.96,8.33,43],
    game:[courtAt(11.34,-8.45),courtAt(.46,-18.68),4.34,3.74,46]
 };
 const times={wait:0,books:0,game:0};
 let built=false,active=true;
 function pupil(group,i,name,role=''){
   const p=person(i,-1,role);
   group.add(p.model);p.model.name=name;
   p.phase=i*.29;p.seed=i*.719;
   const shadow=p.contact=new T.Mesh(quad,ink);shadow.position.y=.014;shadow.scale.set(.57,1,.56);p.model.add(shadow);
   return p;
 }
 function place(p,where,angle,t,dt,side=0,talk=0,listen=0){
   const [x,z]=where,m=p.model,q=m.position;
   m.visible=view.id!=='journey'||hypot(x-pc.position.x,z-pc.position.z)>1.32||Math.abs(q.y-pc.position.y)>4.2;
   const d=hypot(x-q.x,z-q.z);
   const speed=dt>0&&d<1?Math.min(1,d/(dt*1.49)):0;
   if(dt>0&&d<1)p.phase=(p.phase+d/(p.stride*p.scale))%1;
   q.set(x,ground.floor(x,z)+.014,z);m.rotation.y=angle;
   p.pose(t+p.seed,p.phase,speed,side,talk,listen);
 }
 // A greeting travels from the shoulder into a loose wrist, then settles.
 function wave(p,t,amount,side){
   const {arm,elbow,wrist}=p.limbs[side>0?1:0];
   arm.rotation.x=lerp(arm.rotation.x,-.58,amount);
   arm.rotation.z=lerp(arm.rotation.z,side*1.2,amount);
   elbow.rotation.x=lerp(elbow.rotation.x,-2.17,amount);
   elbow.rotation.z=side*.36*amount;
   wrist.rotation.z=side*(.13+.33*sin(13*t))*amount;
   wrist.rotation.x=-.23*amount;
 }
 let waiting,friend,courier,stack,team,ball,spot;
 function build(){
   if(built)return;
   built=true;
   waiting=pupil(landing,7,'树荫下等同学');
   friend=pupil(landing,5,'刚下楼的同学');
   courier=pupil(hall,9,'课代表 · 送作业','books');
   courier.model.material=studentSurface(cloth.clone(),.29);
   stack=new T.Group();courier.model.add(stack);stack.name='作业本 · 九册';
   const block=new T.BoxGeometry(.298,.012,.213),cover=new T.BoxGeometry(.302,.002,.216);
   const paper=new T.MeshStandardMaterial({color:0xefe5cd,emissive:0x3c3627});
   const shades=[0x668f89,0x6a88ab,0xc5a474,0x995757].map(color=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.21}));
   for(let i=0;i<9;i++){
     const book=new T.Mesh(block,paper);
     book.position.set(.008*sin(i*5),.014*i,.005*cos(i));book.rotation.y=.079*sin(i*8);
     const top=new T.Mesh(cover,shades[i%4]);top.position.y=.007;book.add(top);stack.add(book);
   }
   team=[8,11,6].map((i,k)=>pupil(court,i,['接球跳投','篮下接应','弧顶传球'][k],'sport'));
   ball=new T.Mesh(new T.SphereGeometry(.208,28,20),new T.MeshStandardMaterial({color:0xbc5223,roughness:.74}));
   ball.name='放学 · 篮球';court.add(ball);
   const seam=new T.TorusGeometry(.208,.005,5,38),rubber=new T.MeshBasicMaterial({color:0x352523});
   for(let k=0;k<3;k++){
     const stripe=new T.Mesh(seam,rubber);
     stripe.rotation.set(k===0?PI/2:0,k===1?PI/2:0,0);ball.add(stripe);
   }
   spot=new T.Mesh(quad,ink.clone());court.add(spot);
 }
 // The first pupil waits outside the stairs. The other sees the wave, waves
 // back, catches up, and the pair leave together. They return on the far side.
 function track(id,eye){
   if(view.id!=='life'||view.story!==id||!view.tracking)return;
   const [[x,z],[u,v],y,target,fov]=eye;
   const d=hypot(x-u,z-v),t=atan2(y-target,d);
   closeViews.life=[target,fov,1.13];
   Object.assign(view,{x:u,z:v,t,a:atan2(x-u,z-v),d:d/(.54*cos(t))});
 }
 const releaseCamera=()=>{if(view.id==='life')view.tracking=false};
 canvas.addEventListener('pointerdown',releaseCamera);
 canvas.addEventListener('wheel',releaseCamera,{passive:true});
 function meeting(t,dt){
   t%=29;
   // Local u runs down the steps. Stay below u=15.2 until clear of
   // the planting bed at v=9. The two pupils then walk side by side.
   const drop=s(t,.2,2.85)-s(t,25.58,28.74);
   const round=s(t,2.36,7.46)-s(t,21.2,26.09);
   const away=s(t,8.22,14.86)-s(t,16.11,22.37);
   const second=s(t,8.07,14.76)-s(t,16.29,21.64);
   // Travel along the open side of the bed as the pair heads towards the court.
   if(view.story==='wait'){
     const pan=.5*(away+second);
     track('wait',[out(19.69+7.24*pan,9.69+.34*pan),out(15.89+7.24*pan,11.2+pan),3.63,2.31,42]);
   }
   const u=16.39+6.46*away,v=12.06+.55*away;
   const u2=12.22+2.54*drop+8.29*second,v2=6.36+4.34*round+.76*second;
   const a=floorLink.toYaw(-2.07-.26*s(t,3.16,6.4)-2.38*s(t,7.49,8.88)+PI*s(t,14.55,16.43)-.5*s(t,21.81,24));
   const b=floorLink.toYaw(PI*(.5-.5*s(t,2.01,3.33)+.5*s(t,6.78,8.37)+s(t,14.52,16.6)-.5*s(t,21.1,22.5)-.5*s(t,25.17,26.38)));
   place(waiting,out(u,v),a,t,dt,1,cue(t,7.3,10.8,.6),cue(t,11,13,.7));
   place(friend,out(u2,v2),b,t,dt,-1,cue(t,11,13.58,.71),cue(t,7.58,10.48,.64));
   waiting.head.rotation.y+=.23*cue(t,4.4,7.52,.7)-.43*cue(t,24,27.2,.91);
   friend.head.rotation.y+=.74*cue(t,3.7,7.64,.81);
   waiting.head.rotation.x+=.16*cue(t,24.1,27.6,.86);
   wave(waiting,t,cue(t,4.32,6.84,.55),-1);
   wave(friend,t,cue(t,5.09,7.25,.54),-1);
 }
 function errands(t,dt){
   t%=19;
   const z=-4.54+8.41*(s(t,0,8.55)-s(t,10.11,18.45));
   if(view.story==='books'){
     const k=s(z,1.21,3.84);
     track('books',[out(5.16+.28*k,4.42+1.79*k),out(5.66+.19*k,.42+2.9*k),8.96,8.33+.28*k,43]);
   }
   const heading=PI*(s(t,8.13,10.45)+s(t,17.85,19));
   const look=cue(t,5.48,8.35,.68)-cue(t,10.38,12.89,.69);
   place(courier,out(6.035+.047*sin(t*1.65),z),floorLink.toYaw(heading),t,dt);
   const p=courier;
   p.head.rotation.y-=.74*look;p.head.rotation.x+=.23*cue(t,.35,3.25,.7);
   p.spine.rotation.x+=.055;
   const rise=p.hips.position.y+.149+.003*sin(t*5);
   stack.position.set(p.hips.position.x,rise,.259);
   stack.rotation.set(.08+.025*sin(t*2.31),.05*sin(t*1.47),.025*sin(t*3));
   for(const side of [-1,1])p.hand(side,side*.122+stack.position.x,rise-.018,.263,-1.51,-side*.61,-side*1.46);
 }
 // Backboard, rim and net use the north basket of the western court.
 // Distances are world units. The centre of the ball crosses the rim on descent.
 const rim=vec(0,6.49,-24.44),gravity=9.81*unit;
 const toss=(a,b,t,d)=>a.clone().lerp(b,t).addScaledVector(up,.5*gravity*d*d*t*(1-t));
 const up=vec(0,1,0),bounceTimes=[1.49,2.17,5.46];
 const board=vec(-3.9,3.08,-16.48),wing=vec(5.61,3.05,-14.56),release=vec(-3.82,4.89,-16.56);
 const cradle=vec(1.52,2.92,-22.8),floor=vec(.32,sportY+.208,-24.01);
 function ballAt(t){
   if(t<.34)return wing.clone();
   if(t<1.06)return toss(wing,board,(t-.34)/.72,.72);
   if(t<1.15)return board.clone();
   if(t<2.51){
     const f=((t-1.15)/.68)%1;
     return vec(-4.23+.33*cos(2*PI*f),floor.y+(board.y-floor.y)*(1-4*Math.min(f,1-f)**2),-16.48+.15*sin(2*PI*f));
   }
   if(t<3.23)return board.clone().lerp(release,s(t,2.64,3.23)).addScaledVector(up,-.41*cue(t,2.48,3.01,.25));
   if(t<4.36)return toss(release,rim,(t-3.23)/1.13,1.13);
   if(t<4.79)return toss(rim,floor,(t-4.36)/.43,.43);
   if(t<5.46)return toss(floor,cradle,(t-4.79)/.67,.67);
   if(t<6.22)return cradle.clone();
   if(t<7.06)return toss(cradle,wing,(t-6.22)/.84,.84);
   return wing.clone();
 }
 function hands(p,local,factor,one=false){
   if(factor<=0)return;
   for(const l of p.limbs){
     if(one&&l.s>0)continue;
     const bones=[l.arm,l.elbow,l.wrist],before=bones.map(b=>b.quaternion.clone());
     p.hand(l.s,local.x+l.s*(one?0:.104),local.y+(one?.097:0),local.z-.028,-1.48,-l.s*.37,one?-1.4:0);
     bones.forEach((b,i)=>b.quaternion.slerp(before[i],1-factor));
   }
 }
 let lastGame=0;
 function game(t,dt){
   t%=8.4;
   const q=ballAt(t),[x,z]=courtAt(q.x,q.z);
   ball.position.set(x,q.y,z);ball.rotation.set(t*5.3,.83*t,.61*t);
   const h=q.y-ground.floor(x,z);
   spot.position.set(x,q.y-h+.028,z);
   spot.material.opacity=.69/(1+h*.73);spot.scale.setScalar(.48+.17*h);
   const jump=1.04*Math.max(0,1-((t-3.26)/.351)**2);
   const dip=.18*cue(t,2.44,3.08,.29)+.13*cue(t,3.53,3.96,.17);
   const a=team[0],b=team[1],c=team[2];
   const forwards=s(t,1.03,2.69)-s(t,6.51,8.12);
   const cut=s(t,3.04,5.21)-s(t,6.5,8.21),shuffle=s(t,1.47,3.81)-s(t,4.91,7.06);
   place(a,courtAt(-4.86+.61*forwards,-16.27+.46*(1-forwards)),1.42+1.3*forwards-turn,t,dt);
   place(b,courtAt(3.49-1.17*cut,-20.1-2.37*cut),-2.22-turn+2.62*(s(t,5.52,6.54)-s(t,7.4,8.39)),t,dt);
   place(c,courtAt(6.5+1.73*shuffle,-14.16-2.74*shuffle),-1.86-turn-.56*cue(t,3.09,7.48,.91),t,dt);
   a.contact.position.y=.014-jump/a.scale;
   a.model.position.y+=jump;a.hips.position.y-=dip;
   for(const l of a.limbs){
     const flex=3.72*dip;
     l.thigh.rotation.x-=flex;l.shin.rotation.x+=2*flex;l.foot.rotation.x-=flex;
     l.mark.position.y=.012-jump/a.scale;
     l.mark.material.opacity*=1-jump*.89;
   }
   for(const p of team){
     const local=ball.position.clone().sub(p.model.position).applyAxisAngle(up,-p.model.rotation.y).divideScalar(p.scale);
     p.head.rotation.y= Math.max(-.94,Math.min(.94,atan2(local.x,local.z)))*.76;
     p.head.rotation.x=-Math.max(-.39,Math.min(.72,atan2(local.y-1.56,hypot(local.x,local.z))))*.83;
     if(p===a){
       const dribble=t>=1.15&&t<2.51;
       if(dribble)local.y=Math.max(.73,local.y);
       hands(p,local,cue(t,.73,3.58,.31),dribble);
       const finish=cue(t,3.04,3.98,.24);
       for(const l of p.limbs){
         l.arm.rotation.x=lerp(l.arm.rotation.x,-2.68,finish);
         l.elbow.rotation.x=lerp(l.elbow.rotation.x,-.15,finish);
         l.wrist.rotation.x=lerp(l.wrist.rotation.x,1.11,finish);
       }
     }else if(p===b)hands(p,local,cue(t,5.12,6.56,.34));
     else hands(p,local,1-cue(t,.33,7.06,.3));
   }
   if(dt>0)for(const beat of bounceTimes.concat(4.36,4.79)){
     if(lastGame<beat&&t>=beat)window.tripFoley?.courtHit(x,z,beat===4.36?'net':beat===5.46?'catch':'bounce');
   }
   lastGame=t;
 }
 function schedule(minute,seek=false){
   landing.visible=minute>=1&&minute<40;
   hall.visible=minute<35||(minute>=84&&minute<119);
   court.visible=minute>=11&&minute<68;
   if(seek){
     times.wait=(minute+26.6)%29;
     times.books=(minute+4)%19;
     times.game=(minute+1.6)%8.4;
     update(0);
   }
 }
 function sync(enabled,light){
   active=enabled;
   root.visible=active;
   hall.visible=true;
   court.visible=light!==5&&light!==6;
   landing.visible=light!==5;
   if(active){build();update(0)}
 }
 const routines={wait:meeting,books:errands,game};
 function update(dt){
   if(!built||!active)return;
   for(const id in stage){
     if(!stage[id].visible)continue;
     times[id]+=dt;routines[id](times[id],dt);
   }
 }
 function focus(id){
   build();times[id]=({wait:3.79,books:2.96,game:0})[id];
   view={id:'life',story:id,tracking:true,lens:8};
   track(id,eyes[id]);
   routines[id](times[id],0);
 }
 return {root,focus,update,sync,schedule};
}
