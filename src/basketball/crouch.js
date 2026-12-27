;
// 每帧在基础步态后、持球手臂动作前调用。只叠加姿势，不移动角色根节点或球。
function basketballCrouch(p,amount){
  if(!(amount>0))return;
  const t=Math.min(1,amount),G=globalThis.THREE;
  const root=p.model.root,j=root.userData.joints;
  const torso=j?j.torso:root.getObjectByName('运动外套');
  const head=j?j.head:root.getObjectByName('面部与发型');
  const waist=j?j.pelvis:torso;
  // 校队的骨骼在 metre 节点下，校服同学的骨骼直接使用校园单位。
  const unit=j?root.userData.sport.height/1.77/j.metre.scale.y:1;
  const ground=j?-j.metre.position.y/j.metre.scale.y:0;
  const drop=.60*unit*t,back=.245*unit*t,lean=(.37-torso.rotation.x)*t;
  waist.position.y-=drop;
  waist.position.z-=back;
  torso.rotation.x+=lean;
  head.rotation.x-=.84*lean;

  const V=G.Vector3,Q=G.Quaternion;
  const foot=new V(),pole=new V(),x=new V(),y=new V(),z=new V(),up=new V();
  const basis=new G.Matrix4(),sole=new Q(),flat=new Q(),pitch=new G.Euler();
  // 根据鞋底实际顶点计算支撑高度，脚跟和脚尖接地时都不压进地面。
  function support(mesh){
    const pos=mesh.geometry.attributes.position;
    up.set(0,1,0).applyQuaternion(flat.copy(sole).invert());
    let height=0;
    for(let i=0;i<pos.count;i++){
      height=Math.max(height,-up.x*pos.getX(i)-up.y*pos.getY(i)-up.z*pos.getZ(i));
    }
    return height;
  }
  for(const s of [-1,1]){
    const k=s<0?'R':'L';
    const joint=(sport,student)=>j?j[sport+k]:root.getObjectByName(student+s);
    const thigh=joint('hip','运动裤'),shin=joint('knee','裤腿'),ankle=joint('ankle','跑鞋');
    const arm=joint('arm','上臂'),elbow=joint('fore','小臂');
    const mesh=j?ankle.children[0]:ankle;
    const a=-shin.position.y,b=-ankle.position.y;
    if(!j){thigh.position.y-=drop;thigh.position.z-=back}
    const hip=j?waist.position.y:thigh.position.y;

    // 保留原步态的支撑脚与摆动脚相位。蹲行时缩短步幅、减少提脚、稍微分腿。
    foot.copy(ankle.position).applyQuaternion(shin.quaternion).add(shin.position)
      .applyQuaternion(thigh.quaternion);
    sole.copy(thigh.quaternion).multiply(shin.quaternion).multiply(ankle.quaternion);
    const rise=Math.max(0,hip+drop+foot.y-ground-support(mesh));
    const tip=thigh.rotation.x+shin.rotation.x+ankle.rotation.x;
    sole.slerp(flat.setFromEuler(pitch.set(.36*tip,.16*s,0)),t);
    foot.x+=(.135*s*unit-foot.x)*t;
    foot.z=foot.z*(1-.42*t)+back;
    foot.y=ground+support(mesh)+rise*(1-.58*t)-hip;

    // 膝盖向前略朝外。由目标脚踝位置和实际腿长解髋、膝角，再还原脚的朝向。
    const d=G.MathUtils.clamp(foot.length(),Math.abs(a-b)+1e-5,a+b-1e-5);
    foot.normalize();
    x.set(1,0,0).applyQuaternion(thigh.quaternion);
    pole.crossVectors(foot,x).lerp(z.set(.28*s,0,1),t);
    pole.addScaledVector(foot,-foot.dot(pole)).normalize();
    const c=G.MathUtils.clamp((d*d+a*a-b*b)/(2*a*d),-1,1);
    x.crossVectors(pole,foot).normalize();
    y.copy(foot).multiplyScalar(-c).addScaledVector(pole,-Math.sqrt(1-c*c));
    z.crossVectors(x,y);
    thigh.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,z));
    shin.rotation.x=Math.acos(G.MathUtils.clamp((d*d-a*a-b*b)/(2*a*b),-1,1));
    ankle.quaternion.copy(thigh.quaternion).multiply(shin.quaternion).invert().multiply(sole);

    // 空手时两臂前伸保持平衡，后续篮球动作可以独立接管任一只手。
    arm.rotation.x+=(-.89-arm.rotation.x)*t;
    arm.rotation.z+=(.36*s-arm.rotation.z)*t;
    elbow.rotation.x+=(-1.11-elbow.rotation.x)*t;
  }
}
;
