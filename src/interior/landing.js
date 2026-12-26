// 教室和留言楼梯分别来自照片。转角、出口、窗外和教室背面的连接关系为示意。
// 米制，楼梯底 y=0，经 16 级到外廊 y=2.56。楼梯顶沿原照片右边转入教室走廊。
function joinInterior(room,stair){
  const G=typeof THREE==='undefined'?T:THREE;
  const level=2.56,px=10.60,pz=6.36,pi=Math.PI;
  const scene=new G.Scene();scene.name='老一中 · 教学楼内部示意';
  scene.background=new G.Color(0xd9eaf3);
  const klass=new G.Group();klass.position.y=level;klass.name='教室、外廊';
  const steps=new G.Group();steps.rotation.y=pi/2;steps.position.set(px,0,pz);steps.name='留言楼梯';
  scene.add(klass,steps);klass.userData.seats=room.scene.userData.seats;
  for(const src of room.scene.children){
    const m=src.clone();
    if(m.isLight){scene.add(m);continue}
    if(m.name==='教室与外廊'){
      // 将原来伸到第一排课桌旁的门扇完全推开，转到内墙边。仅修改副本。
      const g=m.geometry=m.geometry.clone(),a=g.attributes.position,n=g.attributes.normal;
      for(let i=0;i<a.count;i++){
        const x=a.getX(i),z=a.getZ(i);
        if(x>7){
          // 原外廊外最后一丛树占用平台侧墙，移回楼外草地。
          a.setXYZ(i,x+1.26,.62*a.getY(i)-.68,z*.81-.24);
          continue;
        }
        const leaf=Math.abs(Math.abs(x-3.676)-.535)<.001&&Math.abs(Math.abs(z-3.29)-.0295)<.001;
        const pane=Math.abs(Math.abs(x-3.676)-.41)<.001&&Math.abs(Math.abs(z-3.25)-.015)<.001;
        if((leaf||pane)&&a.getY(i)<2.42){
          a.setXYZ(i,4.05+z-3.29,a.getY(i),3.323+4.211-x);
          n.setXYZ(i,n.getZ(i),n.getY(i),-n.getX(i));
        }
      }
      g.computeBoundingSphere();g.computeBoundingBox();
    }
    klass.add(m);
  }
  for(const src of stair.scene.children){
    if(!src.isMesh)continue;
    const m=src.clone();
    if(m.name.includes('墙体和采光口')){
      const g=m.geometry=m.geometry.clone(),a=g.attributes.position;
      const idx=g.index.array,keep=[];
      // 打开顶层平台右侧原有的两层侧墙，保留正面的窗台、边框和过梁。
      for(let k=0;k<idx.length;k+=3){
        const q=[idx[k],idx[k+1],idx[k+2]];
        if(q.every(i=>a.getX(i)>.81&&a.getX(i)<.97&&a.getZ(i)<-4.325)&&
           Math.min(...q.map(i=>a.getZ(i)))<-5.8)continue;
        keep.push(...q);
      }
      g.setIndex(keep);
    }
    if(m.name.includes('窗外树梢')){
      // 裁至采光口外，避免从教室墙里穿出来。
      m.scale.set(.579,.515,1);
      m.position.set(.002,2.18,1.78);
    }
    steps.add(m);
  }
  // 统一小构件材质与顶点色。添加楼梯入口背墙、转弯平台、室内另一面和外廊对景。
  const buffers=[[],[]],colours=[[],[]],norms=[[],[]];
  const cube=new G.BoxGeometry(1,1,1).toNonIndexed(),crown=new G.IcosahedronGeometry(1,1);
  function item(x,y,z,w,h,d,col,glow=0,g=cube){
    const c=new G.Color(col),p=g.attributes.position,n=g.attributes.normal;
    for(let j=0;j<p.count;j++){
      buffers[glow].push(x+w*p.getX(j),y+h*p.getY(j),z+d*p.getZ(j));
      colours[glow].push(c.r,c.g,c.b);
      norms[glow].push(n.getX(j),n.getY(j),n.getZ(j));
    }
  }
  const wall='#e0ded8',sill='#aba9a0',steel='#758383',frame='#866e54';
  // 下层入口及墙裙。
  // 通向内院的门洞全开。
  item(12.31,2.914,6.43,3.5,.16,2.25,'#cdc8bf');
  item(12.42,2.81,6.45,.116,.052,1.22,steel);
  item(12.42,2.774,6.45,.063,.04,1.16,'#fffdf4',1);
  item(10.58,4.108,6.4,.07,2.52,2.16,'#dbd6ce');
  item(11.99,.094,7.54,3.94,.19,.046,'#473f42');
  // 外廊连接段。左边墙和尽端窗台齐平，右边延续外廊的柱和矮墙。
  item(5.51,2.481,5.14,2.44,.158,.60,'#a9a79e');
  item(4.476,4.42,5.207,.464,3.735,.69,wall);
  item(4.688,3.076,5.183,.087,1.032,.728,'#e7e4db');
  item(6.456,3.968,5.161,.507,2.921,.628,wall);
  item(6.488,4.147,5.396,.70,3.04,.15,wall);
  item(10.5,3.86,5.35,7.62,3.52,.11,'#dddcd7');
  item(4.56,4.73,7.78,.42,2.6,.26,wall);
  item(7.88,5.963,6.54,6.71,.62,2.69,wall);
  item(5.49,5.924,5.189,2.614,.746,.714,wall);
  item(5.49,5.303,5.454,1.664,.513,.164,'#cfccc5');
  item(5.48,2.565,5.409,1.55,.009,.089,'#888583');
  item(5.48,2.565,4.87,1.55,.009,.045,steel);
  item(5.45,5.491,5.12,1.05,.056,.115,'#feffff',1);
  item(4.418,4.43,4.85,.288,3.707,.144,wall);
  // 从文化墙向回看时，原本未入镜的教学面。不给未核实的班级和楼栋标号。
  item(.066,4.37,4.732,5.875,1.446,.11,steel);
  item(.066,4.37,4.667,5.776,1.346,.041,'#25544f');
  for(let i=-1;i<=1;i++)item(.066+i*1.444,4.37,4.639,.017,1.365,.044,'#6d8280');
  item(.066,3.651,4.587,5.903,.045,.195,'#99a5a1');
  item(.822,3.711,4.565,.139,.063,.077,'#937259');
  item(.58,3.68,4.544,.085,.012,.017,'#f3eada');
  item(.066,5.719,4.705,2.775,.086,.161,'#bebcb5');
  // 窗外由校园实体构成。
  for(let b=0;b<2;b++){
    const g=new G.BufferGeometry();
    for(const [key,array] of [['position',buffers[b]],['color',colours[b]],['normal',norms[b]]])
      g.setAttribute(key,new G.Float32BufferAttribute(array,3));
    const mat=b?new G.MeshBasicMaterial({vertexColors:true,toneMapped:false}):new G.MeshLambertMaterial({vertexColors:true});
    const m=new G.Mesh(g,mat);m.name=b?'室内 · 采光灯具':'室内 · 门厅、平台与教学面';scene.add(m);
  }
  cube.dispose();crown.dispose();
  // 角色中心的通行范围。台阶与外廊之间留出退步空间。前排课桌和墙之间保留单人通道。
  const walk=[
    [5.014,13.57,5.707,7.06],[4.974,5.931,4.30,6.71],
    [4.674,6.374,-5.152,4.548],[3.686,5.981,2.454,3.046],
    [-3.741,3.861,-3.739,4.245]
  ];
  const obstacles=Array.from({length:4},(_,i)=>[(i-1.5)*1.897-.862,(i-1.5)*1.897+.862,-3.683,3.65]);
  obstacles.push([-1.266,.886,3.91,4.65]); // 讲桌及人物半径
  const within=(x,z,a)=>x>=a[0]&&x<=a[1]&&z>=a[2]&&z<=a[3];
  const ok=(x,z)=>walk.some(a=>within(x,z,a))&&!obstacles.some(a=>within(x,z,a));
  function move(x,z,dx,dz){
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.049));
    dx/=n;dz/=n;
    for(let i=0;i<n;i++){
      if(ok(x+dx,z))x+=dx;
      if(ok(x,z+dz))z+=dz;
    }
    return [x,z];
  }
  function floor(x,z){
    if(z<5.683)return level;
    return Math.min(level,Math.max(0,.16*Math.ceil((px+.012-x)/.28)));
  }
  const route=[[12.42,pz],[10.74,pz],[6.27,pz],[5.56,pz],[5.56,4.45],[5.56,2.766],[4.258,2.766],[3.781,2.766],[3.781,4.063],[1.31,4.063]];
  const views={stairs:[12.42,pz,-pi/2],hall:[5.72,4.491,-2.885],room:[1.31,4.063,-2.852]};
  scene.updateMatrixWorld(true);
  return {scene,move,floor,route,views,valid:ok};
}

const room=typeof makeRoom==='function'?makeRoom():null,stair=typeof makeStair==='function'?makeStair():null;
window.schoolInterior=joinInterior(room,stair);
