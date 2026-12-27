;
// 在普通步态之后叠加手臂动作。目标是世界坐标中的球心，角色的右手在局部 -X。
const basketballPose=(()=>{
  const G=globalThis.THREE, rigs=new WeakMap(), clamp=G.MathUtils.clamp;
  const vector=()=>new G.Vector3();
  const inverse=new G.Matrix4(), toShoulders=new G.Matrix4(), basis=new G.Matrix4();
  const ball=vector(), palm=vector(), pole=vector(), axis=vector(), y=vector(), z=vector();
  const rotation=new G.Quaternion();

  function rigFor(root){
    const joints=root.userData.joints;
    const arms=[-1,1].map(s=>{
      const key=s<0?'R':'L';
      const arm=joints?joints['arm'+key]:root.getObjectByName('上臂'+s);
      const elbow=joints?joints['fore'+key]:root.getObjectByName('小臂'+s);
      const mesh=joints?elbow.children[0]:elbow;
      const upper=-elbow.position.y, scale=joints?upper/.31:1;
      return {s,arm,elbow,mesh,upper,original:mesh.geometry,
        fore:joints?.262*scale:.415, hand:joints?.06*scale:.078};
    });
    rigs.set(root,arms);
    return arms;
  }

  // 两套原模型都把手和前臂放在同一网格。仅给正在拍球或压腕的角色做局部弯曲，
  // 每次取原始顶点，避免累积误差，也不改动其他角色共用的校服几何。
  function wrist(a,angle){
    if(!angle){a.mesh.geometry=a.original;return}
    if(!a.flex){
      a.flex=a.original.clone();
      a.vertices=[];
      const pos=a.original.attributes.position;
      for(let i=0;i<pos.count;i++)if(pos.getY(i)<-a.fore)a.vertices.push(i);
    }
    a.mesh.geometry=a.flex;
    if(a.lastAngle===angle)return;
    a.lastAngle=angle;
    const src=a.original.attributes, dst=a.flex.attributes;
    const c=Math.cos(angle),s=Math.sin(angle);
    for(const i of a.vertices){
      const py=src.position.getY(i)+a.fore,pz=src.position.getZ(i);
      const ny=src.normal.getY(i),nz=src.normal.getZ(i);
      dst.position.setY(i,c*py-s*pz-a.fore).setZ(i,s*py+c*pz);
      dst.normal.setY(i,c*ny-s*nz).setZ(i,s*ny+c*nz);
    }
    dst.position.needsUpdate=dst.normal.needsUpdate=true;
  }

  // 在肩关节的父坐标系内解两段骨骼。把手掌角度纳入有效前臂长度，
  // 再用肘部朝向确定弯曲平面。手够不到球时限制伸展，不拉长手臂。
  function solve(a,curl,weight){
    const {arm,elbow,upper,fore,hand}=a;
    const run=fore+hand*Math.cos(curl),rise=hand*Math.sin(curl),lower=Math.hypot(run,rise);
    palm.applyMatrix4(toShoulders).sub(arm.position);
    const distance=clamp(palm.length(),Math.abs(upper-lower)+.035,upper+lower-.002);
    if(palm.lengthSq()<1e-8)palm.set(0,0,1);
    palm.normalize();
    pole.transformDirection(toShoulders);
    pole.addScaledVector(palm,-pole.dot(palm));
    if(pole.lengthSq()<1e-6){
      pole.set(0,1,0);
      if(Math.abs(palm.y)>.95)pole.set(0,0,1);
      pole.addScaledVector(palm,-pole.dot(palm));
    }
    pole.normalize();
    const cosA=clamp((upper*upper+distance*distance-lower*lower)/(2*upper*distance),-1,1);
    axis.crossVectors(palm,pole).normalize();
    y.copy(palm).multiplyScalar(-cosA).addScaledVector(pole,-Math.sqrt(1-cosA*cosA));
    z.crossVectors(axis,y);
    rotation.setFromRotationMatrix(basis.makeBasis(axis,y,z));
    arm.quaternion.slerp(rotation,weight);
    const bend=Math.acos(clamp((distance*distance-upper*upper-lower*lower)/(2*upper*lower),-1,1));
    elbow.rotation.x+=weight*(-bend-Math.atan2(rise,run)-elbow.rotation.x);
    wrist(a,curl*weight);
  }

  return function basketballPose(p,mode,target,side=0,lift=0,amount=1){
    const root=p.model.root, cache=rigs.get(root);
    if(!mode||!target||amount<=0){
      if(cache)for(const a of cache)wrist(a,0);
      return;
    }
    const arms=cache||rigFor(root),torso=arms[0].arm.parent;
    torso.updateWorldMatrix(true,false);
    inverse.copy(root.matrixWorld).invert();
    ball.copy(target).applyMatrix4(inverse);
    toShoulders.copy(torso.matrixWorld).invert().multiply(root.matrixWorld);
    // 球的尺寸固定，学生身高不同。校队内部的米制缩放由 toShoulders 处理。
    const unit=1/root.scale.x, h=(root.userData.sport?.height||1.77)/1.77;
    for(const a of arms){
      const s=a.s,right=s<0;
      let curl=0;
      palm.copy(ball);
      if(mode==='dribble'){
        // side 按玩家视角记号，负数为左手，正数或省略为右手。
        if(s!==(side<0?1:-1)){wrist(a,0);continue}
        // 球脱手后手臂继续向下压，再收回。掌心不追到地板上。
        const drop=.52*(p.basketLow||0),minHand=(1.41-drop)*h;
        const v=ball.y+.245*unit-minHand;
        palm.y=minHand+.5*(v+Math.hypot(v,.115));
        palm.z-=.045*unit;
        pole.set(s*.66,-.5,-1);
        curl=.22+.52*clamp(((1.97-drop)*h-palm.y)/(.58*h),0,1);
      }else if(mode==='hold'){
        // 双手从球的两侧略向下托住，肘部朝外。球心已随蹲姿下移。
        palm.x+=s*.216*unit;
        palm.y-=.065*unit;
        palm.z-=.09*unit;
        pole.set(s*.62,-.9,-.45);
        curl=.12;
      }else if(mode==='aim'||mode==='follow'){
        const release=mode==='follow';
        if(right){
          palm.x-=(.097+.031*side)*unit;
          palm.y-=(.17-.032*lift)*unit;
          palm.z-=(.142+.026*lift)*unit;
          pole.set(-.22-.17*side,-1,.18+.27*lift);
          curl=release?1.23:.29+.18*lift;
        }else{
          palm.x+=(release?.38:.226)*unit;
          palm.y-=(release?.29:.033)*unit;
          palm.z-=.098*unit;
          pole.set(.72-.14*side,-1,.09+.16*lift);
          curl=release?.12:-.09;
        }
      }else if(mode==='reach'){
        if(ball.x*s<-.28*h){wrist(a,0);continue}
        palm.x+=s*.167*unit;
        palm.z=Math.max(.19*h,ball.z-.15*unit);
        palm.y=Math.max((1.16-.60*(p.basketLow||0))*h,ball.y+.075*unit);
        pole.set(.64*s,-1,-.41);
      }else{wrist(a,0);continue}
      solve(a,curl,clamp(amount,0,1));
    }
  };
})();
