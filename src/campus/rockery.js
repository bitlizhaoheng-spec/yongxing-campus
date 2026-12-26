// 旧图 wx1814 和 2026-10-02 两角度。对应关系为左侧方砖、圆池，右侧叠石、苏铁及水面。
;(()=>{
 const prev=active,[X,Z]=move(445,588,39,0,13),a=193,g=axis(X,Z,a),at=(u,v)=>move(X,Z,u,v,a);
 let rseed=8627;const r=()=>((rseed=rseed*16807%2147483647)/2147483647),pick=ls=>ls[Math.floor(r()*ls.length)];
 const TAU=2*Math.PI,geo=new T.IcosahedronGeometry(1,0);
 const dot=(u,v,y,w,d,h,c)=>stamp(geo,...at(u,v),y,w,d,h,r()*360,c);
 const rod=(x,v,y,X,V,Y,w,c)=>{
  const D=new T.Vector3(X-x,Y-y,V-v),L=D.length();
  const b=new T.CylinderGeometry(w*.62,w,L,6).toNonIndexed();
  b.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),D.normalize()));
  stamp(b,...at((x+X)/2,(v+V)/2),(y+Y)/2,1,1,1,a,c);b.dispose()
 };
 layer('一中 · 南园浅砖与弧形花池');
 g(0,0,28,19,.34,'#989789',.64);
 // 一整块可行走的砖地。细缝在材质中按局部坐标绘制，避免每块砖都进入碰撞网格。
 g(0,0,28,19,.051,'#d1cbbd',.98);
 const greens=['#425b31','#547039','#627a37','#365536','#284528','#48612e'];
 function bed(u,v,R){
   disk(...at(u,v),R-.23,.74,'#614f39',1.02);
   for(let k=0;k<3;k++)for(let j=0;j<32;j++){
    let t=(j+.5*(k%2))/32*TAU;
    box(...at(u+R*C(t),v+R*S(t)),.38,R*.192,.272,pick(['#b5b5a5','#929887','#858776','#acaa9d','#b4ac97']),a+t/rad,1.03+k*.284);
   }
 }
 bed(-5.62,1.14,3.7);bed(-7.7,-5.9,3.01);
 layer('一中 · 南园松枝及绿篱');
 for(const [x,z,s] of [[-5.95,1.05,1],[-7.9,-5.83,.78]]){
   rod(x,z,1.35,x+.29,z,5.72*s,.31,'#544335');
   for(let i=0;i<10;i++){
    let t=2.4*i,L=(1-i*.080)*2.2*s,u=x+C(t)*L,v=z+S(t)*L,h=3.26+i*.46*s;
    rod(x+.17,z,h-1.02,u,v,h,.147,'#665139');
    for(let j=0;j<44;j++){
     let b=r()*TAU,k=Math.sqrt(r())*1.57*(i>6?.73:1);
     dot(u+C(b)*k,v+S(b)*k,h+.27*(1-k)+.17*r(),.35+r()*.4,.43+r()*.26,.18+r()*.19,pick(k>1?greens:greens.slice(1,4)));
    }
   }
 }
 for(let i=0;i<310;i++){
  let t=r()*TAU,k=Math.sqrt(r())*3.23;
  dot(-5.62+C(t)*k,1.14+S(t)*k,1.97+r()*.36,.43,.48,.35,pick(greens));
 }
 for(let i=0;i<17;i++){
   let x=-13+r()*26,z=-8.26+r()*2.1;
   if(x<.3&&x>-10)continue;
   stamp(ball,...at(x,z),2.7,2.48,1.88,1.9,r()*300,pick(greens));
 }
 // 不规则岸线，按照片排放圆石。水面不规则多边形上叠加轻微高光。
 layer('一中 · 南园池岸');
 const edge=t=>[6.68+(5.12+.59*S(3*t))*C(t),-.72+(5.59+.41*C(5*t))*S(t)];
 const line18=Array.from({length:72},(_,j)=>at(...edge(j*TAU/72)));
 // 岸石内嵌矮柱供角色碰撞检测。
 shape(line18,.61,'#443e34',.43);
 let shapeW=new T.Shape(line18.map(([x,z])=>new T.Vector2(x,-z)));
 const pond=new T.Mesh(new T.ShapeGeometry(shapeW).rotateX(-Math.PI/2),new T.ShaderMaterial({
  vertexShader:'varying vec3 wp; void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 wp;
   void main(){
    float q=.34*sin(wp.z*12.+13.*sin(wp.x*1.5+wp.z))+sin(wp.z*17.+sin(wp.x*6.))*.24;
    float b=sin(wp.x*2.+.18*q)*cos(wp.z*1.2+.1*q);
    vec3 base=mix(vec3(.009,.014,.011),vec3(.053,.066,.055),clamp(.37+.24*q+b*.31,0.,1.));
    float t=pow(1.-abs(normalize(cameraPosition-wp).y),4.);
    gl_FragColor=vec4(base+t*vec3(.085,.116,.11),1.);
    #include <colorspace_fragment>
   }`
 }));
 pond.position.y=1.09;pond.name='一中 · 南园小池';scene.add(pond);
 for(let j=0;j<52;j++){
  const [x,z]=edge(j/52*TAU);
  if(j%2===0)disk(...at(x,z),.37,.61,'#5e554a',.99);
  stamp(ball,...at(x,z),1.34,.44+.39*r(),.28+r()*.48,.18+r()*.35,j*157,pick(['#65584d','#766658','#6d6557','#89735e','#675e51']));
 }
 layer('一中 · 南园叠石');
 function karst(x,z,h,w){
   const b=new T.IcosahedronGeometry(1,h>2?3:1),p=b.attributes.position,seed=r()*9;
  for(let i=0;i<p.count;i++){
   let X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=.96+.18*S(X*9+seed+Z*4)*C(Y*7.4+X)+.073*S(Y*31+Z*21);
   p.setXYZ(i,X*k*(1-.29*Y)+.16*Y,Y+.088*C(X*9+Z*4),Z*k);
  }
  b.computeVertexNormals();
  stamp(b,...at(x+1,z),1.03+h*.455,w,w*.83,h*.538,r()*38,pick(['#777770','#88898c','#828483','#999993','#767472','#b3b1ab']));b.dispose();
 }
 for(const [x,v,h,w] of [[.37,-1.4,6.4,.82],[1.25,-1.3,5.2,.62],[-.29,-.55,4.5,.52],[.91,.13,3.48,.95],[1.24,1.05,3.12,.65],[1.95,1.92,2.34,.57],[2.39,2.97,1.83,.41],[3.45,3.81,1.03,.47],[.64,-2.7,2.24,.73]]){
   karst(x,v,h,w);
   for(let j=0;j<6;j++)karst(x+(r()-.5)*1.89*w,v+.4*r(),h*(.18+.64*r()),w*(.37+.39*r()));
 }
 layer('一中 · 南园苏铁');
 function palm(x,z,h){
   disk(...at(x,z),.34,h,'#5c4431',1.07);
   for(let i=0;i<46;i++){
    let t=i*2.399,L=1.68+1.13*r(),f=1.04+3.93*r();
    function pt(s,b=0){return [x+C(t)*s*L-b*S(t),z+S(t)*s*L+b*C(t),1.08+h+3.72*s-f*s*s]}
    let col=pick(['#254526','#21472d','#466a32','#425828','#34643a']);
    for(let j=0;j<10;j++){
      let s=j/10;rod(...pt(s),...pt(s+.1),.035,'#5b6936');
      for(let d of [-1,1]){
       let [X,V,Y]=pt(s+.118,d*.39*S(s*2.87));
       rod(...pt(s),X,V,Y+.046,.055,col);
      }
    }
   }
 }
 palm(9.76,3.29,1.48);palm(-4.76,-5.73,2.27);palm(10.72,.41,1.21);
 // 花池叶缘单独铺设小叶片。与大树的几何体分离，保留石岸和砖缝。
 layer('一中 · 南园细叶');
 const leaf=new T.OctahedronGeometry(1);
 for(let j=0;j<1100;j++){
   const a0=r()*TAU,k=Math.sqrt(r())*3.37,h=2.42+.21*(1-k*.28)+.18*r();
   stamp(leaf,...at(-5.62+C(a0)*k,1.14+S(a0)*k),h,.16,.069,.048,r()*360,pick(greens));
 }
 for(let j=0;j<1250;j++){
   const i=Math.floor(10*r()),t=2.4*i,L=(1-i*.080)*2.2,u=-5.95+C(t)*L,v=1.05+S(t)*L;
   const b=r()*TAU,k=Math.sqrt(r())*1.94*(i>6?.74:1);
   let h=3.26+i*.46+.28*(1-k)+.25+.19*r();
   stamp(leaf,...at(u+C(b)*k,v+S(b)*k),h,.23,.071,.108,r()*360,pick(greens));
 }
 // 2018 照片中可见的后排褐色题石和两块提示牌，文字不可辨。
 layer('一中 · 南园题石及提示牌');
 // 后排题石藏在矮绿篱中，照片不足以确认刻字。
 const marker=new T.IcosahedronGeometry(1,2),mp=marker.attributes.position;
 for(let i=0;i<mp.count;i++){
   let x=mp.getX(i),y=mp.getY(i),z=mp.getZ(i);
   mp.setXYZ(i,x*(1-.21*y)-.18*y,y+.08*C(4*x+z),z*(.77+.1*S(7*x+3*y)));
 }
 marker.computeVertexNormals();
 stamp(marker,...at(-1.47,-6.43),2.26,1.54,1.17,2.05,a+24,'#916350');
 marker.dispose();
 for(let i=0;i<26;i++){
   const t=i*TAU/26,u=-1.47+2.01*C(t),v=-6.43+1.53*S(t);
   box(...at(u,v),.32,.53,.46,'#a9a595',a+t/rad,1.031);
   dot(u,v,1.69,.57,.51,.49+r()*.29,pick(greens));
 }
 for(let [u,v,col] of [[-9.22,2.65,'#376581'],[8.34,5.38,'#ae892e']]){
   g(u,v,1.66,.12,.94,'#777668',1.64);g(u,v+.082,1.47,.05,.76,col,1.71);
   for(let k of [-1,1])g(u+.65*k,v,.073,.11,.81,'#5d5f54',.98);
 }
 layer('一中 · 南园花篱');
 for(let i=0;i<48;i++){
   const t=TAU*r(),k=2.45+.82*r(),u=-5.62+k*C(t),v=1.14+k*S(t),h=2.65+.17*r();
   for(let j=0;j<5;j++)stamp(leaf,...at(u+.067*C(j*1.257),v+.067*S(j*1.257)),h,.077,.07,.052,72*j,j%2?'#ed3463':'#c82e4c');
   dot(u,v,h+.045,.033,.033,.03,'#ecb052');
 }
 active=prev;
})();
