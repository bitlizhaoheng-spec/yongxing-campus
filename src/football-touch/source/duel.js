/* The ball always integrates, even during a wind-up. Only restarts place it by hand.
   No possession flag grants immunity: the last touch is information for the AI and HUD. */
(function(scope){
'use strict';
const F=Football,{dt,R,clamp,wrap}=F;
const {sin,cos,hypot,atan2,min,max,abs,sign,sqrt,PI}=Math;
const dist=(p,q)=>hypot(p.x-q.x,p.z-q.z);
const angle=(p,q)=>atan2(q.x-p.x,p.z-q.z);
const aim=a=>({x:sin(a),z:-cos(a)});
const mag=p=>hypot(p.vx,p.vz);
function makeDuel(terrain=F.flat){
  const g=F.create(terrain),b=g.ball,P=g.mainPlayer,team=g.people;
  const base={start:g.start,recall:g.recall};
  const red=team[2],stats={};
  let mate=team[1],wait=true,where='south',mode='pair',lastCut=-1,resetAt=0;
  let space=false,trap=false,nextThink=0,mark=null,readUntil=0;
  const reach=(p,r=.95)=>p.on&&dist(p,b)<=r&&b.y-p.y<.54;
  const near=()=>reach(P(),.98);
  const incoming=()=>b.kind==='pass'&&g.flight&&mate.on&&b.from===P().id&&b.age<3&&dist(mate,b)<2.25;
  function clearActor(p){
    Object.assign(p,{vx:0,vz:0,speed:0,lean:0,trap:0,tap:0,poke:0,kick:0,phase:0,
      plantX:0,plantZ:0,nextTouch:0,stun:0,stepTo:0,surge:0,foot:'right',face:'straight',stepDir:0});
  }
  function location(q,x,z){
    q.x=x;q.z=z;q.y=terrain.floor(x,z);
  }
  function arrange(){
    const p=P(),a=g.yaw;
    const set=(q,x,z)=>{
      const to=terrain.move(p.x,p.z,x*cos(a)-z*sin(a),z*cos(a)+x*sin(a));
      location(q,to.x,to.z);q.head=angle(q,p);
    };
    for(const q of team){
      clearActor(q);q.on=q===p;q.role=q===p?'player':q===red?'rival':'mate';
    }
    red.on=mode==='pair'||mode==='duel'||mode==='defend';
    mate.on=mode==='pair'||mode==='link';
    set(mate,4.55,-6.45);set(red,mode==='defend'?.55:.18,mode==='defend'?-5.75:-4.65);
    g.solo=!mate.on&&!red.on;
    mark=null;wait=true;nextThink=0;readUntil=0;
  }
  function start(pos=where,newMode=mode){
    mode=newMode;where=pos;space=trap=false;g.mode=mode;g.aim=null;g.press=null;
    g.held=false;g.pending=g.charge=null;g.flight=false;
    g.pinned=-1;g.lateral=g.curve=0;g.foot='right';g.auto=false;
    base.start(where);arrange();g.held=false;
    Object.assign(stats,{touches:0,steals:0,losses:0,beats:0,blocks:0,passes:0,goals:0,misses:0});
    Object.assign(g,{last:P().id,started:false,beaten:false,looseUntil:0,closeControl:false,ballSide:0});
    resetAt=g.time;
    g.goal=where==='east'?F.other:F.main;
    const f=aim((where==='north'?PI:0)-g.goal.angle);
    g.goalPoint={x:g.goal.x+g.goal.length*f.x,z:g.goal.z+g.goal.length*f.z};
    g.attack=f;
    if(mode==='defend'){
      g.last=red.id;
      b.x=red.x-.64*f.x;b.z=red.z-.64*f.z;b.y=red.y+R;
    }
  }
  function recall(){
    base.recall();g.held=false;g.last=P().id;g.closeControl=false;trap=false;
    g.press=null;g.looseUntil=0;P().nextTouch=0;P().stun=0;red.nextTouch=g.time+.45;
    wait=true;g.started=false;readUntil=0;
  }
  function run(p,tx,tz,acc){
    const dvx=tx-p.vx,dvz=tz-p.vz,k=min(1,dt*acc/max(.001,hypot(dvx,dvz)));
    p.vx+=dvx*k;p.vz+=dvz*k;
    const pos=terrain.move(p.x,p.z,dt*p.vx,dt*p.vz);
    const d=dist(pos,p);
    location(p,pos.x,pos.z);
    p.phase+=d*2*PI/(1.43+.15*mag(p));
    p.speed+=(clamp(d/dt/7,0,1)-p.speed)*.19;
  }
  function turn(p,a){
    p.head+=wrap(a-p.head)*.19;
  }
  function separate(p,q){
    const d=dist(p,q);
    if(d>=.65||d<.0001)return;
    const x=(q.x-p.x)*(.65-d)/d,z=(q.z-p.z)*(.65-d)/d;
    for(const [a,s] of [[p,-.5],[q,.5]]){
      const to=terrain.move(a.x,a.z,x*s,z*s);location(a,to.x,to.z);
    }
  }
  function usable(p){
    return p.stun<=g.time&&p.nextTouch<=g.time&&!p.poke;
  }
  function side(p){
    return (b.x-p.x)*cos(p.head)+(b.z-p.z)*sin(p.head);
  }
  function contact(p,vx,vz,kind='tap',delay=.19){
    const prev=g.last;
    if(prev!==p.id){
      if(p===red){
        if(b.kind==='pass'||b.kind==='shot')stats.blocks++;
        stats.losses++;g.emit('lost');g.beaten=false;
        g.charge=g.pending=g.press=null;trap=false;
      }else if(prev===red.id){
        stats.steals++;g.emit('steal');g.beaten=false;
        red.stun=max(red.stun,g.time+.75);
      }
    }
    g.last=p.id;g.flight=false;
    Object.assign(b,{vx,vz,vy:0,spin:0,age:0,scored:false,receiver:-1,kind,from:p.id});
    p.nextTouch=g.time+delay;
    if(kind==='tap'||kind==='cut'){
      p.tap=.38;p.foot=side(p)<0?'left':'right';stats.touches++;
    }
    g.emit('touch',kind);
  }
  // Choose one rolling impulse at a touch. No interpolation of the position between taps.
  function dribble(p,v,pace,big,cut=false){
    const dx=b.x-p.x,dz=b.z-p.z;
    const ahead=dx*v.x+dz*v.z,across=dx*(-v.z)+dz*v.x;
    const lateral=clamp((.11*sign(across||1)-across)*2.8,-2.8,2.8);
    let speed=clamp(pace+.52+(.64-ahead)*2.25,.5,pace+2.6);
    if(big)speed=min(8.35,pace+1.06+(.72-ahead)*1.4);
    if(cut)speed=pace+1.7;
    contact(p,speed*v.x-v.z*lateral,speed*v.z+v.x*lateral,cut?'cut':'tap',big?.38:cut?.24:.245);
  }
  function shielded(actor,carrier){
    if(!carrier.on||dist(carrier,b)>1.02)return false;
    const ax=actor.x-b.x,az=actor.z-b.z,px=carrier.x-b.x,pz=carrier.z-b.z;
    const s=(px*ax+pz*az)/max(.001,ax*ax+az*az);
    return s>.03&&s<.98&&hypot(px-s*ax,pz-s*az)<.39;
  }
  function startPoke(p,dir){
    if(p.stun>g.time||p.poke)return;
    p.poke=.001;p.stepDir=dir;p.foot=side(p)<0?'left':'right';
    p.nextTouch=g.time+.39;p.stepTo=g.time+.21;p.hit=false;
    p.head=dir;
    g.emit('reach',p.id);
  }
  function tryPoke(p){
    if(!p.poke||p.hit||p.poke<.24||p.poke>.62)return;
    const f=aim(p.stepDir),x=b.x-p.x,z=b.z-p.z,along=x*f.x+z*f.z,across=x*f.z-z*f.x;
    const range=p===red?1.01:1.16;
    if(along>=-.05&&along<=range&&abs(across)<.39&&b.y-p.y<.52&&!shielded(p,p===red?P():red)){
      const dir=p===red?{x:-g.attack.x*.78+g.attack.z*.53,z:-g.attack.z*.78-g.attack.x*.53}:f;
      contact(p,dir.x*2.8,dir.z*2.8,'poke',.195);p.hit=true;
      if(p===red)P().stun=g.time+.28;
    }
  }
  function requestSpace(){
    if(space||g.pending)return;
    space=true;wait=false;g.charge=g.press=null;
    const p=P();
    if(g.last!==red.id && reach(p,1.03)&&p.stun<=g.time&&!p.poke){
      trap=true;contact(p,0,0,'trap',.07);g.emit('trap');
    }else{
      trap=false;
      // The direction is fixed before the foot extends. A late change of direction can beat it.
      const h=angle(p,b);
      startPoke(p,dist(p,b)<1.9?h:mag(p)>.35?atan2(p.vx,-p.vz):g.yaw);
    }
  }
  function releaseSpace(input){
    space=false;
    if(!trap)return;
    trap=false;
    const p=P(),m=motion(input||{});
    if(m.len>.05&&reach(p,1)&&g.last===p.id){
      const v=m.v;dribble(p,v,3.72,false,true);p.vx=v.x*3.8;p.vz=v.z*3.8;
      p.surge=g.time+.24;g.emit('cut');
    }
  }
  function motion(input){
    const r=input.right||0,f=input.forward||0,h=g.yaw,len=hypot(r,f),n=max(len,.001);
    return {len,r,v:{x:(sin(h)*f+cos(h)*r)/n,z:(-cos(h)*f+sin(h)*r)/n}};
  }
  function playerMove(input){
    const p=P(),{len,r,v}=motion(input),now=g.time;
    if(len>.04)wait=false;
    if(abs(r)>.04){g.lateral=clamp(r,-1,1);lastCut=now}
    else if(now-lastCut>.095)g.lateral=0;
    const feint=space&&trap&&reach(p,1)&&g.last===p.id;
    p.lean+=((feint?g.lateral:0)-p.lean)*.16;
    p.trap+=((feint?1:0)-p.trap)*.20;
    g.closeControl=feint;
    let pace=(input.run?6.85:3.74)*min(len,1);
    if(p.surge>now&&len>.1)pace=5.85;
    if(feint||p.stun>now)pace=0;
    if(g.pending){run(p,p.vx*.995,p.vz*.995,5);return {pace,v,len}}
    if(p.poke&&p.poke<.6){
      const f=aim(p.stepDir);run(p,f.x*2.7,f.z*2.7,36);
    }else run(p,v.x*pace,v.z*pace,feint||g.pending?52:pace?29:25);
    if(!g.pending&&!p.poke&&!p.kick){
      const h=feint?g.yaw+g.lateral*.32:len>.05?atan2(v.x,-v.z):g.yaw;
      turn(p,h);
    }
    return {pace,v,len};
  }
  function userTouch(input,m){
    const p=P(),d=dist(p,b);
    if(!usable(p)||trap||g.pending||g.time<g.looseUntil||d>.91||b.y>p.y+.46)return;
    if(g.last===red.id&&red.on&&(dist(red,b)<1.24||g.time<g.looseUntil||shielded(p,red)))return;
    if(g.flight&&b.from===p.id&&b.age<.34)return;
    if(m.len<.03){
      if(g.last===p.id&&!g.flight&&mag(b)>.16&&d<.86)contact(p,0,0,'trap');
      return;
    }
    if(mag(b)>10.8)return;
    const ahead=(b.x-p.x)*m.v.x+(b.z-p.z)*m.v.z;
    if(g.last!==p.id&&ahead<-.46)return;
    if(g.flight||g.last!==p.id){
      contact(p,m.v.x*2.05,m.v.z*2.05,'tap',.14);return;
    }
    if(ahead>.72&&mag(b)>mag(p)+.25)return;
    dribble(p,m.v,m.pace,!!input.run);
  }
  function opponent(){
    if(!red.on||wait)return;
    const p=P(),t=g.time,d=dist(p,red),db=dist(red,b),owns=g.last===red.id;
    const dir=g.attack;
    if(t>=nextThink){
      nextThink=t+.155;
      const read=p.lean;
      // Lateral commitment uses the visible shoulders from the previous reaction sample.
      if(!owns&&abs(read)>.45&&d<4.95&&t>=readUntil&&t>=red.stun){
        readUntil=t+.64;red.wrong=sign(read);
        mark={x:p.x+cos(g.yaw)*1.70*red.wrong+sin(g.yaw)*1.25,
              z:p.z+sin(g.yaw)*1.70*red.wrong-cos(g.yaw)*1.25};
      }else if(t>=readUntil){
        const facing=dist(p,b)<1.28&&!g.flight;
        mark={x:b.x+b.vx*.115+(facing?dir.x*.11:0),z:b.z+b.vz*.115+(facing?dir.z*.11:0)};
      }
    }
    const counter=owns&&db<1.03&&(red.x-b.x)*dir.x+(red.z-b.z)*dir.z>-.08;
    const side=sin(t*2.6)*.34;
    const target=counter?{x:red.x-dir.x+dir.z*side,z:red.z-dir.z-dir.x*side}:mark||b;
    let a=angle(red,target),v=aim(a),speed=counter?3.0:min(3.9,dist(red,target)*4);
    if(!owns&&dist(p,b)<1.1&&d>2.7&&t>=readUntil)speed=min(speed,1.45);
    if(t<readUntil&&!owns)speed=min(4.5,dist(red,target)*6);
    if(red.poke&&red.poke<.62){v=aim(red.stepDir);speed=2.85}
    else if(red.stun>t||red.poke)speed=0;
    run(red,v.x*speed,v.z*speed,16);
    if(!red.poke)turn(red,counter?a:angle(red,b));
    if(!usable(red)||t<resetAt+.16)return;
    if(owns&&reach(red,.89)){
      dribble(red,v,3,false);return;
    }
    if(!owns&&!g.flight&&db<1.52&&t>=readUntil&&!shielded(red,p)){
      startPoke(red,angle(red,b));return;
    }
    if(!owns&&!g.flight&&db<.55&&!shielded(red,p)){
      contact(red,-dir.x*2.55,-dir.z*2.55,'poke',.23);
    }
  }
  function target(){
    if(!mate.on||!g.helpPass)return null;
    if(g.aim?.kind==='pass'&&!g.aim.mate)return null;
    return mate;
  }
  function touchType(){
    const p=P(),sideFoot=g.foot==='left'?-1:1;
    const across=side(p)*sideFoot;
    const sweep=g.curve||g.lateral;
    const face=abs(sweep)<.1?'straight':sweep*sideFoot<0?'inside':'outside';
    const bend=face==='straight'?0:sweep*(face==='inside'?.39:.27);
    return {foot:g.foot,face,bend,across,label:(g.foot==='left'?'左脚':'右脚')+' · '+({straight:'正脚背',inside:'内脚背',outside:'外脚背'})[face]};
  }
  function plan(kind,power=0){
    const pass=kind==='pass',m=pass?g.target():null;
    const dest=m||((g.aim?.kind===kind)?g.aim:null)||(pass?null:g.goalPoint);
    const distTo=dest?dist(b,dest):9,contactInfo=touchType();
    const a=dest?angle(b,dest):g.yaw;
    const spacePass=pass&&!m,passSpeed=sqrt(2*2.65*distTo+(m?30:0));
    const v=pass?clamp(passSpeed+power*8,1.8,22):clamp(15+distTo*.33+power*11,16,32);
    const elev=pass?0:clamp((g.angle-16)*PI/180+Math.atan2((dest?.height??1.15)-R,distTo)+5.5*distTo/(v*v),.005,.52);
    const spin=contactInfo.bend*(pass?.15:.86);
    const lateral=(b.x-P().x)*cos(a)+(b.z-P().z)*sin(a);
    const crossed=lateral*(g.foot==='right'?1:-1)<-.43;
    const quality=(crossed?.91:1)*(dist(P(),b)>.86?.94:1);
    const drive=mag(b)<.8?0:.095;
    const ball={...b,vx:v*cos(elev)*sin(a)*quality+b.vx*drive,vy:v*sin(elev)*quality,vz:-v*cos(elev)*cos(a)*quality+b.vz*drive,spin,
      from:g.selected,kind,receiver:-1,age:0,scored:false};
    return {kind,b:ball,a,v,dest,id:m?.id??-1,power,spacePass,...contactInfo};
  }
  function blocker(q,prior){
    if(!red.on||red.stun>g.time||q.y>red.y+1.78)return false;
    const span=q.y<red.y+.62?.43:.32;
    const dx=q.x-prior.x,dz=q.z-prior.z;
    const u=clamp(((red.x-prior.x)*dx+(red.z-prior.z)*dz)/max(1e-8,dx*dx+dz*dz),0,1);
    return hypot(prior.x+u*dx-red.x,prior.z+u*dz-red.z)<span;
  }
  function trace(action){
    const q={...action.b},path=[],points=[];
    const pt=()=>({x:q.x,y:q.y,z:q.z});
    path.push(pt());let end='',travel=0;
    for(let i=1;i<=660;i++){
      const prev=pt();
      let e=F.advance(q,terrain,[]);
      travel+=dist(q,prev);
      if(blocker(q,prev))e='block';
      else if(q.kind==='pass'&&mate.on&&dist(q,mate)<.67&&q.y<mate.y+.67){e='receive';q.receiver=mate.id}
      const stop=!q.vx&&!q.vz&&!q.vy;
      if(i%4===0||e||stop)path.push(pt());
      if(e)points.push({...pt(),event:e});
      if(['receive','block','goal'].includes(e)||stop||travel>55){end=e||'stop';break}
    }
    return {path,points,end,travel,receiver:q.receiver};
  }
  function begin(kind,foot=g.foot){
    if(g.charge||g.pending||P().poke)return false;
    if((!reach(P(),1.66)&&!incoming())||(red.on&&g.last===red.id&&dist(red,b)<1.18)){g.emit('far');return false}
    g.foot=foot;g.charge={kind,start:g.time};wait=false;
    return true;
  }
  const strength=()=>g.charge?clamp((g.time-g.charge.start-.1)/.82,0,1):0;
  function release(kind){
    if(g.charge?.kind!==kind)return;
    const power=strength();g.charge=null;
    g.press={kind,power,until:g.time+.21,aim:g.aim?{...g.aim}:null,foot:g.foot};
    trap=false;
  }
  function prepare(){
    if(!g.press||g.pending)return;
    const p=P(),t=g.time;
    if(t>g.press.until){
      g.press=null;stats.misses++;g.emit('whiff');return;
    }
    if(incoming()||!near()||p.stun>t||p.poke)return;
    const cmd=g.press;g.press=null;
    const old=g.aim;g.aim=cmd.aim;g.foot=cmd.foot;
    const action=plan(cmd.kind,cmd.power);
    g.aim=old;
    const foot=g.foot==='right'?1:-1;
    Object.assign(p,{head:action.a,kick:.12,foot:g.foot,face:action.face,
      plantX:clamp(b.x-.62*sin(action.a)-foot*.12*cos(action.a)-p.x,-.27,.27),
      plantZ:clamp(b.z+.62*cos(action.a)-foot*.12*sin(action.a)-p.z,-.27,.27)});
    g.pending={action,wait:.083};
  }
  function strike(){
    if(!g.pending||(g.pending.wait-=dt)>0)return;
    const p=P(),a=g.pending.action;g.pending=null;
    const slipped=(b.x-a.b.x)*cos(a.a)+(b.z-a.b.z)*sin(a.a);
    if(!reach(p,1.025)||abs(slipped)>.43||p.stun>g.time||shielded(p,red)){
      stats.misses++;p.stun=g.time+.17;g.emit('whiff');return;
    }
    const v=a.b;
    Object.assign(b,{vx:v.vx,vz:v.vz,vy:v.vy,
      spin:v.spin,from:g.selected,age:0,receiver:-1,kind:a.kind,scored:false});
    g.flight=true;g.last=p.id;g.looseUntil=g.time+.22;p.nextTouch=g.time+.31;g.emit('kick',a);
  }
  function receive(){
    const prev=P(),q=mate,speed=mag(b);
    if(!q.on||b.kind!=='pass'||b.from!==prev.id||!reach(q,.67))return;
    mate=prev;mate.role='mate';mate.vx=mate.vz=0;mate.speed=0;mate.trap=0;mate.lean=0;
    g.selected=q.id;q.role='player';q.head=angle(q,b);g.pinned=-1;
    // Cushion a soft ball. A hard ball goes through the first touch, leaving work for the receiver.
    const cushion=speed>8?.42:.12;
    red.stun=max(red.stun,g.time+.57);g.beaten=true;
    contact(q,b.vx*cushion,b.vz*cushion,'trap',.11);
    stats.passes++;g.emit('receive',q.id);
  }
  function tickTimers(q){
    if(q.kick>0){q.kick+=dt/.31;if(q.kick>=1)q.kick=0}
    if(q.tap>0){q.tap+=dt/.23;if(q.tap>=1)q.tap=0}
    if(q.poke>0){
      q.poke+=dt/.345;
      if(q.poke>=1){
        if(!q.hit){q.stun=g.time+.32;if(q===P())g.emit('miss')}
        q.poke=0;
      }
    }
  }
  function step(input={}){
    g.time+=dt;
    for(const p of team)if(p.on)tickTimers(p);
    const m=playerMove(input);g.started=!wait;
    opponent();if(red.on)separate(P(),red);
    if(mate.on){separate(P(),mate);mate.head=angle(mate,b)}
    tryPoke(P());if(red.on)tryPoke(red);
    prepare();userTouch(input,m);strike();
    const old={x:b.x,z:b.z};
    const event=F.advance(b,terrain,[]);
    if(event){if(event==='goal')stats.goals++;g.emit(event,b)}
    if(g.flight&&blocker(b,old)){
      contact(red,b.vx*-.16,b.vz*-.16,'block',.17);g.emit('block');
    }
    receive();
    if(g.flight&&!mag(b)&&!b.vy)g.flight=false;
    if(red.on&&g.last===P().id&&!g.flight&&!g.beaten&&dist(b,P())<1.5){
      const ahead=(P().x-red.x)*g.attack.x+(P().z-red.z)*g.attack.z;
      if(ahead>.65){g.beaten=true;stats.beats++;g.emit('beat')}
    }
    if(g.charge&&dist(P(),b)>2.3&&!incoming())g.charge=null;
    if(g.last!==P().id||!near())trap=false;
  }
  function select(id){
    if(!team[id]||id===red.id||id===g.selected||g.pending)return;
    const p=P(),q=team[id],take=q===mate&&mate.on;
    if(take){mate=p;mate.role='mate';mate.vx=mate.vz=0}
    else{
      Object.assign(q,{...p,id});p.on=false;
      if(g.last===p.id)g.last=id;
    }
    g.selected=id;q.role='player';g.charge=g.press=null;g.emit('select',id);
  }
  Object.assign(g,{red,stats,start,recall,step,begin,release,arrange,target,plan,trace,select,
    requestSpace,releaseSpace,strength,technique:touchType,close:near,incoming,
    teammate:()=>mate,stopCharge(){g.charge=g.press=null},
    setMode(m){start(where,m)},ready:()=>!wait});
  start();return g;
}
scope.makeDuel=makeDuel;
})(globalThis);
