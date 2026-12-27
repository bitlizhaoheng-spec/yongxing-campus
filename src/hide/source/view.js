// Three.js presentation. All positions below are in the 14° court frame.
function hideView(){
  const $=s=>document.getElementById(s);
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  $('view').appendChild(renderer.domElement);
  const camera=new T.PerspectiveCamera(52,1,.09,320);
  scene.fog=new T.FogExp2(0xe0eee7,.0069);
  const sun=new T.DirectionalLight(0xffedcf,2.03);
  sun.target.position.set(426,0,532);sun.position.set(378,106,590);
  sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-117,right:117,top:90,bottom:-90,near:1,far:295});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-.00036;sun.shadow.normalBias=.105;
  scene.add(sun,sun.target,new T.HemisphereLight(0xf4faff,0xffe6ca,1.61));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  const sky=new T.Mesh(new T.SphereGeometry(265,28,14),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,vertexShader:
    'varying float h; void main(){h=position.y/265.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying float h;void main(){gl_FragColor=vec4(mix(vec3(.94,.96,.88),vec3(.34,.68,.89),smoothstep(-.09,.53,h)),1.);}'
  }));
  sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
  for(const key of Object.keys(parts))delete parts[key];
  const group=new T.Group();group.position.set(399,0,507);group.rotation.y=-14*Math.PI/180;
  group.add(camera);scene.add(group);
  group.updateMatrixWorld(true);
  const models=hideModels(T), actors=new Map();
  const shade=document.createElement('canvas');shade.width=shade.height=96;
  const ctx=shade.getContext('2d'),gr=ctx.createRadialGradient(48,48,2,48,48,48);
  gr.addColorStop(0,'#121d1bde');gr.addColorStop(.5,'#1a242089');gr.addColorStop(1,'#1b241d00');
  ctx.fillStyle=gr;ctx.fillRect(0,0,96,96);
  const plane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,opacity:.73,depthWrite:false});
  const ring=new T.Mesh(new T.RingGeometry(.84,.92,48).rotateX(-Math.PI/2),
      new T.MeshBasicMaterial({color:0xffffef,transparent:true,opacity:.98,depthWrite:false}));
  group.add(ring);ring.visible=false;
  const edges=new T.Group();group.add(edges);
  const boundary=new T.MeshBasicMaterial({color:0xfce789,transparent:true,opacity:.81,depthWrite:false});
  const strips=[];
  arena.outline.forEach(([x,z],i,a)=>{
    const [X,Z]=a[(i+1)%a.length],len=Math.hypot(X-x,Z-z),n=Math.ceil(len/2.5);
    for(let j=0;j<n;j++){
      const k=(j+.5)/n,u=x+(X-x)*k,v=z+(Z-z)*k;
      const strip=new T.Mesh(plane,boundary);
      strip.scale.set(1.65,1,.16);strip.rotation.y=-Math.atan2(Z-z,X-x);
      strip.position.set(u,arena.floor(u,v)+.06,v);edges.add(strip);strips.push(strip);
    }
  });
  function newActor(id){
    const root=new T.Group(), shadow=new T.Mesh(plane,mat), foot=new T.Mesh(plane,mat.clone());
    root.add(shadow,foot);group.add(root);
    const a={root,shadow,foot,kind:null,rig:null,looks:{},phase:id*2.7};
    actors.set(id,a);return a;
  }
  function dress(a,kind,style){
    const key=kind==='student'?kind+style:kind;
    if(a.kind===key)return;
    if(a.rig)a.rig.root.visible=false;
    if(!a.looks[key]){
      let model;
      if(kind==='student'){
        model=makePupil([1,3,6].includes(style),style);
        model.seek=models.attachSeeker(model);
      }else model={root:models.prop(kind)};
      model.root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true}});
      a.looks[key]=model;a.root.add(model.root);
    }
    a.rig=a.looks[key];a.rig.root.visible=true;a.kind=key;
    const size=a.size=kind==='student'?1:kind==='ball'?.37:.74;
    a.shadow.scale.set(1.34*size,1,3.02*size);a.shadow.rotation.y=-.54;
    a.foot.scale.set(1.64*size,1,1.32*size);a.foot.position.set(0,.055,0);
  }
  let frame=0,mine=-1,target=null,stamp=0;
  function apply(rows,self,focus,reset=false){
    if(reset){for(const a of actors.values())a.root.visible=false}
    frame++;mine=self;target=focus;
    for(const [id,x,z,h,speed,k,style,role,air=0] of rows){
      const a=actors.get(id)||newActor(id);
      if(!a.root.visible || a.frame==null || Math.hypot(a.x-x,a.z-z)>5){
        a.x=x;a.z=z;a.h=h;a.speed=speed;
        a.air=air;
      }
      a.root.visible=true;a.frame=frame;
      a.nextAir=air;
      if(!air)a.air=0;
      dress(a,k,style);if(reset)a.rig.root.visible=true;a.rig.seek?.(!!role);
      a.tx=x;a.tz=z;a.th=h;a.v=speed;
    }
    for(const a of actors.values())if(a.frame!==frame)a.root.visible=false;
  }
  const intro=[
    [0,2,1.25,-.27,0,'student',2,1],[1,3.9,-.45,-.52,0,'student',1,0],
    [2,1.08,2.25,.18,0,'ball',0,0],[3,3.99,2.55,-.46,0,'pot',0,0],
    [4,5.2,.05,-.32,0,'bin',0,0],[5,-1.25,-6,1.73,0,'student',4,0],
    [6,1.9,-11,-1.53,0,'student',5,0],[7,8.7,-14,.2,0,'student',6,0],
    [8,-10,0,0,0,'ball',0,0],[9,.55,-15,.2,0,'ball',0,0],
    [10,12,-17,.22,0,'student',4,0],[11,-8,-12,2.18,0,'student',3,0]
  ];
  function lobby(){apply(intro,-1,null,true);edges.visible=false;ring.visible=false;stamp=0}
  const lerp=(a,b,k)=>a+(b-a)*k;
  const observer=new T.Vector3();
  let prevX=0,prevZ=0;
  function render(dt,yaw,tilt,force=false){
    const now=performance.now()/1000, home=mine<0, self=actors.get(mine);
    if(!home&&!self)return;
    if(home && now-stamp<.12&&!force)return;
    stamp=now;
    const k=1-Math.exp(-20*dt);
    for(const [id,a] of actors){
      if(!a.root.visible)continue;
      const blend=mine===id?Math.max(.45,k):k;
      a.x=lerp(a.x,a.tx,blend);a.z=lerp(a.z,a.tz,blend);
      a.h+=Math.atan2(Math.sin(a.th-a.h),Math.cos(a.th-a.h))*k;
      a.speed=lerp(a.speed,a.v,k);
      const y=arena.floor(a.x,a.z);
      a.root.position.set(a.x,y+.02,a.z);a.rig.root.rotation.y=a.h;
      // Lift only the prop. The ground shadow, catch ring and camera stay put.
      a.air=lerp(a.air,a.nextAir,1-Math.exp(-42*dt));
      a.rig.root.position.y=a.air;
      a.shadow.position.set(.55*a.size+.31*a.air,.042,-.9*a.size-.64*a.air);
      a.foot.material.opacity=mat.opacity*Math.exp(-4*a.air);
      if(a.rig.pose){
        a.phase+=dt*a.speed*6.283/(2.06+1.32*Math.max(0,(a.speed-2.95)/4.4));
        a.rig.pose(now+id*1.16,Math.min(1,a.speed/7.35),a.phase,false);
      }
    }
    if(home){
      const w=innerWidth/innerHeight;
      camera.fov=w<1?60:46;
      camera.position.set(-.6,3.22,9.3);camera.lookAt(...worldPoint(w<1?2:.05,2.23,-1.1));
    }else{
      camera.fov=innerWidth<innerHeight?73:58;
      const x=self.x,z=self.z,eye=self.root.position.y+(self.kind==='ball'?1.08:1.93);
      const r=6.65,dx=-Math.sin(yaw)*r,dz=-Math.cos(yaw)*r,dy=tilt*r;
      const fraction=arena.camera(x,z,dx,dz,eye,eye+dy);
      camera.position.set(x+dx*fraction,eye+dy*fraction,z+dz*fraction);
      camera.lookAt(...worldPoint(x+Math.sin(yaw)*2,eye-.14,z+Math.cos(yaw)*2));
      self.rig.root.visible=fraction>.23;
      // Keep the camera unobstructed when a classmate walks directly through
      // the space between the lens and the player.
      for(const a of actors.values()){
        if(!a.root.visible||a===self)continue;
        const u=a.x-x,v=a.z-z,back=(u*dx+v*dz)/r;
        a.rig.root.visible=!(back>1.1&&back<r*fraction+.4&&Math.abs(u*dz-v*dx)<r*.68);
        if(target!=null&&a===actors.get(target))a.rig.root.visible=true;
      }
      edges.visible=true;
      if(Math.hypot(prevX-x,prevZ-z)>2||force||prevX===0&&prevZ===0){
        for(const strip of strips)strip.visible=Math.hypot(strip.position.x-x,strip.position.z-z)<24;
        prevX=x;prevZ=z;
      }
      const q=actors.get(target);ring.visible=!!q?.root.visible;
      if(ring.visible)ring.position.copy(q.root.position).y+=.09;
    }
    camera.updateProjectionMatrix();camera.getWorldPosition(observer);
    sky.position.copy(observer);renderer.render(scene,camera);
  }
  function worldPoint(x,y,z){return group.localToWorld(new T.Vector3(x,y,z)).toArray()}
  function resize(){
    const w=innerWidth,h=innerHeight;
    renderer.setPixelRatio(Math.min(1.5,devicePixelRatio,Math.sqrt(1950000/(w*h))));
    renderer.setSize(w,h,false);camera.aspect=w/h;stamp=0;
  }
  addEventListener('resize',resize);resize();lobby();
  return {lobby,apply,render};
}
