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
  let field=null,goals=0,ended='',vx=0,vz=0,vy=0,lift=0,cooldown=0,phase=0,dribble=false;
  const pos=ball.position;
  function local(u,v){return [field.x+u*field.c-v*field.s,field.z+u*field.s+v*field.c]}
  function target(){return field?[...local(field.length,0),'对面球门']:null}
  function place(){
    const y=ground.floor(pos.x,pos.z);
    pos.y=y+R+lift;
    shadow.position.set(pos.x,y+.021,pos.z);
    shadow.material.opacity=.42/(1+lift*1.95);
    shadow.scale.setScalar(1+lift*.32);
  }
  function reset(area,keep=false,free=null){
    if(!keep || field?.area!==area)goals=0;
    field=null;ended='';vx=vz=vy=lift=cooldown=phase=0;dribble=false;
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
  function step(dt,p,kick){
    if(!field||!group.visible)return '';
    const f=field,fx=Math.sin(p.h),fz=Math.cos(p.h),speed=Math.max(0,Math.min(1,p.speed||0));
    const d=Math.hypot(pos.x-p.x,pos.z-p.z);
    let msg='';
    if(kick&&!ended){
      if(d>2.18||lift>.65||cooldown>0)msg='far';
      else{
        const power=26.8+speed*4.8;
        vx=power*fx;vz=power*fz;vy=5.25+speed*.7;
        cooldown=.34;dribble=false;msg='kick';
      }
    }
    dt=Math.min(.16,Math.max(0,dt));
    const n=Math.max(1,Math.ceil(dt*100)),h=dt/n;
    for(let k=0;k<n;k++){
      const x=pos.x,z=pos.z;
      cooldown=Math.max(0,cooldown-h);
      const dist=Math.hypot(x-p.x,z-p.z);
      if(!ended&&cooldown<=0&&lift<.11&&speed>.025&&dist<(dribble?2.72:1.87)){
        dribble=true;phase+=h*(7+speed*6);
        const reach=1.07+.21*speed+.115*Math.sin(phase),gain=1-Math.exp(-23*h);
        pos.x+=(p.x+fx*reach-x)*gain;pos.z+=(p.z+fz*reach-z)*gain;
        vx=fx*speed*2.4;vz=fz*speed*2.4;vy=lift=0;
      }else{
        dribble=false;
        const v=Math.hypot(vx,vz);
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
      if(travel>1e-7)ball.rotateOnWorldAxis(axis.set(dz/travel,0,-dx/travel),travel/R);
      if(!ended&&(Math.abs(u)>f.length+R||Math.abs(v)>f.width+R)){
        const goal=u>f.length+R&&Math.abs(v)+R<f.mouth-.2&&lift+2*R<f.bar;
        if(goal)goals++;
        ended=msg=goal?'goal':'out';dribble=false;
      }
    }
    place();return msg;
  }
  return {group,reset,step,target,score:()=>goals,ball};
}

;

// 八方向寻路。用与键盘行走相同的墙边、地面高度和人物半径检验路径。
