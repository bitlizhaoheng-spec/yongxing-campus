;(() => {
  if (window.radioBooth) return;
  // 西看台坐标。以设备桌中心为原点，x 朝 -v，z 朝 +u（操场）。
  const T = THREE, rig = new T.Group();
  const [cx, cz] = move(296,336,-86.5,0,14);
  rig.name = '一中 · 主席台校园广播站';
  rig.position.set(cx,5.875,cz);
  rig.rotation.y = 76*Math.PI/180;
  const navy = '#18293c', charcoal = '#111924', iron = '#3a4a5b', steel = '#8b999e',
        gold = '#edb159', paper = '#eee8d6', wood = '#b16d3b', oak = '#d3995a', sound = '#62d8b5';
  // 统一合并静态部件。活动灯牌和印刷面板各自保留材质。
  const pos=[], norm=[], rgb=[], ids=[];
  function part(g,x,y,z,hex,rx=0,ry=0,rz=0) {
    const offset = pos.length/3, col = new T.Color(hex);
    if(rx || ry || rz) g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)));
    g.translate(x,y,z);
    const a = g.attributes;
    pos.push(...a.position.array); norm.push(...a.normal.array);
    for(let i=0;i<a.position.count;i++) rgb.push(col.r,col.g,col.b);
    if(g.index) for(const i of g.index.array) ids.push(offset+i);
    else for(let i=0;i<a.position.count;i++) ids.push(offset+i);
    g.dispose();
  }
  function rect(x,y,z,w,h,d,c,rx=0){part(new T.BoxGeometry(w,h,d),x,y,z,c,rx)}
  function disc(x,y,z,r,h,c,rx=0){part(new T.CylinderGeometry(r,r,h,20),x,y,z,c,rx)}
  function cable(points,r,c) {
    const path = new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    part(new T.TubeGeometry(path,28,r,8,false),0,0,0,c);
  }
  function sign(name,x,y,z,w,h,width,height,draw) {
    const canvas=document.createElement('canvas');
    canvas.width=width; canvas.height=height;
    const g=canvas.getContext('2d');
    g.textAlign='center'; g.textBaseline='middle'; draw(g);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace; map.anisotropy=4;
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    m.name='一中 · 广播站 '+name; m.position.set(x,y,z); rig.add(m);
    return m;
  }

  // 浅浮雕墙牌，嵌在主席台浅色墙面，屋檐下方留出阴影缝。
  rect(0,4.32,-4.85,10.08,2.18,.16,navy);
  rect(0,4.32,-4.75,10.10,2.16,.055,'#b88752');
  sign('铭牌',0,4.32,-4.717,9.98,2.04,1500,306,g=>{
    g.fillStyle=navy; g.fillRect(0,0,1500,306);
    g.fillStyle=gold;
    [34,73,123,68,157,101,44,87,33].forEach((h,k)=>g.fillRect(78+22*k,153-h/2,11,h));
    g.fillRect(331,61,2,184);
    g.font='bold 131px "Microsoft YaHei",sans-serif'; g.fillStyle=paper;
    [...'校园广播站'].forEach((c,i)=>g.fillText(c,492+i*198,126));
    g.fillStyle=gold; g.font='bold 33px Arial,sans-serif';
    g.fillText('Y O N G X I N G     ·     C A M P U S   R A D I O',883,236);
  });

  // 木制机柜，柜门的金属把手、散热孔与橡胶脚。
  for(const s of [-1,1]) {
    const x=1.84*s;
    for(const dx of [-.38,.38])for(const z of [-.53,.53])disc(x+dx,.05,z,.09,.10,charcoal);
    rect(x,.74,0,1.06,1.30,1.36,navy);
    rect(x,.75,.689,.96,1.18,.046,iron);
    rect(x,1.12,.731,.43,.053,.05,steel);
    for(let i=0;i<5;i++)rect(x,.29+i*.073,.716,.7,.028,.012,charcoal);
    rect(x+.51*s,.74,0,.085,1.29,1.39,wood);
  }
  rect(0,.82,-.568,2.67,1.04,.114,navy);
  rect(0,1.357,0,4.87,.09,1.54,charcoal);
  rect(0,1.448,0,5.02,.13,1.66,wood);
  rect(0,1.528,0,5.04,.043,1.67,oak);
  rect(0,1.453,.835,4.94,.016,.009,'#e7b883');

  // 左侧监听终端、右侧音源机和电平表。
  const mx=-1.39;
  rect(mx,1.59,-.44,.84,.082,.5,charcoal);
  rect(mx,1.84,-.54,.18,.46,.13,iron);
  rect(mx,2.37,-.471,1.675,.977,.125,charcoal);
  sign('监听终端',mx,2.395,-.403,1.566,.854,720,392,g=>{
    g.fillStyle='#13202f';g.fillRect(0,0,720,392);
    g.fillStyle='#263b50';g.fillRect(0,0,720,65);
    g.fillStyle=paper;g.font='bold 33px Arial';g.textAlign='left';g.fillText('STUDIO   /   01',29,34);
    g.fillStyle=gold;g.font='bold 26px Arial';g.fillText('STEREO',575,35);
    for(let i=0;i<81;i++){
      const h=17+121*Math.abs(Math.sin(i*.127)*Math.cos(i*.584)*Math.sin(i*1.415));
      g.fillStyle=sound;g.fillRect(39+i*8,190-h/2,5,h);
    }
    for(let k=0;k<2;k++)for(let i=0;i<40;i++){
      g.fillStyle=i>34-k*5?'#304051':i>31?gold:sound;
      g.fillRect(39+i*16,294+29*k,13,19);
    }
  });
  for(let k=0;k<2;k++){
    const y=1.69+k*.264;
    rect(1.15,y,-.46,2.10,.268,.65,navy);
    rect(1.15,y,-.124,2.085,.239,.042,iron);
    rect(.69,y,-.098,.93,.156,.015,charcoal);
    for(let i=0;i<12;i++)rect(.32+i*.064,y,-.085,.033,.067,.013,i<9?sound:gold);
    for(let i=0;i<4;i++)disc(1.34+i*.23,y,-.073,.071,.088,i===3?steel:navy,Math.PI/2);
  }
  rect(1.15,2.106,-.46,2.12,.055,.67,charcoal);
  const live=sign('播出灯',1.65,2.29,-.265,.996,.275,432,120,g=>{
    g.fillStyle='#151d24'; g.fillRect(0,0,432,120);
    g.fillStyle='#ffffff';g.font='bold 74px Arial';g.fillText('ON AIR',215,63);
  });
  rect(1.65,2.293,-.363,1.10,.32,.19,iron);

  // 12 路混音推子，保留真实高度，靠近后可以看清旋钮和推帽。
  rect(.1,1.62,.34,2.66,.14,.86,navy);
  for(const s of [-1,1])rect(.1+1.328*s,1.63,.34,.075,.16,.88,wood);
  for(let i=0;i<12;i++){
    const x=-1.04+i*.205;
    for(let row=0;row<2;row++){
      const z=.02+row*.166;
      disc(x,1.75,z,.053,.125,row===1?steel:(i<8?'#5aa690':gold));
      rect(x,1.814,z+.025,.01,.006,.045,navy);
    }
    rect(x,1.696,.471,.028,.015,.34,charcoal);
    const z=.39+.172*Math.abs(Math.sin(i*.637));
    rect(x,1.734,z,.137,.074,.067,i<10?paper:'#ba5935');
    rect(x,1.773,z,.127,.006,.012,iron);
    rect(x,1.707,.693,.091,.035,.052,i%3===2?gold:sound);
  }
  // 鹅颈麦克风与防风海绵。
  disc(1.914,1.589,.447,.217,.082,navy);
  disc(1.914,1.658,.447,.093,.075,steel);
  cable([[1.914,1.684,.447],[1.917,2.246,.436],[1.828,2.528,.403],
         [1.572,2.692,.456],[1.365,2.706,.594]],.031,charcoal);
  const micA=new T.Vector3(1.39,2.706,.57),micB=new T.Vector3(1.038,2.728,.851);
  const unit=micB.clone().sub(micA).normalize();
  function mic(t,r,len,col){
    const mid=micA.clone().lerp(micB,t);
    const g=new T.CylinderGeometry(r,r,len,24);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),unit));
    part(g,mid.x,mid.y,mid.z,col);
  }
  mic(.17,.071,.22,steel);mic(.37,.082,.044,gold);
  mic(.75,.124,.306,charcoal);
  part(new T.SphereGeometry(.124,20,12),...micB.toArray(),charcoal);

  // 左侧耳机搁在台面上，线缆接至调音台侧面。
  const phones=[-1.91,1.664,.397];
  const [hx,hy,hz]=phones;
  cable([[hx-.236,hy,hz+.12],[hx-.336,hy,hz-.09],[hx-.23,hy,hz-.355],[hx,hy,hz-.421],
    [hx+.232,hy,hz-.355],[hx+.337,hy,hz-.09],[hx+.236,hy,hz+.12]],.049,charcoal);
  for(const s of [-1,1]){
    disc(hx+s*.212,hy-.046,hz+.129,.173,.135,charcoal);
    disc(hx+s*.212,hy+.059,hz+.129,.163,.087,iron);
    disc(hx+s*.212,hy+.107,hz+.129,.087,.01,steel);
  }
  cable([[hx+.333,hy-.072,hz+.129],[-1.428,1.57,.43],[-1.39,1.57,.19],[-1.235,1.61,.151]],.015,charcoal);

  // 体艺馆檐下双侧扩声箱，箱体中心 u=-82.75、v=±12、绝对高 11.70。
  for(const s of [-1,1]){
    const x=12*s,y=5.825,z=3.75;
    rect(x,8.012,z,1.98,.16,.64,iron);
    for(const side of [-1,1]){
      rect(x+side*.832,6.84,z,.074,2.224,.21,iron);
      rect(x+side*.769,y,z,.10,.199,.24,steel);
    }
    rect(x,y,z,1.446,2.37,1.06,navy);
    rect(x,y,z+.535,1.338,2.238,.051,charcoal);
    for(const [dy,r] of [[-.431,.542],[.643,.337]]){
      disc(x,y+dy,z+.57,r,.05,steel,Math.PI/2);
      disc(x,y+dy,z+.601,r*.94,.044,iron,Math.PI/2);
      disc(x,y+dy,z+.63,r*.69,.031,navy,Math.PI/2);
      disc(x,y+dy,z+.651,r*.341,.038,charcoal,Math.PI/2);
    }
    rect(x,y-1.042,z+.574,.31,.064,.041,gold);
  }
  const geometry=new T.BufferGeometry();
  for(const [name,values] of [['position',pos],['normal',norm],['color',rgb]])
    geometry.setAttribute(name,new T.Float32BufferAttribute(values,3));
  geometry.setIndex(ids);
  const assembly=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.68}));
  assembly.name='一中 · 广播设备与檐下音箱';
  assembly.castShadow=assembly.receiveShadow=true;
  rig.add(assembly);
  const shade=document.createElement('canvas');shade.width=384;shade.height=176;
  const pen=shade.getContext('2d');
  pen.fillStyle='#2a1921';pen.filter='blur(17px)';pen.globalAlpha=.4;
  pen.fillRect(49,38,286,100);pen.filter='blur(6px)';pen.globalAlpha=.62;
  for(const x of [59,270])pen.fillRect(x,47,55,82);
  const foot=new T.Mesh(new T.PlaneGeometry(6.7,3.05),new T.MeshBasicMaterial({
   map:new T.CanvasTexture(shade),transparent:true,depthWrite:false
  }));
  foot.name='一中 · 广播桌下接触阴影';foot.rotation.x=-Math.PI/2;foot.position.y=.017;
  rig.add(foot);
  scene.add(rig);
  rig.updateMatrixWorld(true);
  const setLive=on=>live.material.color.set(on?'#ff6544':'#849595');
  setLive(false);
  window.radioBooth={setLive};
})();
