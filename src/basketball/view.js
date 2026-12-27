;
// Scene objects are created once and detached from ordinary campus play by hiding root.
function makeBasketballView(T,scene,game,physics,shade){
 const root=new T.Group();root.name='一中 · 自由篮球';root.visible=false;scene.add(root);
 const r=physics.radius,mesh=(geo,mat,parent=root)=>{
   const m=new T.Mesh(geo,mat);parent.add(m);return m
 };
 const solid=color=>new T.MeshBasicMaterial({color});
 const ring=(a,b,color)=>{
   const m=mesh(new T.RingGeometry(a,b,64),solid(color));m.rotation.x=-Math.PI/2;return m
 };
 const ball=mesh(new T.SphereGeometry(r,40,28),new T.MeshStandardMaterial({
   color:0xf47326,roughness:.76,emissive:0x481503,emissiveIntensity:.36}));
 ball.name='共享篮球';
 const line=solid(0x381d16), seam=new T.TorusGeometry(r,.0055,6,64);
 mesh(seam,line,ball);mesh(seam,line,ball).rotation.x=Math.PI/2;
 for(const sign of [-1,1]){
   const points=[];
   for(let j=0;j<96;j++){
     const a=j*Math.PI/48,x=sign*(.28+.36*Math.sin(a)**2),d=Math.sqrt(1-x*x);
     points.push(new T.Vector3(x,d*Math.cos(a),d*Math.sin(a)).multiplyScalar(r));
   }
   mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points,true),96,.0055,5,true),line,ball);
 }
 // Show a faint silhouette only where the local player occludes a live ball.
 const behind=new T.MeshBasicMaterial({color:0xff973e,transparent:true,opacity:.68,
   depthFunc:T.GreaterDepth,depthWrite:false});
 const outline=mesh(ball.geometry,behind,ball);
 outline.renderOrder=6;
 const shadow=mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
   map:shade,transparent:true,opacity:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
 shadow.rotation.x=-Math.PI/2;
 const pickup=ring(.46,.511,0xffe49a),mine=ring(.68,.72,0xafffe0);
 const rival=ring(.66,.73,0xff7754),passTarget=ring(.59,.63,0xffd474);
 const tint=solid(0x9affe0);
 const dot=new T.InstancedMesh(new T.SphereGeometry(1,10,8),tint,82);
 dot.frustumCulled=false;root.add(dot);
 const halo=ring(.46,.525,0x81ffd6),mat=new T.Matrix4();
 let last=null;
 function drawPath(pre){
   dot.visible=halo.visible=!!pre;
   if(!pre){last=null;return}
   if(pre===last)return;
   last=pre;
   const points=pre.points;
   // Separate dots by distance, so the path remains legible near the apex.
   const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(p.x,p.y,p.z)));
   const length=curve.getLength(),count=Math.min(81,Math.ceil(length/.395));
   const coords=curve.getSpacedPoints(count);
   dot.count=count;
   for(let i=1;i<=count;i++){
     const k=i===count?.106:.045+.021*i/count;
     dot.setMatrixAt(i-1,mat.makeScale(k,k,k).setPosition(coords[i]));
   }
   dot.instanceMatrix.needsUpdate=true;
   tint.color.setHex(pre.goal?0x80ffcc:0xffbf5f);halo.material.color.copy(tint.color);
   const target=points.at(-1);
   halo.position.set(target.x,pre.goal?target.y+.093:physics.floor+.051,target.z);
 }
 function place(marker,p){
   marker.visible=!!p;
   if(p)marker.position.set(p.x,(p.y??physics.floor)+.047,p.z);
 }
 const spinAxis=new T.Vector3();
 let spunAt=null;
 function draw(p,guard,recipient,time,guide=false){
   const b=game.ball;
   ball.position.set(b.x,b.y,b.z);
   outline.visible=!!p&&!game.aim&&game.distance(p,b)<2.05;
   const elapsed=Math.max(0,Math.min(.1,time-(spunAt??time)));
   spunAt=time;
   if(!game.aim&&!game.settled){
     const speed=Math.hypot(b.vx,b.vz);
     if(speed>.01){
       spinAxis.set(b.vz,0,-b.vx).normalize();
       const rate=game.flight?.type==='shot'?-5:Math.min(15,speed/r);
       ball.rotateOnWorldAxis(spinAxis,rate*elapsed);
     }
   }
   const high=b.y-physics.floor;
   shadow.scale.setScalar(.74+high*.2);shadow.material.opacity=.81/(1+.55*high);
   shadow.position.set(b.x,physics.floor+.052,b.z);
   place(pickup,!game.owner&&high<1.15?{x:b.x,z:b.z}:null);
   pickup.scale.setScalar(1+.064*Math.sin(4*time));
   place(mine,p);place(rival,guard);place(passTarget,recipient);
   drawPath(guide?game.predict():null);
 }
 let blend=0,lastTime=-1;
 function camera(gc,p,yaw,tilt,radius,time){
   const aiming=game.aim&&game.owner===p;
   const shooting=aiming||game.flight?.from===p&&game.flight.type==='shot';
   const dt=Math.max(0,time-lastTime);
   // The view follows the player's input even when a different rim becomes nearer.
   const du=Math.sin(yaw),dv=Math.cos(yaw);
   const tall=gc.aspect<.9,targetBlend=shooting?1:0;
   blend=lastTime<0?targetBlend:blend+(targetBlend-blend)*(1-Math.exp(-15*dt));
   lastTime=time;
   const mix=(a,b)=>a+(b-a)*blend;
   const back=mix(radius*(tall?1.19:1),tall?11.7:9.85);
   // Keep both hands visible on either side of the backpack while dribbling.
   const side=mix(0,tall?1.85:2.45);
   const low=p.basketLow||0,eye=mix(4.28+back*tilt-.30*low,5.42);
   const dx=-du*back-dv*side,dz=-dv*back+du*side;
   const f=ground.camera(p.x,p.z,dx,dz,p.y+2,p.y+eye);
   gc.position.set(p.x+dx*f,p.y+2+(eye-2)*f,p.z+dz*f);
   gc.fov=mix(tall?65:54,tall?65:58);
   gc.near=.075;
   const target=mix(2.47-.25*low,tall?4.05:2.68);
   const ahead=mix(1.55,tall?2.75:4.25),offset=mix(0,tall?.54:0);
   gc.lookAt(p.x+du*ahead-dv*offset,p.y+target,p.z+dv*ahead+du*offset);
   p.model.root.visible=f*back>.75;
 }
 return {root,draw,camera};
}
;
