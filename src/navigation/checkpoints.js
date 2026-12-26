function gameQuest(scene,ground) {
  const G=typeof THREE==='undefined'?T:THREE;
  const group=new G.Group(), badge=new G.Group();
  group.name='校园打卡点';
  group.visible=false;
  group.add(badge);
  scene.add(group);
  const flat=(color,alpha=1)=>new G.MeshBasicMaterial({
    color,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1,
    side:G.DoubleSide,toneMapped:false
  });
  function put(parent,geo,material){
    const m=new G.Mesh(geo,material);
    parent.add(m);
    return m;
  }
  const gold=flat(0xffcb28), light=flat(0xfff8c9), amber=flat(0xb86a0e);
  function ring(inside,outside,y,mat){
    const m=put(group,new G.RingGeometry(inside,outside,72),mat);
    m.rotation.x=-Math.PI/2;
    m.position.y=y;
    return m;
  }
  // 留空中央，不遮住圆心、白线或角色的鞋底。
  ring(1.305,1.555,.177,amber);
  ring(1.338,1.518,.181,gold);
  ring(1.368,1.409,.185,light);
  const halo=ring(1.545,1.645,.176,flat(0xffdb58,.44));
  // 双面金章，两面均有浅浮雕五角星。
  const metal=new G.MeshStandardMaterial({
    color:0xffbd26,roughness:.35,metalness:.23,
    emissive:0xae5109,emissiveIntensity:.4
  });
  const rim=put(badge,new G.CylinderGeometry(.595,.595,.145,36),metal);
  rim.rotation.x=Math.PI/2;
  const border=new G.TorusGeometry(.533,.055,8,36);
  const field=new G.CircleGeometry(.489,36);
  const enamel=flat(0xea8e12);
  const outline=new G.Shape();
  for(let i=0;i<10;i++){
    const a=Math.PI*(.5+.2*i),r=i%2?.187:.403;
    if(!i)outline.moveTo(0,r);
    else outline.lineTo(r*Math.cos(a),r*Math.sin(a));
  }
  outline.closePath();
  const star=new G.ExtrudeGeometry(outline,{
    depth:.028,bevelEnabled:true,bevelThickness:.014,bevelSize:.014,bevelSegments:1
  });
  for(const sign of [-1,1]){
    const front=new G.Group();
    badge.add(front);
    if(sign<0)front.rotation.y=Math.PI;
    put(front,border,gold).position.z=.078;
    put(front,field,enamel).position.z=.077;
    put(front,star,[light,gold]).position.z=.092;
  }
  function point(goal){
    if(!goal){group.visible=false;return}
    const [x,z,name]=goal;
    group.position.set(x,ground.floor(x,z),z);
    group.userData.place=name;
    group.visible=true;
  }
  function update(time){
    badge.position.y=2.62+.145*Math.sin(time*2.24);
    badge.rotation.y=time*1.29;
    badge.rotation.z=.065*Math.sin(time*1.48);
    const pulse=.5-.5*Math.cos(time*2.24);
    halo.scale.setScalar(1+.145*pulse);
    halo.material.opacity=.47-.4*pulse;
  }
  update(0);
  return {group,point,update};
}

;
