/* Three.js view of the school. The campus keeps its own coordinates and original flat paint. */
function buildField(canvas){
  'use strict';
  const T=THREE,F=Football,{PI,sin,cos,min,max,abs,exp,hypot}=Math;
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(53,1,.065,1650);
  const campus=createCampus(T,scene,renderer);
  const game=makeDuel(F.terrainFrom(campus.ground,campus.outline));
  const world=new T.Group();
  world.position.set(296,.72,336);world.rotation.y=F.schoolAngle;world.scale.setScalar(F.scale);
  scene.add(world);world.updateMatrixWorld();
  const sky=new T.Mesh(new T.SphereGeometry(1100,48,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.);}',
    fragmentShader:'varying vec3 dir;\n'+document.getElementById('sky').textContent
  }));
  sky.renderOrder=-5;scene.add(sky);
  scene.fog=new T.FogExp2(0xc2deef,.00385);
  const sun=new T.DirectionalLight(0xffefd0,2.5);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:2,far:185});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias=-.00035;sun.shadow.normalBias=.025;sun.shadow.radius=2;
  scene.add(sun,sun.target,new T.HemisphereLight(0xe6f2ff,0xffe4c7,1.88));
  let seed=20180517;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  function canvasMap(size,draw){
    const c=document.createElement('canvas');c.width=c.height=size;
    draw(c.getContext('2d'),size);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
    return map;
  }
  function turf(){
    const map=canvasMap(768,(q,n)=>{
      const im=q.createImageData(n,n);
      for(let i=0;i<im.data.length;i+=4){
        const v=163+88*rand();
        im.data[i]=v;im.data[i+1]=v+6;im.data[i+2]=v+4;im.data[i+3]=255;
      }
      q.putImageData(im,0,0);
      for(let i=0;i<66000;i++){
        const u=rand()*n,v=rand()*n;
        q.strokeStyle=i%3?'rgba(252,255,211,.35)':'rgba(19,75,46,.33)';
        q.beginPath();q.moveTo(u,v);q.lineTo(u+rand()*3-1.4,v-1-rand()*4);q.stroke();
      }
    });
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.anisotropy=min(8,renderer.capabilities.getMaxAnisotropy());
    for(const obj of scene.children){
      if(!obj.isMesh||!obj.geometry.attributes.position||!obj.material.vertexColors)continue;
      obj.castShadow=false;
      if(obj.name.startsWith('地面涂绘') && obj.renderOrder===2){
        const v=obj.geometry.attributes.position,uv=[];
        for(let i=0;i<v.count;i++)uv.push(v.getX(i)/10,v.getZ(i)/10);
        obj.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
        obj.material.map=map;
        obj.material.color.setRGB(.86,.98,1.20);
      }
      if(obj.userData.obstacleOnly)obj.castShadow=true;
    }
  }
  turf();
  // Distant ridges stay outside the campus footprint. The near architecture is from the original school.
  for(let j=0;j<3;j++){
    const pts=[],cols=[],base=new T.Color([0x85afbd,0x709caf,0x598c92][j]);
    function peak(i){
      const a=i*Math.PI/160,r=800-j*95;
      const y=97-j*23+21*sin(a*4+j)+15*cos(a*9-2*j)+8*sin(18*a+j)+3*sin(51*a)+3*rand();
      return [460+r*sin(a),y,456+r*cos(a)];
    }
    let prev=peak(0);
    for(let i=1;i<=320;i++){
      const q=peak(i),u=[prev[0],-32,prev[2]],v=[q[0],-32,q[2]];
      pts.push(...u,...q,...v,...q,...u,...prev);
      for(let k=0;k<6;k++)cols.push(base.r,base.g,base.b);
      prev=q;
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    g.setAttribute('color',new T.Float32BufferAttribute(cols,3));
    scene.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide})));
  }
  const base=new T.Mesh(new T.PlaneGeometry(1800,1800),new T.MeshBasicMaterial({color:0x73a388}));
  base.rotation.x=-PI/2;base.position.set(410,-.6,437);scene.add(base);
  const smudge=canvasMap(96,(q,n)=>{
    const g=q.createRadialGradient(48,48,0,48,48,48);
    g.addColorStop(0,'#011619');g.addColorStop(.45,'rgba(5,19,32,.58)');g.addColorStop(1,'rgba(5,19,32,0)');
    q.fillStyle=g;q.fillRect(0,0,n,n);
  });
  const flatGeo=new T.PlaneGeometry(1,1).rotateX(-PI/2);
  function shade(){
    const m=new T.Mesh(flatGeo,new T.MeshBasicMaterial({map:smudge,transparent:true,depthWrite:false,opacity:.55}));
    m.renderOrder=8;world.add(m);return m;
  }
  function ring(radius,width,color,opacity=1){
    const m=new T.Mesh(new T.RingGeometry(radius-width,radius,64).rotateX(-PI/2),
      new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}));
    m.renderOrder=9;world.add(m);return m;
  }
  const models=game.people.map(p=>{
    const actor=TouchActors.create(p.id);
    actor.root.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});
    world.add(actor.root);
    return {...actor,shade:shade(),mark:ring(.52,.036,0xf7ffcf)};
  });
  const sphere=makeCampusBall(T,F.R),contact=shade();
  world.add(sphere);
  const passColor=0x52fff2,shotColor=0xffda4f;
  const paths={shot:createGuide(shotColor,false),pass:createGuide(passColor,true)};
  const history=[],trail=[];
  for(let i=0;i<15;i++){
    const crumb=new T.Mesh(new T.SphereGeometry(.032+i*.0035,7,5),
      new T.MeshBasicMaterial({transparent:true,opacity:.045+i*.043,depthWrite:false}));
    world.add(crumb);trail.push(crumb);
  }
  let trailAge=0;
  function showFlight(b){
    if(!game.flight||!game.lines||b.age<trailAge||Math.hypot(b.vx,b.vy,b.vz)<1.45)history.length=0;
    if(game.flight&&game.lines&&Math.hypot(b.vx,b.vy,b.vz)>=1.45){
      if(!history.length||history.at(-1).age!==b.age)history.push({x:b.x,y:b.y,z:b.z,age:b.age});
      while(history.length>16||history[0].age<b.age-.24)history.shift();
    }
    trailAge=b.age;
    trail.forEach((o,i)=>{
      const q=history[i+history.length-16];
      o.visible=!!q;
      if(q){o.position.set(q.x,q.y,q.z);o.material.color.setHex(b.kind==='pass'?passColor:shotColor)}
    });
  }
  const spin=new T.Vector3(),lastBall=new T.Vector3();
  const toWorld=q=>world.localToWorld(new T.Vector3(q.x,q.y,q.z));
  const toScreen=q=>{
    const a=toWorld(q).project(camera);
    return {x:(a.x*.5+.5)*innerWidth,y:(.5-a.y*.5)*innerHeight,visible:a.z<1&&a.z>-1}
  };
  function createGuide(color,isPass){
    // World-space path with constant screen-space stroke width.
    const group=new T.Group();world.add(group);
    const layers=[];
    for(const [w,col,opacity] of [[10,0x122810,.22],[6.5,color,.38],[3.5,color,1]]){
      const geo=new T.BufferGeometry(),attr=new T.BufferAttribute(new Float32Array(2048*18),3);
      attr.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',attr);
      const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:col,transparent:true,opacity,side:T.DoubleSide,depthWrite:false}));
      mesh.frustumCulled=false;mesh.renderOrder=12+layers.length;
      group.add(mesh);layers.push({mesh,w,attr,geo});
    }
    const dots=Array.from({length:4},()=>ring(.235,.047,color,.92));
    for(const o of dots)group.add(o);
    const tip=new T.Mesh(new T.RingGeometry(.78,1,44),new T.MeshBasicMaterial({color,depthWrite:false,transparent:true,side:T.DoubleSide}));
    tip.renderOrder=16;group.add(tip);
    const bullet=new T.Mesh(new T.SphereGeometry(.055,10,6),new T.MeshBasicMaterial({color:0xfffee9,transparent:true,opacity:.96,depthWrite:false}));
    bullet.renderOrder=17;group.add(bullet);
    const A=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3(),E=new T.Vector3(),normal=new T.Vector3();
    const get=(p)=>new T.Vector3(p.x,p.y+(isPass?-.063:0),p.z);
    function paint(trace,t,eye){
      const path=trace.path,tail=path.at(-1),segments=[];
      const dash=isPass?.51:1e6;
      let dist=0;
      for(let i=1;i<path.length;i++){
        const a=get(path[i-1]),b=get(path[i]),len=a.distanceTo(b);
        if(len<.00001)continue;
        let pos=0;
        while(pos<len-1e-7){
          const index=Math.floor((dist+pos+1e-6)/dash);
          const stop=min(len,(index+1)*dash-dist);
          if(index%2===0)segments.push([a.clone().lerp(b,pos/len),a.clone().lerp(b,stop/len)]);
          pos=stop;
        }
        dist+=len;
      }
      const pixel=Math.tan(camera.fov*PI/360)/innerHeight;
      for(const {w,geo,attr} of layers){
        let k=0;
        for(const [a,b] of segments){
          D.subVectors(b,a);E.subVectors(eye,a);normal.crossVectors(D,E).normalize();
          A.copy(normal).multiplyScalar(pixel*w*a.distanceTo(eye));
          B.copy(normal).multiplyScalar(pixel*w*b.distanceTo(eye));
          for(const [p,n,j] of [[a,A,1],[a,A,-1],[b,B,-1],[b,B,-1],[b,B,1],[a,A,1]]){
            attr.setXYZ(k++,p.x+j*n.x,p.y+j*n.y,p.z+j*n.z);
          }
        }
        attr.needsUpdate=true;geo.setDrawRange(0,k);
      }
      const hits=trace.points.filter(q=>q.event==='bounce'||q.event==='post'||q.event==='wall');
      dots.forEach((m,i)=>{
        const q=hits[i];m.visible=!!q;
        if(q)m.position.set(q.x,game.terrain.floor(q.x,q.z)+.036,q.z);
      });
      tip.visible=!!trace.end&&trace.end!=='receive';
      tip.position.copy(get(tail));tip.scale.setScalar(max(.12,pixel*18*eye.distanceTo(tip.position)));
      tip.quaternion.copy(world.quaternion).invert().multiply(camera.quaternion);
      const phase=(t*(isPass?.82:.64)%1)*(path.length-1),i=Math.floor(phase);
      bullet.position.copy(get(path[i])).lerp(get(path[min(i+1,path.length-1)]),phase-i);
      bullet.scale.setScalar(max(.75,pixel*9*eye.distanceTo(bullet.position)/.055));
    }
    return {group,paint};
  }
  const look={x:0,z:0,y:0,zoom:1,tilt:0,high:false,first:true,focus:false};
  const eye=new T.Vector3();
  function view(dt){
    const p=game.mainPlayer(),b=game.ball;
    const inPass=game.flight&&b.kind==='pass'&&b.age<2.6;
    const follow=look.focus||inPass;
    const k=look.first?1:1-exp(-dt*(follow?9:12));
    const weight=look.focus?1:inPass?.72:game.last===game.red.id?.42:.08;
    const range=Math.hypot(b.x-p.x,b.z-p.z);
    const lead=look.focus?1:min(weight,2.35/max(.1,range));
    look.x+=(p.x+(b.x-p.x)*lead-look.x)*k;look.z+=(p.z+(b.z-p.z)*lead-look.z)*k;
    look.y+=((follow?game.terrain.floor(b.x,b.z):p.y)+p.air*.34-look.y)*k;look.first=false;
    const narrow=innerWidth/innerHeight<.98;
    const h=game.yaw, zoom=look.zoom*(narrow?1.42:1)*(game.last===game.red.id?1+min(.40,range*.045):1);
    const back=(look.high?7.1:5.2)*zoom,offset=(look.high?1.75:narrow?1.31:1.65)*zoom;
    const rise=(look.high?10.7:4.4)*zoom;
    const dx=-sin(h)*back+cos(h)*offset,dz=cos(h)*back+sin(h)*offset;
    const P=F.toSchool(look.x,look.z),Q=F.toSchool(look.x+dx,look.z+dz);
    const ratio=campus.ground.camera(P.x,P.z,Q.x-P.x,Q.z-P.z,.72+(look.y+1.47)*F.scale,.72+(look.y+rise)*F.scale);
    eye.set(look.x+dx*ratio,look.y+1.47+(rise-1.47)*ratio,look.z+dz*ratio);
    const angle=look.high?.665:.419+look.tilt;
    const yaw=h-Math.atan2(offset,back+11.8);
    camera.position.copy(toWorld(eye));
    camera.lookAt(toWorld({x:eye.x+sin(yaw),z:eye.z-cos(yaw),y:eye.y-Math.tan(angle)}));
    camera.updateMatrixWorld();sky.position.copy(camera.position);
    const center=toWorld({x:look.x,y:0,z:look.z});
    sun.target.position.copy(center);
    sun.position.copy(center).add(new T.Vector3(-59,80,-34));
  }
  let plans={};
  function render(dt){
    view(dt);
    const b=game.ball,t=game.time;
    for(const p of game.people){
      const m=models[p.id],active=p.id===game.selected;
      m.root.visible=m.shade.visible=p.on;
      m.mark.visible=false;
      if(!p.on)continue;
      m.root.position.set(p.x,p.y+p.air+.01,p.z);
      if(p.kick){
        const fraction=min(1,max(0,(p.kick-.12)/.30),max(0,(1-p.kick)/.55));
        const weight=fraction*fraction*(3-2*fraction);
        m.root.position.x+=p.plantX*weight;m.root.position.z+=p.plantZ*weight;
      }
      m.root.rotation.y=PI-p.head;
      m.pose(p,t+p.id*.41);
      m.shade.position.set(p.x,p.y+.022,p.z);m.shade.scale.set(.95,1,.63);
      m.shade.material.opacity=.58/(1+p.air*3);
      m.mark.visible=(active||p.role==='rival') && !document.body.classList.contains('clean');
      m.mark.position.set(p.x,p.y+.031,p.z);m.mark.material.color.setHex(active?0xffee8c:0xff5942);m.mark.material.opacity=.92;
      m.mark.scale.setScalar(p.poke?1+Math.sin(PI*p.poke)*.7:1);
    }
    sphere.position.set(b.x,b.y,b.z);
    showFlight(b);
    const dx=b.x-lastBall.x,dz=b.z-lastBall.z,d=hypot(dx,dz);
    if(d>.0001&&d<3)sphere.rotateOnWorldAxis(spin.set(dz/d,0,-dx/d),d/F.R);
    lastBall.copy(sphere.position);
    const floor=game.terrain.floor(b.x,b.z),height=max(0,b.y-F.R-floor);
    contact.position.set(b.x,floor+.027,b.z);
    contact.scale.setScalar(.41+.12*height);contact.material.opacity=.83/(1+height);
    plans={};
    const near=game.close()&&!game.pending&&(!game.flight||b.age>.36)&&game.last!==game.red.id;
    for(const kind of ['pass','shot']){
      const guide=paths[kind],charging=game.charge?.kind;
      guide.group.visible=game.lines&&near&&(!charging||charging===kind)&&(!game.aim||charging||game.aim.kind===kind);
      if(!guide.group.visible)continue;
      const action=game.plan(kind,charging?game.strength():0);
      const trace=game.trace(action);
      guide.paint(trace,t,eye);
      plans[kind]={action,trace};
    }
    const target=plans.pass?.trace.receiver;
    if(target>=0){
      const m=models[target];m.mark.visible=true;m.mark.material.color.setHex(passColor);m.mark.material.opacity=1;
      m.mark.scale.setScalar(1+.035*sin(5*t));
    }
    renderer.render(scene,camera);
    return plans;
  }
  function resize(){
    const w=innerWidth,h=innerHeight;
    camera.aspect=w/h;camera.fov=w/h<.9?68:52;camera.updateProjectionMatrix();
    renderer.setPixelRatio(min(devicePixelRatio,1.65,Math.sqrt(2250000/(w*h))));
    renderer.setSize(w,h,false);
  }
  resize();addEventListener('resize',resize);
  return {game,render,look,toScreen,camera,renderer,scene,world};
}
