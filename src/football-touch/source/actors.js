// Load after Three.js and players/players.js. The old rig owns the walking and kicking cycle.
;((scope)=>{
  'use strict';
  const T=scope.THREE, {abs,min,max,sin,cos,sqrt,acos,atan2}=Math;
  const clamp=x=>max(0,min(1,x||0));
  const smooth=x=>(x=clamp(x), x*x*(3-2*x));
  const pulse=x=>smooth(x/.45)*smooth((1-x)/.55);

  // Share positions and indices with the library. Only the colour buffer varies by team.
  const kits={rival:new WeakMap(),mate:new WeakMap()};
  const palette={
    rival:[new T.Color('#ff2e2a'),new T.Color('#bb0922')],
    mate:[new T.Color('#00d5fb'),new T.Color('#007bd2')]
  };
  function recolour(part,source,role){
    const cache=kits[role];
    if(cache.has(source))return cache.get(source);
    const geo=new T.BufferGeometry();
    geo.setIndex(source.index);
    for(const [k,v] of Object.entries(source.attributes))geo.setAttribute(k,v);
    const color=source.attributes.color.clone(),pos=source.attributes.position;
    const [primary,shade]=palette[role];
    for(let i=0;i<color.count;i++){
      const r=color.getX(i),g=color.getY(i),b=color.getZ(i),y=pos.getY(i);
      // Preserve the neck, hands, light piping, bag badge and lettering.
      if(part==='双肩包'){
        if(r>.5)continue;
      }else if(r>b+.1 || max(r,g,b)<.14)continue;
      const c=part==='双肩包'?(y<-.31?shade:primary)
        :part==='运动外套'?(y<.39?shade:primary)
        :part.startsWith('小臂')?shade:primary;
      color.setXYZ(i,c.r,c.g,c.b);
    }
    geo.setAttribute('color',color);
    cache.set(source,geo);
    return geo;
  }
  function create(id){
    const model=scope.CampusPlayers.create(id),root=model.root;
    const find=n=>root.getObjectByName(n);
    const body=find('运动外套'),head=find('面部与发型'),scale=body.parent.scale.x;
    const sides=[-1,1].map(s=>({
      s,thigh:find('运动裤'+s),shin:find('裤腿'+s),shoe:find('跑鞋'+s),
      arm:find('上臂'+s),elbow:find('小臂'+s)
    }));
    const clothes=[body,find('双肩包'),...sides.flatMap(l=>[l.arm,l.elbow])]
      .map(mesh=>({mesh,original:mesh.geometry}));
    let uniform='player';
    function dress(role){
      if(uniform===role)return;
      uniform=role;
      for(const {mesh,original} of clothes){
        mesh.geometry=role==='rival'||role==='mate'?recolour(mesh.name,original,role):original;
      }
    }

    function pose(p,t=0){
      dress(p.role||'player');
      model.pose(t,p.speed,p.phase,p.kick,p.foot,p.face);
      // +Z forward, +X is the pupil's left. Input lean is negative toward their left.
      const free=1-pulse(p.kick||0);
      const poke=free*pulse(p.poke||0);
      const tap=(free-poke)*pulse(p.tap||0);
      const trap=(free-poke-tap)*clamp(p.trap);
      const weight=trap+tap+poke,side=p.foot==='left'?1:-1;
      const lean=-max(-1,min(1,p.lean||0))*free;
      if(!(weight||lean))return;

      const shift=.094*lean-side*(.062*trap+.029*tap+.044*poke);
      const lower=.045*abs(lean)+.036*trap+.075*tap+.275*poke;
      body.position.x+=shift;
      body.position.y-=lower;
      body.rotation.z-=.31*lean-.059*side*weight;
      body.rotation.x+=.11*trap+.07*tap+.32*poke+.046*abs(lean);
      body.rotation.y+=.145*lean+side*(.12*trap-.11*tap-.30*poke);
      head.rotation.z+=.19*lean;
      head.rotation.x+=.165*trap-.11*poke;

      // Solve the same two limb lengths as makePupil. Place the passive foot under
      // the body, bring the sole to the ball for a trap, or reach with the toe.
      for(const {s,thigh,shin,shoe,arm,elbow} of sides){
        const active=s===side,hip=thigh.position.y-lower;
        const a=thigh.rotation.x,b=a+shin.rotation.x;
        const ankleZ=-.666*sin(a)-.654*sin(b);
        const ankleY=thigh.position.y-.666*cos(a)-.654*cos(b);
        let z=ankleZ*(1-weight),y=ankleY*(1-weight),tip=(b+shoe.rotation.x)*(1-weight);
        if(active){
          z+=.76*trap+.61*tap+.955*poke;
          y+=(.14+.264/scale+.012)*trap+.19*tap+.183*poke;
          tip+=.073*trap+.129*tap+.08*poke;
        }else{
          z-=.065*trap+.093*tap+.27*poke;
          y+=.14*weight;
        }
        const h=hip-y,L2=min(1.3199**2,max(.0144,h*h+z*z));
        const knee=acos((L2-.666**2-.654**2)/(2*.666*.654));
        const upper=-atan2(z,h)-atan2(.654*sin(knee),.666+.654*cos(knee));
        thigh.position.x+=shift;
        thigh.position.y=hip;
        thigh.rotation.x=upper;
        thigh.rotation.z+=s*(active?.035:.09)*weight-.055*lean;
        shin.rotation.x=knee;
        shoe.rotation.x=tip-upper-knee;
        shoe.rotation.y+=active?s*(.073*trap+.21*tap):0;
        shoe.rotation.z-=thigh.rotation.z*max(weight,abs(lean));
        arm.rotation.z+=s*(.24*abs(lean)+.20*trap+.10*tap+.45*poke);
        arm.rotation.x+=(active?1:-1)*(.18*trap+.21*tap+.57*poke)-.13*s*lean;
        elbow.rotation.x-=.2*weight;
      }
    }
    return {root,pose};
  }
  scope.TouchActors=Object.freeze({create});
})(globalThis);
