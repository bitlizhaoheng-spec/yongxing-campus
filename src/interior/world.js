// Same scene and same actor throughout. Estimated second-storey bay behind the west stair door.
;(()=>{
 const G=THREE, school=window.__play, inn=window.schoolInterior,g=school.ground;
 const {cos,sin,hypot,PI}=Math;
 const unit=1.75,bottom=1.69,theta=103*PI/180,c=cos(theta),s=sin(theta);
 const [ox,oz]=move(467,309,-39.06+6.36*unit,18.25-13.85*unit,13);
 const world=(a,b)=>[ox+unit*(c*a-s*b),oz+unit*(s*a+c*b)];
 const local=(x,z)=>[((x-ox)*c+(z-oz)*s)/unit,(-(x-ox)*s+(z-oz)*c)/unit];
 const toYaw=y=>y-theta,exit=[424.71,318.53];
 const group=new G.Group();group.name='一中教学楼 · 二层教室、外廊及留言楼梯（位置估测）';
 group.position.set(ox,bottom,oz);group.rotation.y=-theta;group.scale.setScalar(unit);
 for(const m of [...inn.scene.children])if(!m.isLight)group.add(m);
 group.traverse(m=>{
  if(!m.isMesh)return;
  if(m.material.isMeshStandardMaterial||m.material.isMeshLambertMaterial){
   m.material=m.material.clone();
   if(m.material.vertexColors){
    m.material.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 iRoom;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n iRoom=position;');
     shader.uniforms.tripNight=tripNight;shader.uniforms.lightRows=lightRows;
     shader.uniforms.corridorLight={value:corridorLight};
     shader.fragmentShader='uniform vec4 lightRows;uniform float tripNight;uniform vec3 corridorLight;varying vec3 iRoom;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
     'float windowGlow=.39*exp(-.31*abs(iRoom.x+4.2))+.25*exp(-.35*abs(iRoom.x-6.));',
     'float grad=1.-.22*exp(-3.5*abs(iRoom.y));',
     'float grain=fract(sin(dot(floor(iRoom*391.),vec3(16.734,24.921,76.815)))*16574.237)-.5;',
     'outgoingLight=(outgoingLight*.64+diffuseColor.rgb*(windowGlow*.65+.16)*(1.-.52*tripNight))*grad*(1.+grain*.073);',
     // 走廊局部坐标与窗洞一一对应，按太阳方向投射窗柱和矮墙遮光。
     'if(iRoom.x>4.32 && iRoom.x<6.98 && iRoom.z<4.8 && iRoom.z>-5.56){',
     ' float edge=min(6.72-iRoom.x,iRoom.x-4.33);',
     ' float lightZ=iRoom.z+(6.73-iRoom.x)*corridorLight.x;',
     ' float post=abs(mod(lightZ+.4,3.38)-1.69);',
     ' float aperture=smoothstep(.13,.34,post)*smoothstep(-5.25,-4.91,lightZ)*(1.-smoothstep(4.39,4.71,lightZ));',
     ' float lightY=iRoom.y+(6.73-iRoom.x)*corridorLight.y;',
     ' float sky=aperture*smoothstep(.99,1.3,lightY)*(1.-smoothstep(3.24,3.68,lightY));',
     ' float contact=1.-.32*exp(-9.*max(.0,edge))*(1.-smoothstep(.0,.16,iRoom.y));',
     ' outgoingLight=(outgoingLight+diffuseColor.rgb*vec3(1.,.907,.714)*sky*corridorLight.z)*contact;',
     ' outgoingLight-=.58*max(outgoingLight-vec3(.81),vec3(0.));',
     ' if(iRoom.y<.012){outgoingLight*=.99+.13*grain;outgoingLight+=vec3(.023,.027,.028)*smoothstep(.03,.41,edge);}',
     ' if(iRoom.x>6.7 && iRoom.y>.11 && iRoom.y<1.06){',
     '  vec2 tile=iRoom.zy*vec2(6.4,3.2);vec2 seam=abs(fract(tile)-.5);',
     '  outgoingLight*=1.-.23*smoothstep(.47,.5,max(seam.x,seam.y));',
     ' }',
     '}',
     'if(tripNight>.001){',
     ' vec2 row=mod(iRoom.xz+vec2(1.455,1.58),vec2(2.91,3.09))-vec2(1.455,1.545);',
     ' float pool=exp(-.34*dot(row,row));',
     ' float strength=iRoom.x<4.4?.54+.43*pool:.35+.24*pool;',
     ' float lamps=mix(lightRows.x,lightRows.y,smoothstep(-2.77,-.15,iRoom.x));',
     ' lamps=mix(lamps,lightRows.z,smoothstep(.15,2.77,iRoom.x));',
     ' if(iRoom.x>4.36)lamps=lightRows.w;',
     ' outgoingLight+=diffuseColor.rgb*vec3(1.,.944,.797)*strength*grad*lamps;',
     '}',
     '#include <opaque_fragment>'].join('\n'));
    };
    m.material.customProgramCacheKey=()=>'classroom-side-ambient-1'
   }
  }
 });
 scene.add(group);group.updateMatrixWorld(true);
 const baseFloor=g.floor,baseMove=g.move;
 const inZone=(a,b)=>a<=13.835&&a>=-3.98&&b<=7.13&&b>=-5.34&&
   (a<6.71||b>5.67&&b<7.11);
 const inside=(x,z)=>Math.abs(x-ox)<21&&Math.abs(z-oz)<27&&inZone(...local(x,z));
 const foot=(a,b)=>bottom+unit*inn.floor(a,b);
 const entrance=(a,b)=>a>13.49&&a<14.25&&Math.abs(b-6.36)<.615;
 const valid=(a,b)=>entrance(a,b)||inn.valid(a,b);
 const atEast=(x,z)=>Math.abs(x-ox)<21&&Math.abs(z-oz)<28;
 g.floor=function(x,z){
   if(!atEast(x,z))return baseFloor(x,z);
   const [a,b]=local(x,z);return (inZone(a,b)&&valid(a,b)||entrance(a,b))?foot(a,b):baseFloor(x,z)
 };
 const walk=(x,z,dx,dz)=>{
  let [a,b]=local(x,z);
  const da=(dx*c+dz*s)/unit,db=(-dx*s+dz*c)/unit;
  const n=Math.max(1,Math.ceil(hypot(da,db)/.045));
  for(let j=0;j<n;j++){
   if(a>=14.21&&!entrance(a+da/n,b+db/n)){
    const [u,v]=world(a,b);return baseMove(u,v,dx*(n-j)/n,dz*(n-j)/n)
   }
   if(valid(a+da/n,b))a+=da/n;
   if(valid(a,b+db/n))b+=db/n;
  }
  return world(a,b);
 };
 g.move=(x,z,dx,dz)=>{
   if(!atEast(x,z)||Math.abs(dx)+Math.abs(dz)>1.24)return baseMove(x,z,dx,dz);
   const [a,b]=local(x,z);
   if(entrance(a,b)||inZone(a,b)&&inn.valid(a,b)){
    if(a>13.835&&((x-ox)*c+(z-oz)*s+dx*c+dz*s)/unit>13.835)return baseMove(x,z,dx,dz);
    return walk(x,z,dx,dz)
   }
   const q=baseMove(x,z,dx,dz);
   if(inside(...q)&&!valid(...local(...q)))return [x,z];
   return q
 };
 const path=[[14.14,6.36],[13.75,6.36],...inn.route];
 const sites={8:0,9:path.length-1,10:6,11:2};
 const dest=id=>id===8?exit:world(...path[sites[id]]);
 // Fast line-of-sight tests across the short indoor route keep turns outside desk rows.
 function clear(a,b,u,v){
  const n=Math.ceil(hypot(a-u,b-v)/.033);
  for(let j=0;j<=n;j++){let r=n?j/n:0;if(!valid(a+(u-a)*r,b+(v-b)*r))return false}
  return true
 }
 function route(x,z,id){
  const [a,b]=local(x,z),end=sites[id];
  let start=-1,best=Infinity;
  const pts=path.map(p=>[...p]);
  for(let i=0;i<pts.length;i++){
   const [u,v]=pts[i],d=hypot(u-a,v-b)+Math.abs(end-i)*.08;
   if(d<best&&clear(a,b,u,v)){best=d;start=i}
  }
  if(start===-1&&inn.valid(a,b)){
    const midway=[a,b<.18?-3.731:4.063];
    if(clear(a,b,...midway)&&clear(...midway,1.31,4.063))return [world(...midway),world(1.31,4.063),...route(...world(1.31,4.063),id)]
    const all=[...pts,[3.781,-3.728],[3.781,4.063],[a,-3.728],[a,4.063],[5.56,b],[3.781,b]];
    const open=[[[a,b],[]]],used=new Set();
    while(open.length){
     const [pt,q]=open.shift();
     for(let i=0;i<all.length;i++){
      if(used.has(i)||!clear(...pt,...all[i]))continue;
      used.add(i);const next=q.concat([world(...all[i])]);
      if(i===end)return next;
      open.push([all[i],next])
     }
    }
  }
  if(start===-1)start=0;
  let result=[];
  for(let i=start;;i+=Math.sign(end-start)){
   result.push(world(...pts[i]));if(i===end)break
  }
  if(id===8)result.push(exit);
  return result
 }
 function viewCamera(gc,p,yaw,tilt,auto){
  const [a,b]=local(p.x,p.z);
  const rising=b>5.54&&a<11.6&&a>5.91;
  const ang=auto?(rising?(cos(yaw+theta)<0?.19:-.38):-.088):Math.max(-1.2,Math.min(1.2,.19-tilt));
  const y=p.y+2.665+Math.min(.56,p.air*.2);
  gc.near=.045;gc.fov=72;
  gc.position.set(p.x,y,p.z);
  gc.lookAt(p.x+sin(yaw),y+Math.tan(ang),p.z+cos(yaw));
  p.model.root.visible=false;
 }
 window.onSchoolLevel=inside;
 window.floorLink={world,local,inside,route,dest,group,exit,toYaw,viewCamera,valid};
})();

