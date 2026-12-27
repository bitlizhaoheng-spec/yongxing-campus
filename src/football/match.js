// Pitch-local coordinates in campus units. x is the long axis, z the width.
// The simulation has no DOM or rendering dependency. One tick is at most 1/60 s.
function createCampusMatch(field,random=Math.random){
 const {length:L,width:W,mouth,bar}=field;
 const {hypot,abs,sign,min,max,exp}=Math;
 const clamp=(n,a,b)=>max(a,min(b,n)),dist=(p,q)=>hypot(p.x-q.x,p.z-q.z);
 const scale=L/75.5,body=.54,R=.234,halfTime=90;
 const formation=[[-.94,0],[-.59,.72],[-.64,.24],[-.64,-.24],[-.59,-.72],
   [-.39,0],[-.28,.46],[-.28,-.46],[-.13,.77],[-.015,0],[-.13,-.77]];
 const players=Array.from({length:22},(_,i)=>({
   team:i<11?1:2,i:i%11,energy:10,phase:0,radius:body,x:0,z:0
 }));
 const ball={x:0,z:0,h:0,vx:0,vz:0,vy:0};
 const user=random()<.5?1:2;
 const m={players,user,ball,score:[0,0],half:1,time:0,owner:null,control:null,
   waiting:false,paused:false,over:false,notice:'',noticeTime:0,breakTime:0};
 const team=t=>players.slice((t-1)*11,t*11);
 const direction=t=>(t===1?1:-1)*(m.half===1?1:-1);
 const label=t=>t===1?'红蓝队':'白衣队';
 const nearest=(list,q)=>list.reduce((a,b)=>!a||dist(a,q)>dist(b,q)?b:a,null);
 let lastTouch=user,release=null,offside=new Set(),restart=null,duelLock=0,call=0,passTarget=null;
 let untouched=false,exempt=false;
 function say(text,seconds=1.6){m.notice=text;m.noticeTime=seconds}
 function resetBall(x,z){Object.assign(ball,{x,z,h:0,vx:0,vz:0,vy:0});release=passTarget=null;offside.clear()}
 function possess(p){
   m.owner=p;lastTouch=p.team;release=passTarget=null;offside.clear();
   p.think=.16+random()*.21;duelLock=.48;
   ball.vx=ball.vz=ball.vy=ball.h=0;
 }
 function lineup(t,manual){
   resetBall(0,0);call=0;untouched=true;exempt=false;
   for(const p of players){
     const d=direction(p.team),[a,b]=formation[p.i];
     const x=p.i===9?(p.team===t?-1.02:-(field.area===1?14.7:8.7)):a*L;
     Object.assign(p,{x:d*x,z:d*(p.i===9&&p.team===t?-.62:b*W),fx:d,fz:0,vx:0,vz:0,speed:0,kick:0,challenge:0,think:0});
   }
   m.control=team(user)[9];possess(team(t)[9]);m.waiting=manual;
   say(label(t)+'开球',2);
 }
 function stoppage(type,t,x=0,z=0){
   m.owner=null;restart={type,t,x,z};m.breakTime=type==='进球'?2:1.25;
   say(type==='进球'?label(3-t)+'进球！':type==='半场'?'半场休息 · 交换场地':label(t)+' · '+type,m.breakTime);
 }
 function resume(){
   const {type,t,x,z}=restart;restart=null;m.breakTime=0;
   if(type==='半场'){
     m.half=2;m.time=0;
     for(const p of players)p.energy=min(10,p.energy+3);
     lineup(3-user,false);return;
   }
   if(type==='进球'){lineup(t,false);return}
   resetBall(x,z);call=0;
   const d=direction(t),side=team(t);
   const p=type==='球门球'?side[0]:nearest(side.slice(1),ball);
   for(const q of players){
     if(q===p)continue;
     const r=dist(q,ball);
     if(r<5){
       const a=Math.atan2(q.z-z,q.x-x);
       q.x=clamp(x+6*Math.cos(a),-L+.6,L-.6);
       q.z=clamp(z+6*Math.sin(a),-W+.6,W-.6);
     }
   }
   p.x=clamp(x-d,-L+.6,L-.6);p.z=clamp(z,-W+.6,W-.6);
   p.fx=d;p.fz=0;possess(p);untouched=true;exempt=type!=='越位任意球';
   if(t===user)m.control=p;
   say(label(t)+' · '+type);
 }
 // Compare stamina once per challenge, never once per animation frame.
 function chance(attacker,carrier){
   return .04+.92/(1+exp(-.62*(attacker.energy-carrier.energy)));
 }
 function duel(q,p){
   if(duelLock>0||p!==m.owner||q.team===p.team)return;
   const odds=chance(q,p),won=random()<odds;
   q.challenge=0;q.energy=max(0,q.energy-.18);
   if(won)possess(q);
   duelLock=.92;
   if(q===m.control||p===m.control)say((won?label(q.team)+'抢断':label(p.team)+'护住球')+' · 抢断率 '+Math.round(100*odds)+'%',1.1);
 }
 function contain(p){
   p.x=clamp(p.x,-L+body,L-body);p.z=clamp(p.z,-W+body,W-body);
 }
 function contacts(){
   // Resolve penetration in inverse proportion to each player's current strength.
   for(let k=0;k<4;k++){
     let hit=false;
     for(let i=0;i<players.length;i++)for(let j=i+1;j<players.length;j++){
       const a=players[i],b=players[j],dx=b.x-a.x,dz=b.z-a.z;
       if(abs(dx)>2*body||abs(dz)>2*body)continue;
       const r=hypot(dx,dz),overlap=a.radius+b.radius-r;
       if(overlap<=.00001)continue;
       hit=true;
       const nx=r?dx/r:1,nz=r?dz/r:0,w=(2+b.energy)/(4+a.energy+b.energy);
       a.x-=nx*overlap*w;a.z-=nz*overlap*w;
       b.x+=nx*overlap*(1-w);b.z+=nz*overlap*(1-w);
       contain(a);contain(b);
       if(!k&&m.owner===a)duel(b,a);
       else if(!k&&m.owner===b)duel(a,b);
     }
     if(!hit)break;
   }
 }
 function offsideLine(t){
   const d=direction(t),xs=team(3-t).map(q=>q.x*d).sort((a,b)=>b-a);
   return max(0,ball.x*d,xs[1]);
 }
 function laneClear(p,q){
   const dx=q.x-p.x,dz=q.z-p.z,ll=dx*dx+dz*dz||1;
   let gap=8;
   for(const a of team(3-p.team)){
     const t=((a.x-p.x)*dx+(a.z-p.z)*dz)/ll;
     if(t>.04&&t<1)gap=min(gap,hypot(a.x-p.x-dx*t,a.z-p.z-dz*t));
   }
   return gap;
 }
 function receiver(p,aim,through=false){
   const d=direction(p.team),line=offsideLine(p.team);
   let best=null,value=-Infinity;
   for(const q of team(p.team)){
     if(q===p)continue;
     const r=dist(q,p)||1,advance=d*(q.x-p.x),space=dist(q,nearest(team(3-p.team),q));
     const align=aim?((q.x-p.x)*aim.x+(q.z-p.z)*aim.z)/r:0;
     const score=align*29+min(10,space)+min(5,laneClear(p,q))*2.5+
       advance*(through?1.32:1.03)-.39*r-(r<3?14:0)-(q.i===0?13:0)-
       (!exempt&&q.x*d>line+.01?60:0)+(call>0&&q===m.control?55:0);
     if(score>value){best=q;value=score}
   }
   return best;
 }
 function strike(p,kind,aim=null,target=null){
   if(p!==m.owner)return;
   const d=direction(p.team),shot=kind==='shoot',through=kind==='through';
   let x,z,power;
   if(shot){
     const keeper=team(3-p.team)[0],side=aim&&abs(aim.z)>.22?sign(aim.z):keeper.z>=0?-1:1;
     x=d*(L+.45);z=side*mouth*.70+(random()-.5)*(1+(10-p.energy)*.32);
     power=36+p.energy*1.16;ball.vy=clamp(dist(p,{x,z})*.16,2.2,8);
     p.energy=max(0,p.energy-1.15);
   }else{
     target=target||receiver(p,aim,through);
     const lead=min(.68,dist(p,target)/32);
     x=clamp(target.x+lead*target.vx+(through?d*9*scale:0),-L+1,L-1);
     z=clamp(target.z+lead*target.vz,-W+1,W-1);
     const range=hypot(x-ball.x,z-ball.z);
     power=Math.sqrt((through?22:14)**2+2*5*range);
     ball.vy=range>32?min(8,range*.14):0;
     p.energy=max(0,p.energy-.22);call=0;
     if(p===m.control)m.control=target;
   }
   const len=hypot(x-ball.x,z-ball.z)||1;
   p.fx=(x-ball.x)/len;p.fz=(z-ball.z)/len;p.kick=.39;
   ball.vx=p.fx*power;ball.vz=p.fz*power;
   const line=offsideLine(p.team);
   offside=new Set(exempt?[]:team(p.team).filter(q=>q!==p&&d*q.x>line+.01));
   untouched=exempt=false;lastTouch=p.team;m.owner=null;
   release={p,lock:.31};passTarget=target;
 }
 function freeBall(dt){
   if(release)release.lock-=dt;
   const speed=hypot(ball.vx,ball.vz);
   const loss=ball.h>0?exp(-.08*dt):max(0,1-5*dt/(speed||1));
   ball.vx*=loss;ball.vz*=loss;
   ball.x+=ball.vx*dt;ball.z+=ball.vz*dt;
   ball.vy-=17.2*dt;ball.h+=ball.vy*dt;
   if(ball.h<0){ball.h=0;ball.vy=ball.vy< -1.6?-ball.vy*.34:0}
   const edge=abs(ball.x)-L;
   if(abs(edge)<.43&&(abs(abs(ball.z)-mouth)<R+.12&&ball.h<bar||
       abs(ball.z)<mouth&&abs(ball.h+R-bar)<R+.12)){
     ball.x=sign(ball.x)*(L-.43);ball.vx*=-.7;ball.vy*=.55;passTarget=null;
   }
   if(boundary())return;
   let best=null,range=Infinity;
   for(const q of players){
     if(q===release?.p&&release.lock>0)continue;
     const keeper=q.i===0&&q.x*direction(q.team)<-L+L*.28&&abs(q.z)<W*.53;
     const r=dist(q,ball);
     if(r<(keeper?1.45:1.05)&&ball.h<(keeper?3.12:1.16)&&r<range){best=q;range=r}
   }
   if(best){
     if(offside.has(best)){stoppage('越位任意球',3-best.team,best.x,best.z);return}
     if(best.i===0&&best.team!==lastTouch)say('门将扑救');
     possess(best);
   }
 }
 function boundary(){
   if(abs(ball.z)>W+R){
     stoppage('界外球',3-lastTouch,clamp(ball.x,-L+1,L-1),sign(ball.z)*(W-1));return true
   }
   if(abs(ball.x)<=L+R)return false;
   const attack=sign(ball.x)===direction(1)?1:2;
   if(abs(ball.z)+R<mouth-.12&&ball.h+2*R<bar){
     m.score[attack-1]++;stoppage('进球',3-attack);
   }else if(attack!==lastTouch){
     stoppage('角球',attack,sign(ball.x)*(L-1),sign(ball.z||1)*(W-1));
   }else stoppage('球门球',3-attack,sign(ball.x)*(L-7*scale),0);
   return true;
 }
 function drive(p,dx,dz,run,dt){
   const len=hypot(dx,dz),amount=min(1,len);
   if(p.energy<.36)p.tired=true;
   if(p.energy>1.4)p.tired=false;
   const sprint=run&&!p.tired;
   const speed=amount*(sprint?6.2+.4*p.energy:3.18)*(p===m.owner?.94:1);
   const oldX=p.x,oldZ=p.z;
   if(len>.001){
     p.fx=dx/len;p.fz=dz/len;
     p.x+=p.fx*dt*speed;p.z+=p.fz*dt*speed;contain(p);
   }
   p.vx=(p.x-oldX)/dt;p.vz=(p.z-oldZ)/dt;
   const v=hypot(p.vx,p.vz),running=sprint&&v>3.2;
   p.speed=min(1,v/8);p.phase+=dt*v*2*Math.PI/(running?3.38:2.06);
   const rate=(running?-.53:v<.1?.86:.35)-(m.owner===p&&v>.1?.55:0);
   p.energy=clamp(p.energy+rate*dt,0,10);
   p.kick=max(0,p.kick-dt);p.challenge=max(0,p.challenge-dt);
 }
 function chase(p,x,z,fast,dt){
   const dx=x-p.x,dz=z-p.z,r=hypot(dx,dz);
   if(r<.25){drive(p,0,0,false,dt);return}
   const amount=min(1,r/.95)/r;
   drive(p,dx*amount,dz*amount,fast&&p.energy>1.1&&r>1.3,dt);
 }
 function think(p,dt){
   const d=direction(p.team),g={x:L*d,z:0},r=dist(p,g);
   const defender=nearest(team(3-p.team),p),pressure=dist(p,defender);
   p.think-=dt;
   if(p.think<=0){
     p.think=.24+random()*.38;
     const q=receiver(p,null);
     if(call>0&&p.team===user){strike(p,'pass',null,m.control);return}
     if(p.i!==0&&r<min(36,L*.62)&&abs(p.z)<W*.45&&(laneClear(p,g)>1.15||r<15||random()<.72)){
       strike(p,'shoot');return;
     }
     if(p.i===0||untouched||(pressure<2.3&&((q.x-p.x)*d>-5||random()<.32))||((q.x-p.x)*d>5&&random()<.27&&laneClear(p,q)>1.8)){
       strike(p,(q.x-p.x)*d>8&&random()<.29?'through':'pass',null,q);return;
     }
   }
   const avoid=pressure<6?sign(p.z-defender.z||1)*(6-pressure)*1.65:0;
   chase(p,p.x+d*min(10,L-p.x*d-1),p.z*.79+avoid*.6,pressure<12||r<40||p.energy>5,dt);
 }
 function tactics(p,press,cover,line,dt){
   const d=direction(p.team),attacking=(m.owner?.team??lastTouch)===p.team;
   const ahead=d*ball.x,r=dist(p,ball);
   if(p===m.owner){think(p,dt);return}
   if(p.i===0){
     const danger=ahead<-L*.67;
     let z=(m.owner||!release?ball.z:release.p.z)*.36;
     if(!m.owner&&d*ball.vx< -2&&release?.lock<.045)z=ball.z+.6*ball.vz*clamp((-d*(L-2)-ball.x)/ball.vx,0,1);
     if(danger&&r<6&&abs(ball.z)<mouth*1.35)chase(p,ball.x,ball.z,true,dt);
     else chase(p,-d*(L-(danger?2:5)),clamp(z,-mouth+.6,mouth-.6),danger&&(!release||release.lock<.045),dt);
     return;
   }
   if(!m.owner&&(p===passTarget||p===press)){
     const t=clamp(r/(hypot(ball.vx,ball.vz)+9),.04,.65);
     chase(p,ball.x+ball.vx*t,ball.z+ball.vz*t,true,dt);return;
   }
   if(!attacking&&p===press){
     // Close on the carrier, not the ball outside the boot. Otherwise a
     // stationary player could keep possession without ever being challenged.
     const target=m.owner||ball;
     chase(p,target.x,target.z,r<15||p.i<5,dt);return;
   }
   if(!attacking&&p===cover&&r<20){
     chase(p,ball.x-d*6*scale,ball.z*.77,true,dt);return;
   }
   const [u,v]=formation[p.i];
   // Move the back line together. Wide forwards stretch the pitch, midfielders offer triangles.
   let x=u*L+ahead*.61+(attacking?.52:.12)*L;
   let z=v*W*(attacking?1:.77)+ball.z*(attacking?.16:.32);
   if(attacking){
     if(p.i>=8){x=max(x,ahead+L*(p.i===9?.25:.17));z*=clamp(.84-ahead/L,.3,1)}
     if(p.i>=5&&p.i<=7)x=clamp(x,ahead-17*scale,ahead+14*scale);
     x=min(x,line-1,L-3);
   }else if(p.i<=4){
     const mark=nearest(team(3-p.team).slice(5),p);
     if(dist(mark,p)<14){x=x*.45+(d*mark.x-2)*.55;z=z*.4+mark.z*.6}
   }
   x=clamp(x,-L+4,L-3);z=clamp(z,-W+2,W-2);
   chase(p,x*d,z*d,hypot(x*d-p.x,z*d-p.z)>10*scale,dt);
 }
 function command(key,aim){
   if(m.paused||m.over||m.breakTime)return;
   const p=m.control;
   if(key==='switch'){
     if(p!==m.owner)m.control=m.owner?.team===user?m.owner:nearest(team(user).slice(1).filter(q=>q!==p),ball);
     return;
   }
   if(m.owner===p){
     if(['shoot','pass','through'].includes(key)){m.waiting=false;strike(p,key,aim)}
   }else if(key!=='pass')return;
   else if(m.owner?.team===user){
     call=1.5;say('已向队友要球',.9);
   }else if(p.challenge<=0){
     p.challenge=.4;p.energy=max(0,p.energy-.27);p.kick=.34;
   }
 }
 function tick(dt,input){
   if(m.over||m.paused)return;
   m.noticeTime=max(0,m.noticeTime-dt);
   if(m.breakTime){m.breakTime-=dt;if(m.breakTime<=0)resume();return}
   const d=direction(user),dx=input.forward*d,dz=input.right*d,len=hypot(dx,dz);
   const aim=len>.05?{x:dx/len,z:dz/len}:null;
   if(input.key)command(input.key,aim);
   if(m.waiting&&!aim)return;
   m.waiting=false;m.time+=dt;call=max(0,call-dt);duelLock=max(0,duelLock-dt);
   if(m.time>=halfTime){
     m.time=halfTime;
     if(m.half===1)stoppage('半场',3-user);
     else{m.over=true;say('全场结束',10)}
     return;
   }
   for(const t of [1,2]){
     const fieldPlayers=team(t).slice(1).filter(p=>p!==m.control).sort((a,b)=>dist(a,ball)-dist(b,ball));
     const line=offsideLine(t);
     for(const p of team(t)){
       if(p===m.control&&(p!==passTarget||aim))drive(p,dx,dz,input.run,dt);
       else tactics(p,fieldPlayers[0],fieldPlayers[1],line,dt);
     }
   }
   contacts();
   const p=m.owner;
   if(p){
     const q=nearest(team(3-p.team),p);
     if(q.challenge>0&&dist(q,p)<1.88)duel(q,p);
     const holder=m.owner;
     if(holder.speed>.02||holder!==p)untouched=exempt=false;
     if(!untouched){
       const reach=.89+holder.speed*(.14+.12*Math.sin(holder.phase)),foot=.55;
       // Carry on the outside of the boot so the ball stays visible from behind.
       ball.x=holder.x+holder.fx*reach-holder.fz*foot;
       ball.z=holder.z+holder.fz*reach+holder.fx*foot;
       boundary();
     }
   }else freeBall(dt);
 }
 lineup(user,true);
 return Object.assign(m,{tick,direction,label,chance,halfTime});
}
