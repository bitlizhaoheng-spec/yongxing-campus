// 校园捉迷藏 · 道具和红队标记。局部前方为 +Z，人物、路人和替身共用模型。
function hideModels(T) {
  'use strict';
  const {sin, cos, PI, sqrt} = Math, tau = 2 * PI;
  const vector = (x,y,z) => new T.Vector3(x,y,z);
  const templates = new Map(), badges = new WeakMap();
  const finish = new T.MeshStandardMaterial({vertexColors:true, roughness:.78});
  const leaves = new T.MeshStandardMaterial({vertexColors:true, roughness:.86, side:T.DoubleSide});
  const pebble = new T.SphereGeometry(1,8,5), cube = new T.BoxGeometry(1,1,1);

  // 一个固定部件合成一份带顶点色的索引网格，场上同类物体共享它。
  function batch() {
    const positions=[], normals=[], colors=[], indices=[];
    const xyz=new T.Vector3(), color=new T.Color();
    function add(geometry,tint,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0) {
      const {position,normal}=geometry.attributes, start=positions.length/3;
      const q=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz));
      const mat=new T.Matrix4().compose(vector(x,y,z),q,vector(w,h,d));
      const nm=new T.Matrix3().getNormalMatrix(mat);
      color.set(tint);
      for(let i=0;i<position.count;i++){
        xyz.fromBufferAttribute(position,i).applyMatrix4(mat);
        positions.push(xyz.x,xyz.y,xyz.z);
        xyz.fromBufferAttribute(normal,i).applyNormalMatrix(nm);
        normals.push(xyz.x,xyz.y,xyz.z);
        colors.push(color.r,color.g,color.b);
      }
      if(geometry.index)for(const i of geometry.index.array) indices.push(i+start);
      else for(let i=0;i<position.count;i++) indices.push(i+start);
    }
    function rod(tint,from,to,r,sides=7) {
      const v=to.clone().sub(from), mid=to.clone().lerp(from,.5);
      const geo=new T.CylinderGeometry(r,r,v.length(),sides);
      geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(vector(0,1,0),v.normalize()));
      add(geo,tint,mid.x,mid.y,mid.z);
    }
    function mesh(material=finish) {
      const g = new T.BufferGeometry();
      for(const [key,arr] of [['position',positions],['normal',normals],['color',colors]])
        g.setAttribute(key,new T.Float32BufferAttribute(arr,3));
      g.setIndex(indices);
      const m=new T.Mesh(g,material);
      m.receiveShadow=true;
      return m;
    }
    return {add,rod,mesh};
  }
  function surface(vertices,triangles) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setIndex(triangles);
    g.computeVertexNormals();
    return g;
  }
  // 把一系列圆角矩形逐层相连，用于有收口的桶身、盖沿和提手。
  function shell(rows,r=.05) {
    const p=[], f=[], n=16;
    for(const [y,w,d] of rows) {
      const off=p.length/3;
      for(let i=0;i<n;i++){
        const j=Math.floor(i/4), a=(j+(i%4)/3)*PI/2;
        p.push((j<2?1:-1)*(w-r)+sin(a)*r,y,(j===0||j===3?1:-1)*(d-r)+cos(a)*r);
        if(off) {
          const u=off+i, v=off+(i+1)%n;
          f.push(u-n,v-n,u, v-n,v,u);
        }
      }
    }
    const last=p.length/3-n;
    for(let i=1;i<n-1;i++)f.push(0,i+1,i,last,last+i,last+i+1);
    return surface(p,f);
  }
  function revolve(rows,n=20) {
    return new T.LatheGeometry(rows.map(([x,y])=>new T.Vector2(x,y)),n);
  }

  function basketball() {
    const b=batch(), r=.32;
    b.add(new T.SphereGeometry(r,40,26),'#dc661d',0,r,0);
    // 两条大圆与两道向内弯的球缝，直接沿球面铺弧带，避免远处跳线。
    function seam(point) {
      const p=[],f=[],n=64;
      for(let i=0;i<n;i++){
        const t=tau*i/n, a=point(t);
        const tangent=point(t+.001).sub(point(t-.001));
        const side=tangent.cross(a).normalize();
        for(const s of [-1,1]){
          const v=a.clone().addScaledVector(side,s*.026).setLength(r+.0018);
          p.push(v.x,v.y+r,v.z);
        }
        const j=2*i, k=(j+2)%(n*2);
        f.push(j,j+1,k,k,j+1,k+1);
      }
      b.add(surface(p,f),'#34241e');
    }
    seam(t=>vector(sin(t),0,cos(t)));
    seam(t=>vector(0,sin(t),cos(t)));
    for(const s of [-1,1])seam(t=>{
      const x=s*(.38+.34*sin(t)**2), m=sqrt(1-x*x);
      return vector(x,m*sin(t),m*cos(t));
    });
    b.add(pebble,'#392822',.051,r+.066,.309,.012,.012,.006);
    const m=b.mesh();
    // 微倾球缝，保持模型原点在地面。
    m.geometry.translate(0,-r,0).rotateZ(.32).rotateY(.19).translate(0,r,0);
    return m;
  }
  function recycleBin() {
    const b=batch(), dark='#13544e', base='#19856f', rim='#35ae91', metal='#afc7bd';
    b.add(shell([[.075,.39,.38],[.11,.424,.411],[1.387,.507,.49],[1.424,.51,.49]],.082),base);
    b.add(shell([[1.37,.51,.49],[1.4,.55,.537],[1.46,.55,.537],[1.475,.536,.531]]),dark);
    b.add(shell([[1.461,.544,.52],[1.479,.567,.551],[1.542,.567,.55],[1.572,.54,.522],
                 [1.633,.423,.38],[1.636,.4,.368]],.073),rim);
    for(const s of [-1,1]){
      // 后轴、塑胶轮胎、轴心、桶盖铰链及压筋。
      const wheel=(x,r,w,c)=>b.add(new T.CylinderGeometry(r,r,w,16),c,s*x,.167,-.345,1,1,1,0,0,PI/2);
      wheel(.46,.167,.1,'#303a3e');
      wheel(.514,.111,.016,dark);
      wheel(.524,.04,.011,metal);
      b.add(cube,dark,s*.39,1.434,-.542,.15,.168,.156);
      b.add(cube,base,s*.27,1.637,-.01,.045,.026,.635);
      b.add(cube,'#298f79',s*.396,.867,.465,.034,1.01,.024,.062);
      b.add(cube,dark,s*.401,1.518,-.589,.117,.17,.181);
    }
    b.rod(dark,vector(-.47,1.56,-.654),vector(.47,1.56,-.654),.05,12);
    b.add(shell([[-.046,.17,.07],[.026,.172,.074],[.05,.153,.064]],.03),base,0,1.539,.559);
    b.add(cube,'#155f53',0,1.51,.629,.261,.033,.016);
    // 白色循环箭头贴合倾斜的前板，无贴图或字体依赖。
    const arrow=new T.Shape();
    arrow.moveTo(-.15,-.044);
    for(const [x,y] of [[.053,-.044],[.053,-.085],[.191,0],[.053,.085],[.053,.044],[-.15,.044]])arrow.lineTo(x,y);
    arrow.closePath();
    for(let j=0;j<3;j++){
      const a=j*tau/3;
      const g=new T.ShapeGeometry(arrow).translate(0,-.122,0).rotateZ(a);
      b.add(g,'#edf4dc',0,.942,.467,1,1,1,.062);
    }
    for(let i=0;i<2;i++)b.add(cube,'#c8e7d2',0,.608-.048*i,.445-.003*i,.381-.105*i,.018,.01,.062);
    return b.mesh();
  }
  function flowerPot() {
    const b=batch(), plant=batch();
    b.add(revolve([[0,0],[.29,0],[.304,.017],[.305,.08],[.425,.574],[.42,.627],
                   [.39,.627],[.372,.55],[0,.55]],28),'#b55d36');
    b.add(revolve([[.409,.513],[.453,.535],[.46,.624],[.447,.656],[.388,.656],[.376,.596]],28),'#de8453');
    b.add(revolve([[.39,.435],[.402,.44],[.408,.461],[.39,.465]],28),'#edac76');
    b.add(new T.CylinderGeometry(.386,.36,.028,28),'#584132',0,.596,0);
    for(let i=0;i<12;i++){
      const a=i*2.39996;
      b.add(pebble,i%2?'#956447':'#ba8a63',sin(a)*.334,.613,cos(a)*.334,.036,.014,.027);
    }
    // 每片叶有中脊、弯曲叶尖和两侧不同的受光面。
    const greens=['#477437','#619342','#80aa47','#477f3c','#729b44'];
    for(let i=0;i<30;i++){
      const a=i*2.39996, level=i/30, length=.562-.29*level+.047*cos(i*5);
      const p=[],f=[];
      for(let j=0;j<=5;j++){
        const t=j/5, r=length*t, h=.598+t*(.55+.55*level)-t*t*(.66-.42*level);
        const d=(.087+.055*cos(i*2)**2)*sin(t*PI)**.63;
        for(const s of [-1,0,1]){
          const x=s*d+.035*sin(3*t+i)*t;
          p.push(x*cos(a)+r*sin(a),h+(s?.005*s:d*.39),r*cos(a)-x*sin(a));
        }
        if(j)for(let k=j*3;k<j*3+2;k++)f.push(k-3,k,k-2,k-2,k,k+1);
      }
      plant.add(surface(p,f),greens[i%greens.length]);
    }
    for(let i=0;i<7;i++){
      const a=i*2.39996, r=i===0?.025:.23+.102*sin(i)**2;
      const tip=vector(r*sin(a),i===0?1.52:1.2+.197*cos(i*2),r*cos(a));
      plant.rod('#558340',vector(tip.x*.18,.612,tip.z*.18),tip,.015,5);
      const q=new T.Quaternion().setFromUnitVectors(vector(0,1,0),vector(tip.x*3,1,tip.z*3).normalize());
      const color=['#ffe9cb','#ef6355','#ffbd4e'][i%3];
      for(let j=0;j<6;j++){
        const petal=pebble.clone().scale(.048,.027,.078).rotateX(-.31)
          .translate(0,.011,.064).rotateY(j*tau/6).applyQuaternion(q);
        plant.add(petal,color,tip.x,tip.y,tip.z);
      }
      const center=vector(0,.027,0).applyQuaternion(q).add(tip);
      plant.add(pebble,'#e79016',center.x,center.y,center.z,.055,.048,.055);
    }
    const root=b.mesh();
    root.add(plant.mesh(leaves));
    return root;
  }
  function hat() {
    const b=batch();
    const crown=revolve([[.244,.26],[.245,.332],[.23,.398],[.192,.48],[.118,.538],[0,.559]],24);
    b.add(crown,'#ed2f2a',0,0,-.022,.98,1,1.09);
    b.add(new T.CylinderGeometry(.246,.244,.042,28),'#be1e22',0,.279,-.022,.98,1,1.09);
    b.add(pebble,'#a92621',0,.557,-.022,.029,.019,.029);
    const visor=new T.SphereGeometry(1,20,6).scale(.231,.017,.175);
    const p=visor.attributes.position;
    for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-.72*p.getX(i)**2);
    visor.computeVertexNormals();
    b.add(visor,'#e72b21',0,.282,.221,1,1,1,.084);
    // 运动会帽徽与袖章采用同样的米黄边饰。
    b.add(new T.CylinderGeometry(.053,.053,.012,18),'#ffda74',0,.381,.237,1,1,1,PI/2-.231);
    for(const s of [-1,1])b.add(cube,'#bf2320',s*.012,.378,.245,.011,.046,.008,-.231,0,s*.59);
    return b.mesh();
  }
  function band() {
    const b=batch();
    b.add(new T.CylinderGeometry(.135,.13,.204,20),'#ec3029',0,-.21,0);
    for(const y of [-.13,-.29])b.add(new T.CylinderGeometry(.137,.137,.012,20),'#ffd06a',0,y,0);
    return b.mesh();
  }
  function copy(key,build) {
    if(!templates.has(key))templates.set(key,build());
    return templates.get(key).clone();
  }
  function prop(kind) {
    if(kind==='ball')return copy(kind,basketball);
    if(kind==='bin')return copy(kind,recycleBin);
    if(kind==='pot')return copy(kind,flowerPot);
    throw new RangeError('未知的校园道具 '+kind);
  }
  function attachSeeker(model) {
    const {root}=model;
    if(badges.has(root))return badges.get(root);
    const head=root.getObjectByName('面部与发型'), arm=root.getObjectByName('上臂1');
    const cap=copy('cap',hat), sleeve=copy('band',band);
    cap.name='校运会红帽'; sleeve.name='红袖章';
    head.add(cap); arm.add(sleeve);
    const setVisible=show=>{cap.visible=sleeve.visible=!!show};
    setVisible(false);
    badges.set(root,setVisible);
    return setVisible;
  }
  return {prop,attachSeeker};
}
