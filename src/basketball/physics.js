;
// Pure campus coordinates. The preview and the live ball use the same fixed steps.
function makeBasketballPhysics(){
  const floor=.72, radius=.208, ground=floor+radius, gravity=9.81*1.75;
  const a=14*Math.PI/180, c=Math.cos(a), s=Math.sin(a);
  const hoops=[], clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
  // fieldDecor() -> hoop(). The front of the board is .44 beyond the rim centre.
  for(let court=0;court<3;court++)for(const end of [-1,1]){
    const u=(court-1)*33,v=end*(27-2.56);
    hoops.push({id:hoops.length,court,end,x:399+c*u-s*v,y:6.49,z:507+s*u+c*v});
  }
  // A rim is a range reference only. Nothing here changes the player's heading.
  function meter(d){
    return {ideal:.12+.82*Math.sqrt(d/32),window:clamp(.055-.001*d,.024,.052)};
  }
  // One short lift to put a low ball in play. No constraint on its position
  // after the hand lets go. Initial momentum is inherited only at contact.
  function gather(b,p,h,target,drop=false){
    const top=(1.52-.44*(p.basketLow||0))*h;
    const up=drop?0:Math.sqrt(2*gravity*Math.max(0,top-(b.y-ground)));
    const t=Math.max(.27,up/gravity),run=7.35*clamp(p.speed||0,0,1);
    b.vx=(drop?0:(target.x-b.x)/t)+Math.sin(p.h)*run;
    b.vz=(drop?0:(target.z-b.z)/t)+Math.cos(p.h)*run;
    Object.assign(b,{vy:up,live:true,under:-1,scored:false,carry:0});
  }
  function beatWindow(b,p,h){
    const dx=b.x-p.x,dz=b.z-p.z,low=p.basketLow||0;
    const s=(-Math.cos(p.h)*dx+Math.sin(p.h)*dz)/h,f=(Math.sin(p.h)*dx+Math.cos(p.h)*dz)/h;
    const y=(b.y-ground-(p.air||0))/h;
    const high=y>=1.02-.25*low&&Math.abs(b.vy)<=2.55;
    const reachable=f>=-.18&&f<=1.52&&Math.hypot(s,f)<=1.68&&Math.abs(s)<=1.13;
    const level=y>=.60-.24*low&&y<=2.10-.46*low;
    const span=high?.77:.29;
    return {s,f,high,reachable,level,low,left:reachable&&level&&s<=span,right:reachable&&level&&s>=-span};
  }
  function pushBall(b,p,h,hand){
    const w=beatWindow(b,p,h);
    if(!(hand<0?w.left:w.right))return false;
    const timing=Math.max(0,Math.abs(b.vy)-2);
    const side=((hand*.55-w.s)/.55+hand*.62*timing)*h;
    const forward=((.82-w.f)/.55+.40*timing)*h;
    const run=clamp(p.speed||0,0,1)*7.35*1.11,travel=p.basketTravel??p.h;
    b.vx=Math.sin(travel)*run+Math.sin(p.h)*forward-Math.cos(p.h)*side;
    b.vz=Math.cos(travel)*run+Math.cos(p.h)*forward+Math.sin(p.h)*side;
    b.vy=-4.85*Math.sqrt(h)*(1-.19*w.low);
    b.live=true;
    return true;
  }
  // While dribbling, guide horizontal velocity toward the chosen hand.
  // Vertical motion still comes from gravity and floor contact.
  function guideHand(b,p,h,side,dt,ready){
    const sx=Math.sin(p.h),cx=Math.cos(p.h),run=7.35*clamp(p.speed||0,0,1);
    const ex=(sx*.82-cx*side*.55)*h-(b.x-p.x),ez=(cx*.82+sx*side*.55)*h-(b.z-p.z);
    const k=Math.min(1,dt*14);
    b.vx+=(sx*run+3.4*ex-b.vx)*k;
    b.vz+=(cx*run+3.4*ez-b.vz)*k;
    const low=p.basketLow||0,gap=b.y-ground,top=(1.52-.44*low)*h;
    if(!ready||b.vy>.40||gap>(2.10-.46*low)*h)return false;
    if(gap<.35*h){
      if(b.vy>=-.85)b.vy=Math.sqrt(2*gravity*(top-gap));
      return false;
    }
    // Replace the energy lost on the next floor hit, even on a late tap.
    b.vx=sx*run*1.11+ex/.55;b.vz=cx*run*1.11+ez/.55;
    b.vy=-Math.sqrt(Math.max(2,2*gravity*(top/(.82**2)-gap)));
    b.live=true;
    return true;
  }
  function sight(ball,heading){
    const fx=Math.sin(heading),fz=Math.cos(heading);
    let score=Infinity,hoop,d,alignment;
    for(const h of hoops){
      const dx=h.x-ball.x,dz=h.z-ball.z,r=Math.hypot(dx,dz);
      const dot=(dx*fx+dz*fz)/Math.max(.001,r),rank=r+80*(1-dot);
      if(rank<score){score=rank;hoop=h;d=r;alignment=dot}
    }
    return {hoop,d,alignment,...meter(d)};
  }
  function setAim(a,heading,power,side=0){
    if(![heading,power,side].every(Number.isFinite))return false;
    a.heading=Math.atan2(Math.sin(heading),Math.cos(heading));
    a.power=clamp(power,0,1);a.side=clamp(side,-1,1);a.lift=2*a.power-1;
    return true;
  }
  // Resolve residual horizontal motion relative to the player's sight line.
  function shotAim(p,ball,aim){
    const speed=Math.round((p.speed||0)*1000)/1000;
    const drift=.5*clamp((speed-.08)/.92,0,1);
    const angle=(p.basketTravel??p.h??0)-aim.heading;
    return {side:-Math.sin(angle)*drift,lift:Math.cos(angle)*drift};
  }
  function launch(start,hoop,side=0,lift=0,power,heading){
    const {x,y,z}=start, dx=hoop.x-x,dz=hoop.z-z,d=Math.hypot(dx,dz);
    const fx=heading!=null?Math.sin(heading):d>.001?dx/d:-s*hoop.end;
    const fz=heading!=null?Math.cos(heading):d>.001?dz/d:c*hoop.end;
    const extra=clamp(lift,-1,1)*clamp(.29*d,2,5.8);
    let reach=d+extra;
    if(power!=null){
      const {ideal,window}=meter(d),soft=clamp(power-ideal,-window,window);
      reach=Math.max(0,32*(Math.max(0,power-soft-.12)/.82)**2+.10*soft/window+extra);
    }
    const offset=clamp(side,-1,1)*clamp(.23*d,1.65,4);
    // Choose a descending entry angle, then solve for the exact release velocity.
    const rise=hoop.y+.0325-y;
    const time=Math.sqrt(2*Math.max(1,rise+Math.max(3.5,1.1*reach))/gravity);
    return {x,y,z,vx:(fx*reach-fz*offset)/time,vz:(fz*reach+fx*offset)/time,
            vy:rise/time+.5*gravity*time,carry:0,scored:false,under:-1};
  }
  // Separate along the normal from the nearest point of the obstacle.
  function contact(b,dx,dy,dz,restitution){
    const d2=dx*dx+dy*dy+dz*dz;
    if(d2>=radius*radius||d2<1e-15)return false;
    const d=Math.sqrt(d2),sep=(radius-d)/d;
    b.x+=dx*sep;b.y+=dy*sep;b.z+=dz*sep;
    const speed=b.vx*dx+b.vy*dy+b.vz*dz;
    if(speed>=0)return false;
    const impulse=(1+restitution)*speed/d2;
    b.vx-=impulse*dx;b.vy-=impulse*dy;b.vz-=impulse*dz;
    return true;
  }
  function basket(b,h,previousY,event){
    // Closest point of the rotated 3.5 × 1.93 × .24 backboard, including edges.
    let dx=b.x-h.x,dz=b.z-h.z;
    const u=c*dx+s*dz,v=-s*dx+c*dz-.56*h.end;
    const du=u-clamp(u,-1.75,1.75), dv=v-clamp(v,-.12,.12);
    if(contact(b,c*du-s*dv,b.y-clamp(b.y,6.13,8.06),s*du+c*dv,.69))event.hit||='board';
    // Smooth the ten visual rim segments into an annulus of the same cross-section.
    dx=b.x-h.x;dz=b.z-h.z;
    const r=Math.sqrt(dx*dx+dz*dz);
    if(r>.8||Math.abs(b.y-h.y)>.3)return;
    if(r>1e-8){
      const k=1-clamp(r,.44,.58)/r;
      if(contact(b,dx*k,b.y-clamp(b.y,h.y,h.y+.065),dz*k,.63))event.hit||='rim';
    }
    const inGap=(b.x-h.x)**2+(b.z-h.z)**2<=(.44-radius+1e-6)**2;
    if(!inGap||b.scored)return;
    if(previousY<h.y&&b.y>=h.y)b.under=h.id;
    if(previousY>h.y&&b.y<=h.y&&b.vy<0&&b.under!==h.id){
      event.goal=h;b.scored=true;
      // A made shot loses lateral speed in the net instead of flying off the court.
      b.vx*=.26;b.vz*=.26;b.vy*=.76;
    }
  }
  function integrate(b,t,event){
    const oldY=b.y;
    b.x+=b.vx*t;b.z+=b.vz*t;
    b.y+=(b.vy-.5*gravity*t)*t;b.vy-=gravity*t;
    if(b.y<=ground){
      b.y=ground;
      if(b.vy<-.85){
        const roll=b.live?.86:.79;
        b.vy*=b.live?-.82:-.72;b.vx*=roll;b.vz*=roll;event.hit||='floor';
      }else{
        b.vy=0;
        const speed=Math.hypot(b.vx,b.vz);
        if(speed>0){
          const drag=Math.max(0,1-t*(1.15+.94/speed));
          b.vx*=drag;b.vz*=drag;
        }
        event.rest=b.vx===0&&b.vz===0;
      }
    }else if(b.y>5.9&&b.y<8.3){
      for(const h of hoops){
        if(Math.abs(b.x-h.x)<2.4&&Math.abs(b.z-h.z)<2.4){
          basket(b,h,oldY,event);
          break;
        }
      }
    }
  }
  function step(b,dt){
    const event={goal:null,hit:'',rest:false};
    // Carry fractions of a tick so a glancing rebound is independent of frame rate.
    const ticks=(b.carry||0)+Math.max(0,dt)*360;
    const count=Math.floor(ticks+1e-9);
    b.carry=ticks-count;
    for(let i=0;i<count;i++){
      integrate(b,1/360,event);
      if(event.rest)break;
    }
    return event;
  }
  function predict(start,hoop,side=0,lift=0,power,heading){
    const b=launch(start,hoop,side,lift,power,heading);
    const point=()=>({x:b.x,y:b.y,z:b.z});
    const points=[point()];
    let hit='',goal=null;
    for(let i=1;i<=360;i++){
      const e=step(b,1/60);
      hit||=e.hit;
      points.push(point());
      if(e.goal||e.hit==='floor'||e.rest){goal=e.goal;break}
    }
    const stride=(points.length-1)/71;
    const path=stride<=1?points:Array.from({length:72},(_,i)=>points[Math.round(i*stride)]);
    return {points:path,goal,hit};
  }
  function guide(p,b,a,last){
    const {side,lift}=shotAim(p,b,a);
    if(last&&last.side===side&&last.lift===lift&&last.power===a.power&&last.heading===a.heading&&
       last.y===b.y&&last.x===b.x&&last.z===b.z)return last;
    return {...predict(b,a.hoop,side,lift,a.power,a.heading),side,lift,power:a.power,heading:a.heading,
      x:b.x,y:b.y,z:b.z};
  }
  return {hoops,floor,radius,launch,step,predict,shotAim,sight,meter,setAim,guide,gather,beatWindow,pushBall,guideHand};
}
;
