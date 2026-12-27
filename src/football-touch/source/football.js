/* Coordinates are in metres. -Z points from the centre spot towards the south goal.
   The preview and real ball use exactly the same integrator, including walls, nets and receivers. */
(function (scope) {
  'use strict';
  const {min,max,sin,cos,hypot,abs,sign,atan2,PI,sqrt}=Math;
  const clamp=(v,a,b)=>min(b,max(a,v)), wrap=a=>atan2(sin(a),cos(a));
  const dt=1/120, R=.132, scale=1.75, L=75.5/scale, W=49.5/scale;
  const main={x:0,z:0,angle:0,length:L,mouth:6.5/scale,height:4.467/scale,r:.117/scale,depth:3.36/scale};
  const schoolAngle=166*PI/180, c=cos(schoolAngle), s=sin(schoolAngle);
  const toLocal=(x,z)=>({x:((x-296)*c-(z-336)*s)/scale,z:((z-336)*c+(x-296)*s)/scale});
  const toSchool=(x,z)=>({x:296+scale*(x*c+z*s),z:336+scale*(z*c-x*s)});
  const other={...toLocal(622,630),angle:-13*PI/180-schoolAngle+PI/2,
    length:44/scale,mouth:4/scale,height:3.5/scale,r:.21/scale,depth:3/scale};
  function terrainFrom(ground,outline){
    // Within the infield, markings are flush. Avoid querying every triangle on a long preview.
    const infield=(x,z)=>abs(x)<31 && abs(z)<50;
    function inside(x,z){
      let yes=false;
      for(let i=0,j=outline.length-1;i<outline.length;j=i++){
        const [u,v]=outline[i],[w,t]=outline[j];
        if((v>z)!==(t>z) && x<(w-u)*(z-v)/(t-v)+u) yes=!yes;
      }
      return yes;
    }
    return {
      floor(x,z){
        if(infield(x,z))return 0;
        const q=toSchool(x,z);
        return (ground.floor(q.x,q.z)-.72)/scale;
      },
      move(x,z,dx,dz){
        const q=toSchool(x,z), [u,v]=ground.move(q.x,q.z,scale*(dx*c+dz*s),scale*(dz*c-dx*s));
        return inside(u,v)?toLocal(u,v):{x,z};
      },
      wall(b){
        if(infield(b.x,b.z))return;
        const q=toSchool(b.x,b.z),n=ground.sphere(q.x,.72+b.y*scale,q.z,R*scale);
        if(n)return {x:n.x*c-n.z*s,z:n.z*c+n.x*s,over:n.over/scale};
        if(!inside(q.x,q.z)){
          const d=hypot(b.vx,b.vz)||1;
          return {x:-b.vx/d,z:-b.vz/d,over:d*dt+.001};
        }
      }
    }
  }
  const flat={floor:()=>0, move:(x,z,dx,dz)=>({x:x+dx,z:z+dz}),wall:()=>null};
  function bounce(b,x,y,z,depth,rebound){
    b.x+=x*depth;b.y+=y*depth;b.z+=z*depth;
    const v=(b.vx*x+b.vy*y+b.vz*z);
    if(v<0){
      b.vx-=(1+rebound)*v*x;b.vy-=(1+rebound)*v*y;b.vz-=(1+rebound)*v*z;
      b.spin*=.55;
    }
    return v;
  }
  function frame(b,goal,x0,z0){
    const {x,z,length,mouth,height,r,depth,angle}=goal, C=cos(angle),S=sin(angle);
    const X=(b.x-x)*C-(b.z-z)*S, Z=(b.z-z)*C+(b.x-x)*S;
    const side=sign(Z)||1,post=sign(X)||1, a=abs(X)-mouth,d=abs(Z)-length;
    if(d<-.45 || d>depth+.5 || a>.45 || b.y>height+.45)return;
    const prev=((z0-z)*C+(x0-x)*S)*side-length, prevX=(x0-x)*C-(z0-z)*S;
    function response(nx,ny,nz,over,e){
      return bounce(b,nx*C+nz*S*side,ny,nz*C*side-nx*S,over,e)
    }
    let near=abs(X)<=mouth?0:a*post, dy=b.y-height;
    if(b.y<height && abs(a)<abs(dy)){near=a*post;dy=0}
    const distance=hypot(near,dy,d);
    if(distance<r+R && distance>1e-7){
      const v=response(near/distance,dy/distance,d/distance,r+R-distance,.65);
      if(v<-.3)return 'post';
    }
    if(prev<R && d>=R && a<=-R && b.y+R<=height-r && !b.scored){
      b.scored=true;return 'goal';
    }
    if(d<=0)return;
    const slope=goal===main?.46:0, back=depth-slope*b.y;
    // A ball hitting the outer face of the net cannot score from behind.
    if(abs(a)<R && b.y<height && d<back+.04){
      const n=abs(prevX)>mouth?1:-1;
      if(response(post*n,0,0,R-a*n,.23)<-.2)return 'net';
    }
    if(a<0 && abs(d-back)<R*1.2 && b.y<height){
      const n=prev>depth-slope*(b.y-b.vy*dt)?1:-1, h=hypot(1,slope);
      if(response(0,n*slope/h,n/h,R-(d-back)*n/h,.16)<-.15)return 'net';
    }
    if(a<0 && d<back && abs(b.y-height)<R){
      const n=b.y-b.vy*dt>height?1:-1;
      if(response(0,n,0,R-(b.y-height)*n,.22)<-.15)return 'net';
    }
  }
  function advance(b,terrain,people){
    const x0=b.x,z0=b.z,ground=terrain.floor(x0,z0)+R;
    const rolling=b.y<=ground+.00001 && b.vy<=.01;
    const speed=hypot(b.vx,b.vz);
    const loss=rolling?max(0,1-dt*2.65/max(.0001,speed)):1-dt*.010*speed;
    const turn=b.spin*dt, vx=b.vx*cos(turn)-b.vz*sin(turn);
    b.vz=loss*(b.vz*cos(turn)+b.vx*sin(turn));b.vx=loss*vx;
    b.spin*=Math.exp(-(rolling?3:.63)*dt);
    if(!rolling)b.vy-=dt*(9.81+.009*speed*b.vy);
    b.x+=dt*b.vx;b.z+=dt*b.vz;b.y+=dt*b.vy;b.age+=dt;
    let event=frame(b,main,x0,z0) || frame(b,other,x0,z0);
    const n=terrain.wall(b);
    if(n && bounce(b,n.x,0,n.z,n.over,.54)<-.3)event=event||'wall';
    const h=terrain.floor(b.x,b.z)+R;
    if(b.y<=h){
      b.y=h;
      if(b.vy<-.85){
        b.vy*=-.4;b.vx*=.83;b.vz*=.83;event=event||'bounce';
      }else b.vy=0;
    }
    if(b.kind==='pass' && b.age>.065){
      for(const p of people){
        if(!p.on||p.id===b.from||b.y>p.y+.88)continue;
        if(hypot(p.x-b.x,p.z-b.z)<.68){
          b.receiver=p.id;return 'receive';
        }
      }
    }
    return event;
  }
  function create(terrain=flat){
    const people=Array.from({length:7},(_,id)=>({id,x:0,y:0,z:0,head:0,speed:0,phase:id,air:0,vy:0,kick:0,on:true}));
    const ball={};
    const game={people,ball,selected:0,yaw:0,auto:true,helpPass:true,lines:true,solo:false,
      angle:16,curve:0,lateral:0,foot:'right',pinned:-1,time:0,held:false,charge:null,pending:null,flight:false,
      emit:()=>{},terrain};
    const mainPlayer=()=>people[game.selected];
    const dir=h=>({x:sin(h),z:-cos(h)});
    const distance=(p,q)=>hypot(p.x-q.x,p.z-q.z);
    function close(){
      const p=mainPlayer();
      return distance(p,ball)<1.07 && ball.y<p.y+.84 && p.air<.23;
    }
    function settle(){
      Object.assign(ball,{vx:0,vy:0,vz:0,spin:0,kind:'',age:0,scored:false,receiver:-1,from:-1});
      game.flight=false; game.held=game.auto;
    }
    function atFoot(p,angle,reach){
      const d=dir(angle),t=terrain.move(p.x,p.z,d.x*reach+.105*cos(angle),d.z*reach+.105*sin(angle));
      Object.assign(ball,{...t,y:terrain.floor(t.x,t.z)+R});
    }
    function recall(){
      game.charge=game.pending=null;
      settle();atFoot(mainPlayer(),game.yaw,.72);
    }
    function arrange(){
      const p=mainPlayer(),spots=[[3.88,-8.5],[-5.8,-7.6],[-12.1,-3.5],[10.3,-10.1],[-6.3,6.1],[6.4,7.7]];
      let j=0;
      for(const q of people){
        if(q===p)continue;
        const [x,z]=spots[j++], a=game.yaw;
        const end=terrain.move(p.x,p.z,x*cos(a)-z*sin(a),z*cos(a)+x*sin(a));
        Object.assign(q,{...end,y:terrain.floor(end.x,end.z),head:atan2(p.x-end.x,end.z-p.z),
          speed:0,air:0,vy:0,kick:0,on:!game.solo});
      }
      game.pinned=-1;
    }
    function start(where='south'){
      const p=mainPlayer(), goal=where==='east'?other:main;
      const side=where==='north'?-1:1;
      const d=where==='centre'?0:goal.length-(where==='close'?10:where==='east'?13:17);
      game.yaw=(side<0?PI:0)-goal.angle;
      const f=dir(game.yaw);
      Object.assign(p,{x:goal.x+d*f.x-.105*cos(game.yaw),z:goal.z+d*f.z-.105*sin(game.yaw),
        head:game.yaw,speed:0,air:0,vy:0,kick:0,on:true});
      p.y=terrain.floor(p.x,p.z);
      game.angle=16;game.curve=game.lateral=0;arrange();recall();
    }
    function select(id,receive=false){
      if((id===game.selected&&!receive)||!people[id]||game.pending)return;
      const p=mainPlayer(),q=people[id];
      if(!q.on){
        Object.assign(q,{x:p.x,y:p.y,z:p.z,head:p.head,on:true});p.on=false;
      }
      game.selected=id;game.charge=null;game.pinned=-1;game.held=false;game.lateral=0;
      if(receive){
        q.head=game.yaw;settle();atFoot(q,game.yaw,.72);
      } else if(!game.solo&&!close())game.yaw=atan2(ball.x-q.x,q.z-ball.z);
      game.emit(receive?'receive':'select',id);
    }
    function target(){
      if(!game.helpPass||game.solo)return;
      const selected=people[game.pinned];
      if(selected?.on && selected!==mainPlayer())return selected;
      let best=Infinity,who;
      for(const p of people){
        if(!p.on||p===mainPlayer())continue;
        const d=distance(p,ball),a=abs(wrap(atan2(p.x-ball.x,ball.z-p.z)-game.yaw));
        const cost=a+.014*d;
        if(d>1.1 && d<34 && a<.87 && cost<best){best=cost;who=p}
      }
      return who;
    }
    // A cut across the body with the striking leg uses the inside instep.
    // Keyboard/stick side movement is measured in the view basis before turning the actor.
    function technique(){
      const foot=game.foot,side=foot==='right'?1:-1;
      const sweep=game.curve||game.lateral;
      const face=abs(sweep)<.1?'straight':side*sweep<0?'inside':'outside';
      const bend=face==='straight'?0:sweep*(face==='inside'?.42:.29);
      const label=(foot==='right'?'右脚':'左脚')+' · '+({straight:'正脚背',inside:'内脚背',outside:'外脚背'})[face];
      return {foot,face,bend,label};
    }
    function plan(kind,power=0){
      const pass=kind==='pass',t=pass?target():null,dist=t?distance(t,ball):0;
      const a=t?atan2(t.x-ball.x,ball.z-t.z):game.yaw;
      const touch=technique();
      const v=pass? (t?sqrt(2*2.65*dist+25):8.5)+power*11:(19.5+power*13)*(1-.13*abs(touch.bend));
      const angle=pass?0:game.angle*PI/180;
      const b={...ball,vx:v*cos(angle)*sin(a),vz:-v*cos(angle)*cos(a),vy:v*sin(angle),
        spin:touch.bend*(pass?.30:1),kind,age:0,scored:false,receiver:-1,from:game.selected};
      return {b,a,v,id:t?.id??-1,power,kind,...touch};
    }
    function trace(action){
      const b={...action.b},path=[],points=[];
      const point=()=>({x:b.x,y:b.y,z:b.z});
      let end='',travel=0,prev=point();path.push(prev);
      for(let i=1;i<=720;i++){
        const e=advance(b,terrain,people);
        if(i%4===0||e||(!b.vx&&!b.vz&&!b.vy)){
          const q=point();travel+=distance(prev,q);prev=q;path.push(q);
          if(e)points.push({...q,event:e});
          if(e==='receive'||e==='goal'||(!b.vx&&!b.vz&&!b.vy)||travel>67){
            end=e||'stop';break;
          }
        }
      }
      return {path,points,end,travel,receiver:b.receiver};
    }
    function begin(kind,foot=game.foot){
      if(game.pending||game.charge||(game.flight&&ball.age<.18))return false;
      if(!close()){game.emit('far');return false}
      game.foot=foot;
      game.charge={kind,start:game.time};
      return true;
    }
    function timeMouse(seconds){
      if(!game.charge)return;
      game.charge.kind=seconds<.32?'pass':'shot';
      game.charge.mouse=true;
      game.charge.power=clamp((seconds-.32)/1.02,0,1);
    }
    const strength=()=>game.charge?game.charge.power??clamp((game.time-game.charge.start-.16)/1.02,0,1):0;
    function release(kind){
      if(game.charge?.kind!==kind)return;
      const power=strength();game.charge=null;
      if(!close()){game.emit('far');return}
      const action=plan(kind,power);
      game.pending={action,wait:.115};
      const p=mainPlayer(),foot=action.foot==='right'?1:-1;
      Object.assign(p,{kick:.12,head:action.a,foot:action.foot,face:action.face,
        plantX:ball.x-.69*sin(action.a)-foot*.105*cos(action.a)-p.x,
        plantZ:ball.z+.69*cos(action.a)-foot*.105*sin(action.a)-p.z});
      game.held=false;
    }
    function step(input={}){
      game.time+=dt;
      const p=mainPlayer(),fwd=input.forward||0,right=input.right||0;
      const len=hypot(fwd,right),scale=(input.run?7.15:4.12)/max(1,len);
      const h=game.yaw,fx=fwd*sin(h)+right*cos(h),fz=-fwd*cos(h)+right*sin(h);
      let speed=0;
      const lateral=clamp(right/max(1,len)*1.33,-1,1);
      if(!game.pending){
        // Brief follow-through keeps the movement during a key/button release order change.
        if(abs(lateral)>.08){game.lateral=lateral;game.lastCut=game.time}
        else if(abs(fwd)>.05 || game.time-(game.lastCut||0)>.11)game.lateral=0;
      }
      if(!game.pending && len>.002){
        const q=terrain.move(p.x,p.z,fx*scale*dt,fz*scale*dt);
        speed=distance(q,p)/dt;p.phase+=distance(q,p)*2*PI/(1.44+speed*.145);
        Object.assign(p,q);p.y=terrain.floor(q.x,q.z);
      }
      p.speed+=(min(speed/7.15,1)-p.speed)*(1-Math.exp(-17*dt));
      if(!game.pending && p.kick===0){
        const aim=len>.02 && !game.charge?atan2(fx,-fz):h+game.lateral*.18;
        p.head+=wrap(aim-p.head)*(1-Math.exp(-20*dt));
      }
      for(const q of people){
        if(q!==p)q.speed*=.9;
        if(q.kick>0){q.kick+=dt/.39;if(q.kick>=1)q.kick=0}
        if(q.air>0||q.vy>0){
          q.vy-=dt*12;q.air=max(0,q.air+q.vy*dt);
          if(!q.air)q.vy=0;
        }
      }
      if(game.pending){
        if((game.pending.wait-=dt)<=0){
          const action=game.pending.action;
          Object.assign(ball,action.b);game.flight=true;game.pending=null;
          game.emit('kick',action);
        }
        return;
      }
      if(game.held && game.auto && p.air<.18){
        atFoot(p,p.head,.72+p.speed*(.19+.12*sin(p.phase*2)));
        return;
      }
      game.held=false;
      const e=advance(ball,terrain,people);
      if(e==='receive'){
        select(ball.receiver,true);return;
      }
      if(e)game.emit(e,ball);
      if(game.auto && p.air<.1 && distance(p,ball)<.91 && ball.y-p.y<.56 &&
        (!game.flight||ball.age>.38) && hypot(ball.vx,ball.vz)<10 && len>.02){
        settle();game.emit('trap');
      }
      if(game.flight && ball.vx===0 && ball.vz===0 && ball.vy===0)game.flight=false;
      if(game.charge&&!close())game.charge=null;
    }
    Object.assign(game,{start,arrange,recall,step,close,select,target,plan,trace,begin,release,strength,mainPlayer,technique,timeMouse,
      jump(){const p=mainPlayer();if(!p.air&&!game.pending){p.vy=3.46;game.held=false}},
      toggleAuto(){game.auto=!game.auto;game.held=game.auto&&close();if(game.held)settle()},
      toggleSolo(){game.solo=!game.solo;arrange()},
      stopCharge(){game.charge=null}
    });
    start();return game;
  }
  scope.Football={create,dt,L,W,R,scale,schoolAngle,toSchool,toLocal,terrainFrom,main,other,advance,flat,wrap,clamp};
})(globalThis);
