// 角色造型、布料着色和步态取自原校园 76bce635 的 src/actors/{student-surface,pupils}.js。
// 姓名、发型与身高比例沿用同一提交的 controls.js 默认值。只注册 CampusPlayers。
(function (scope) {
'use strict';
const T = scope.THREE;
// Skin, hair and cloth share a draw call. Use bind-space coordinates so fine detail
// remains attached to the skin when a head turns or the ponytail swings.
function studentSurface(material,room=0){
 material.customProgramCacheKey=()=>'student-finish-'+room;
 material.onBeforeCompile=shader=>{
   shader.vertexShader='attribute vec4 studentDetail; varying vec4 vStudent;\n'+shader.vertexShader
     .replace('#include <begin_vertex>','#include <begin_vertex>\nvStudent=studentDetail;');
   shader.fragmentShader='varying vec4 vStudent;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 hp=vStudent.xyz;
      float skinWeightMask=1.-smoothstep(.01,.22,abs(vStudent.w-1.));
      float hairWeight=smoothstep(1.7,1.99,vStudent.w);
      vec3 sub=hp*vec3(301.,240.,315.);
      float grain=fract(sin(dot(floor(sub),vec3(17.93,39.17,55.73)))*3154.36)-.5;
      float resolvable=1.-smoothstep(.55,3.8,length(fwidth(sub)));
      vec2 cheek=(vec2(abs(hp.x),hp.y)-vec2(.049,.077))/vec2(.026,.017);
      float flushFace=exp(-dot(cheek,cheek))*smoothstep(.045,.079,hp.z);
      float beardShade=1.-smoothstep(-.012,.044,hp.y);
      diffuseColor.rgb*=1.+skinWeightMask*(vec3(.036,-.131,-.10)*flushFace+vec3(.017,-.021,-.023)*beardShade+.067*grain*resolvable);
      // Combed locks bend around the crown and break into strands at the tips.
      float lock=atan(hp.x,hp.z+.00001)+.4*hp.y+.096*sin(16.*hp.y+hp.x*12.);
      float fineLock=sin(lock*121.+1.39*sin(47.*lock))* (1.-smoothstep(.45,3.4,121.*fwidth(lock)));
      float bundle=sin(lock*33.+.51*sin(lock*11.));
      float shine=.5+.5*sin(hp.y*45.+hp.x*7.+.25*bundle);
      diffuseColor.rgb*=1.+hairWeight*(.22*bundle+.18*fineLock+.18*shine-.14);
    `)
    .replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,.69,skinWeightMask);
      roughnessFactor=mix(roughnessFactor,.62-.18*shine+.06*bundle,hairWeight);
    `)
    .replace('#include <opaque_fragment>',`
      ${room?'outgoingLight=outgoingLight*.68+diffuseColor.rgb*('+room.toFixed(2)+'+.44*max(0.,dot(normal,normalize(viewMatrix[1].xyz))))*vec3(1.,.94,.82);':''}
      float grazing=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.);
      float lit=clamp(1.75*dot(outgoingLight,vec3(.25,.62,.13)),.0,1.);
      outgoingLight+=skinWeightMask*(vec3(.059,.021,.013)*grazing+diffuseColor.rgb*vec3(.052,.035,.031))*(.34+.66*lit);
      outgoingLight+=hairWeight*vec3(.034,.027,.023)*(.25+.75*shine)*(.18+grazing)*(.68+.28*bundle+.2*fineLock);
      #include <opaque_fragment>
    `);
 };
 return material;
}

const makePupil=(()=>{
 const tau=Math.PI*2, {sin,cos,PI,sqrt,acos,atan2}=Math;
 const palette=[
 ['#b2b7bd','#202b40','#24568b','#df9d42'],
 ['#b2b7bd','#202b40','#356063','#dcb256'],
 ['#b2b7bd','#202b40','#844857','#e8ad70'],
 ['#b2b7bd','#202b40','#405075','#88b8cf'],
 ['#b2b7bd','#202b40','#815735','#ffc750'],
 ['#b2b7bd','#202b40','#364358','#c99b5e'],
 ['#b2b7bd','#202b40','#624d84','#b9a9ce']
 ];
 const shared=new Map(),parts=new Map();
 const cloth=studentSurface(new T.MeshStandardMaterial({vertexColors:true,roughness:.81,metalness:0}));
 const ball=new T.SphereGeometry(1,12,9), small=new T.SphereGeometry(1,8,6);
 const pos=new T.Vector3(),nor=new T.Vector3(),q=new T.Quaternion(),mat=new T.Matrix4(),nm=new T.Matrix3(),rot=new T.Euler(),scale=new T.Vector3(),colour=new T.Color();
 // 合并同一骨节的几何。所有配色共享坐标、法线和索引，只替换颜色缓冲。
 function piece(female,variant,key,build){
  const k=(female?'f':'m')+key+(key==='面部与发型'?variant:''),k2=k+'-'+variant;
  if(parts.has(k2))return parts.get(k2);
  if(!shared.has(k)){
   const p=[],n=[],ix=[],swatches=[];
   function put(g,c,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0){
    const a=g.attributes.position,b=g.attributes.normal,j=p.length/3;
    swatches.push([c,j,a.count]);
    mat.compose(pos.set(x,y,z),q.setFromEuler(rot.set(rx,ry,rz)),scale.set(w,h,d));
    nm.getNormalMatrix(mat);
    for(let i=0;i<a.count;i++){
     pos.fromBufferAttribute(a,i).applyMatrix4(mat);nor.fromBufferAttribute(b,i).applyNormalMatrix(nm);
     p.push(pos.x,pos.y,pos.z);n.push(nor.x,nor.y,nor.z);
    }
    if(g.index)for(const i of g.index.array)ix.push(j+i);else for(let i=0;i<a.count;i++)ix.push(j+i);
   }
   function oval(c,x,y,z,w,h,d,rx,ry,rz){put(Math.max(w,h,d)>.14?ball:small,c,x,y,z,w,h,d,rx,ry,rz)}
   function line(c,r,pts,sides=5){
    const path=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)));
    put(new T.TubeGeometry(path,Math.max(2,pts.length*2-2),r,sides,false),c)
   }
   // 水平椭圆断面依次描述高度、半宽、半深、前移和侧移。
   function form(c,rows,steps=14){
    const v=[],tri=[];
    rows.forEach(([y,w,d,z=0,x=0],j)=>{
     for(let i=0;i<steps;i++){
      const a=i*tau/steps;v.push(x+w*sin(a),y,z+d*cos(a));
      if(j){const a=(j-1)*steps+i,b=(j-1)*steps+(i+1)%steps;tri.push(a,b,a+steps,b,b+steps,a+steps)}
     }
    });
    for(const top of [0,1]){
     const start=top?(rows.length-1)*steps:0;
     for(let i=1;i<steps-1;i++)tri.push(start,start+i+1-top,start+i+top);
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(tri);g.computeVertexNormals();put(g,c)
   }
   build(oval,line,form);
   // All trim on a sleeve or trouser leg follows the same low folds.
   const fabric=/^(上臂|小臂|运动裤|裤腿|运动外套)/.test(key);
   if(fabric)for(let i=0;i<p.length;i+=3){
     const y=p[i+1],a=atan2(p[i],p[i+2]),hem=key==='运动外套'?Math.max(0,1-y*1.45):1;
     const fold=.022*sin(a*6+3*y)+.02*sin(54*y+1.8*sin(a*3));
     p[i]*=1+hem*fold;p[i+2]*=1+hem*fold;
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);if(fabric)g.computeVertexNormals();
   shared.set(k,{g,swatches})
  }
  const {g,swatches}=shared.get(k),mesh=new T.BufferGeometry();
  mesh.setAttribute('position',g.attributes.position);mesh.setAttribute('normal',g.attributes.normal);mesh.setIndex(g.index);
  const xyz=g.attributes.position,details=new Float32Array(xyz.count*4);
  const colors=new Uint8Array(xyz.count*3);
  for(const [c,j,count] of swatches){
   colour.set(typeof c==='number'?palette[variant][c]:c);
   const r=Math.round(colour.r*255),a=Math.round(colour.g*255),b=Math.round(colour.b*255);
   const face=key==='面部与发型',strand=key==='马尾辫'||face&&['#231f23','#2a211c','#211d1d','#342b2b'].includes(c);
   const skin=face&&colour.r>.55&&colour.g<.65;
   for(let i=j;i<j+count;i++){
     details[4*i]=xyz.getX(i)*.52;details[4*i+1]=xyz.getY(i)*.52;details[4*i+2]=xyz.getZ(i)*.52;
     details[4*i+3]=strand?2:skin?1:0;
   }
   for(let i=3*j;i<3*(j+count);i+=3){colors[i]=r;colors[i+1]=a;colors[i+2]=b}
  }
  mesh.setAttribute('studentDetail',new T.BufferAttribute(details,4));
  mesh.setAttribute('color',new T.BufferAttribute(colors,3,true));parts.set(k2,mesh);return mesh
 }
 return function makePupil(female=false,variant=0){
  variant=Math.abs(Math.trunc(Number(variant)||0))%palette.length||0;
  const root=new T.Group();root.name=female?'校服学生 · 女':'校服学生 · 男';
  const skin=['#e4af8c','#e8b699','#d9a17e','#e9b999'][variant%4],warm='#cd8b70',lip='#9b5043',hair=['#231f23','#2a211c','#211d1d'][variant%3],shine='#342b2b',ink='#241c20',white='#f2f5f2',grey='#c7d3d8',silver='#98abb5',sole='#32404c';
  function part(parent,key,x,y,z,build){
   const obj=new T.Mesh(piece(female,variant,key,build),cloth);
   obj.name=key;obj.position.set(x,y,z);obj.castShadow=true;obj.receiveShadow=true;parent.add(obj);return obj
  }
  const width=female?.93:1;
  const body=part(root,'运动外套',0,1.44,0,(o,l,f)=>{
   f(1,[[-.105,.176,.123],[-.075,.239,.16],[.046,.26,.174],[.16,.243,.155]]);
   f(0,[[.041,.242,.163],[.105,.264,.182],[.151,.276,.187],[.225,.25,.169],[.455,.27,.177],[.528,.285,.175]]);
   f(1,[[.042,.25,.174],[.066,.254,.178],[.08,.263,.18]]);
   f(white,[[.383,.261,.178],[.45,.279,.182],[.665,.305,.19],[.781,.318,.164],[.829,.275,.15],[.893,.124,.11]]);
   f(0,[[.769,.321,.17],[.807,.309,.165],[.841,.262,.145],[.9,.135,.117]]);
   f(skin,[[.853,.091,.093],[1.038,.095,.094]]);
   f(1,[[.833,.135,.12],[.905,.143,.123],[.951,.125,.11]]);
   l(white,.007,[[-.123,.945,0],[-.093,.938,.078],[0,.91,.124],[.093,.938,.078],[.123,.945,0]]);
   l(1,.012,[[0,.065,.177],[0,.174,.187],[0,.26,.172],[0,.44,.184],[0,.665,.193],[0,.79,.169],[0,.9,.123]]);
   l(grey,.004,[[0,.066,.189],[0,.174,.198],[0,.26,.184],[0,.44,.197],[0,.665,.206],[0,.79,.18],[0,.898,.136]]);
   o(silver,0,.85,.158,.013,.032,.009,-.35);
   for(const s of [-1,1]){
    l(white,.008,[[s*.111,.352,.162],[s*.182,.274,.121],[s*.214,.195,.115]]);
    l(1,.006,[[s*.111,.341,.16],[s*.182,.261,.122],[s*.209,.194,.118]]);
    l(1,.01,[[s*.008,.474,.185],[s*.15,.52,.165],[s*.263,.585,.1]]);
    l('#182b42',.041,[[s*.215,.146,-.162],[s*.257,.264,-.051],[s*.225,.512,.117],[s*.208,.742,.145],[s*.21,.853,.067],[s*.205,.851,-.098],[s*.196,.685,-.199]]);
    l(2,.029,[[s*.247,.373,.079],[s*.222,.539,.148],[s*.208,.741,.167],[s*.21,.864,.071],[s*.202,.865,-.102]]);
    o(sole,s*.226,.506,.155,.037,.032,.015,0,s*.45);
    l(silver,.006,[[s*.2,.513,.182],[s*.251,.513,.148]]);
   }
   o(0,-.127,.658,.175,.047,.049,.012,0,-.28);
   o(white,-.13,.658,.186,.037,.039,.006,0,-.28);
   l(0,.007,[[-.155,.649,.186],[-.129,.676,.195],[-.108,.65,.2]]);
  });
  const head=part(body,'面部与发型',0,.988,0,(o,l,f)=>{
   f(skin,[[-.004,.046,.064,.071],[.017,.088,.1,.053],[.066,.136,.135,.035],[.146,.168,.159,.013],[.241,.172,.17],[.318,.146,.145,-.008],[.39,.079,.074,-.01]],18);
   for(const s of [-1,1]){
    o(skin,.168*s,.145,.001,.031,.056,.035,-.14);
    o(warm,.181*s,.15,.025,.015,.033,.015,-.16);
    o('#efe6d5',s*.067,.165,.159,.033,.015,.008,0,s*.36);
    o(ink,s*.065,.167,.167,.013,.016,.006,0,s*.36);
    o('#fffaf2',s*.064-.004,.173,.173,.004,.004,.002);
    l(ink,.0045,[[s*.034,.167,.172],[s*.062,.181,.168],[s*.087,.177,.158],[s*.102,.168,.149]]);
    l(shine,.006,[[s*.034,.202,.17],[s*.073,.214,.16],[s*.102,.208,.146]]);
    o('#dc957b',s*.101,.129,.142,.031,.012,.005,0,s*.59);
   }
   o(skin,0,.138,.173,.019,.037,.017,-.26);o('#e6a785',0,.116,.185,.022,.015,.013);
   l(lip,.0045,[[-.036,.079,.168],[0,.072,.173],[.036,.079,.168]]);
   o(hair,0,.291,-.028,.195,.209,.204);
   o(hair,0,.2,-.098,.185,.162,.117);
   for(const s of [-1,1]){
    o(hair,s*.16,.246,-.01,.031,.108,.111,.12);
    o(shine,s*.16,.221,.065,.021,.067,.045,.26,s*.1,s*.06);
    if(female){
     o(hair,s*.14,.207,-.11,.055,.153,.09,-.22);
     l(shine,.012,[[s*.151,.324,.085],[s*.162,.225,.078],[s*.154,.133,.051],[s*.148,.087,.034]]);
    }
   }
   const parting=(variant%2?1:-1)*.024;
   for(let j=-6;j<=6;j++){
     const x=.024*j,z=.188-.0019*j*j,y=.238+.014*sin(2.2*j+variant)-.018*Math.abs(j)/6+parting*j/6;
     f(j%4===2?shine:hair,[[y,.001,.003,z,x+parting],[y+.035,.019,.012,z+.002,x+parting*.38],
       [.336,.034,.026,z-.012,x],[.401-.0014*j*j,.034,.026,z-.047,x*.87],[.446-.0017*j*j,.008,.011,z-.116,x*.72]],9);
   }
   if(variant===2||variant===5){
     for(const s of [-1,1]){
       l(shine,.0032,[[.014*s,.17,.193],[.023*s,.205,.193],[.101*s,.205,.174],[.124*s,.178,.163],[.095*s,.137,.181],[.032*s,.141,.193],[.014*s,.17,.193]]);
       l(shine,.003,[[.119*s,.189,.169],[.161*s,.187,.111],[.171*s,.18,0]]);
     }
     l(shine,.003,[[-.019,.177,.193],[.019,.177,.193]]);
   }
   for(let i=-2;i<=2;i++){
    const x=.061*i;
    o(i%2?hair:shine,x,.444-.014*i*i,-.018,.065,.054,.131,.07*i,x*.6,-.32)
   }
   if(female)o(3,0,.248,-.212,.075,.071,.048)
  });
  head.scale.set(.853+.024*(variant%3),.897+.013*(variant%4),.928);
  const pony=female?part(head,'马尾辫',0,.256,-.22,(o,l,f)=>{
   f(hair,[[-.327,.02,.022,-.092],[-.272,.055,.052,-.093],[-.136,.075,.059,-.088],[-.035,.065,.064,-.035],[0,.042,.046]],12);
   l(shine,.009,[[.022,-.042,-.1],[.024,-.172,-.144],[-.005,-.294,-.126]]);
  }):null;
  const pack=part(body,'双肩包',0,.745,-.189,(o,l,f)=>{
   f(2,[[-.663,.142,.073,-.091],[-.623,.224,.126,-.09],[-.552,.25,.135,-.092],[-.137,.235,.126,-.08],[-.04,.196,.095,-.071],[.003,.116,.074,-.076]]);
   l(sole,.018,[[-.08,-.011,-.07],[-.055,.058,-.07],[.047,.058,-.07],[.08,-.011,-.07]]);
   l(1,.013,[[-.244,-.497,-.12],[-.236,-.157,-.11],[-.165,-.039,-.134],[0,-.014,-.132],[.165,-.039,-.134],[.236,-.157,-.11],[.244,-.497,-.12]]);
   f(1,[[-.619,.134,.042,-.193],[-.556,.203,.068,-.2],[-.368,.198,.073,-.201],[-.321,.147,.04,-.198]],14);
   l(grey,.008,[[-.169,-.375,-.242],[0,-.366,-.274],[.17,-.375,-.242]]);
   o(3,.115,-.411,-.268,.015,.034,.009,0,-.32,.32);
   o(3,0,-.197,-.211,.057,.055,.009);
   l(white,.006,[[-.038,-.2,-.223],[0,-.179,-.223],[.038,-.2,-.223]]);
   l(3,.009,[[-.061,-.533,-.268],[.061,-.533,-.268]]);
   for(const s of [-1,1]){
    o(1,s*.218,-.486,-.087,.06,.141,.094);
    l(2,.012,[[s*.238,-.382,-.157],[s*.273,-.388,-.097],[s*.238,-.382,-.021]]);
   }
  });
  const limbs=[];
  for(const s of [-1,1]){
   const arm=part(body,'上臂'+s,.321*s,.752,0,(o,l,f)=>{
    f(white,[[-.445,.088,.09],[-.387,.097,.106],[-.2,.094,.097],[-.044,.112,.118],[.036,.102,.102],[.068,.052,.072]]);
    o(0,0,.009,0,.115,.076,.12);
    l(0,.023,[[s*.092,.042,0],[s*.112,-.072,0],[s*.092,-.21,0],[s*.096,-.392,0]]);
    l(1,.006,[[s*.091,.012,.057],[s*.092,-.17,.046],[s*.087,-.401,.049]]);
   });
   const elbow=part(arm,'小臂'+s,0,-.424,0,(o,l,f)=>{
    o(0,0,0,0,.092,.092,.095);
    f(0,[[-.389,.066,.066],[-.331,.084,.086],[-.19,.089,.091],[-.121,.084,.092],[.014,.093,.091]]);
    f(1,[[-.425,.063,.062],[-.37,.072,.067]]);
    l(white,.011,[[s*.09,-.038,0],[s*.086,-.186,0],[s*.077,-.344,0]]);
    o(skin,0,-.493,0,.053,.099,.065,-.12);
    o(skin,-s*.03,-.478,.047,.038,.052,.032,-.4);
   });
   const thigh=part(root,'运动裤'+s,.134*s*width,0,0,(o,l,f)=>{
    f(1,[[-.68,.098,.097],[-.608,.104,.11],[-.55,.107,.121,.008],[-.316,.121,.141],[-.164,.14,.152],[.033,.13,.132],[.073,.094,.109]]);
    l(0,.022,[[s*.131,-.04,0],[s*.133,-.211,0],[s*.108,-.535,0],[s*.103,-.64,0]]);
    l(white,.008,[[s*.151,-.089,0],[s*.148,-.239,0],[s*.128,-.54,0],[s*.121,-.664,0]]);
   });
   const shin=part(thigh,'裤腿'+s,0,-.666,0,(o,l,f)=>{
    o(1,0,0,0,.105,.11,.106);
    f(1,[[-.614,.072,.084],[-.554,.091,.095],[-.486,.084,.091],[-.211,.108,.116,-.014],[-.119,.104,.103],[.021,.101,.098]]);
    l(white,.008,[[s*.106,-.036,0],[s*.108,-.215,-.01],[s*.088,-.503,0],[s*.087,-.564,0]]);
    f(white,[[-.666,.067,.073],[-.609,.066,.071]]);
   });
   const shoe=part(shin,'跑鞋'+s,0,-.654,0,(o,l,f)=>{
    f(sole,[[-.14,.082,.175,.073],[-.122,.095,.195,.078],[-.106,.099,.195,.077]]);
    f(white,[[-.112,.1,.194,.077],[-.081,.098,.193,.076],[-.055,.091,.181,.07],[-.01,.086,.132,.027],[.019,.076,.091,-.007]]);
    o(0,0,-.033,-.085,.081,.045,.033);
    l(0,.013,[[s*.082,-.032,-.022],[s*.097,-.073,.072],[s*.083,-.06,.147]]);
    for(let i=0;i<3;i++)l(grey,.007,[[-.056,-.007-i*.014,.073+i*.036],[0,.003-i*.014,.078+i*.036],[.056,-.007-i*.014,.073+i*.036]]);
   });
   limbs.push({s,arm,elbow,thigh,shin,shoe})
  }
  const ease=t=>t*t*(3-2*t);
  const smooth=x=>ease(Math.max(0,Math.min(1,x)));
  function pose(time=0,speed=0,phase=0,kick01=0,foot='right',surface='straight'){
   // 面向 +Z 时，左脚在 +X、右脚在 -X。0→1 为后摆、触球、随摆和收脚。
   const support=foot==='left'?-1:1;
   const edge=surface==='inside'?1:surface==='outside'?-1:0;
   const kick=smooth(kick01/.18)*smooth((1-kick01)/.35);
   const swingThrough=smooth((kick01-.17)/.34),lift=smooth((kick01-.395)/.21);
   const m=Math.max(0,Math.min(1,speed)),run=smooth((m-.32)/.68),move=Math.min(1,m*3.8);
   const breath=sin(time*(2.19+.055*variant)),bounce=cos(phase*2),swing=sin(phase);
   const hip=1.436+move*(-.072-.037*bounce+run*(.035-.056*bounce))*(1-kick)-.078*kick;
   const shift=.027*move*cos(phase)*(1-kick)+.067*kick*support;
   body.position.set(shift,hip+.006*breath,0);
   body.rotation.set(.017+.16*m+.11*kick*(1-2*swingThrough),-.123*swing*move*(1-kick)+(.26-.42*swingThrough)*kick*support,-shift*.95+.007*breath*(1-kick));
   const glance=Math.max(0,sin(.696*time+variant))**5*(1-.8*move);
   head.rotation.set(-.063*m+.016*breath-.016*bounce*move+.052*glance,.119*swing*move+.067*sin(time*.92)*(1-move)+.35*glance*(variant%2?1:-1),shift*.75+.026*glance);
   pack.rotation.set(.018+.062*m*(1+sin(phase*2-.6)),.027*swing*move,.031*swing*move);
   pack.position.y=.744+.024*move*sin(phase*2-.84);
   if(pony)pony.rotation.set(.12+.11*sin(time*2.3)+.24*m*(1+bounce),0,.16*swing*move);
   for(const {s,arm,elbow,thigh,shin,shoe} of limbs){
    const t=((phase/tau+(s<0?.5:0)+.5)%1+1)%1-.5;
    const stance=.599-.255*run,travel=2.06+1.32*run,u=(Math.abs(t)-stance/2)/(1-stance);
    let z,y,tip;
    if(u<=0){
     z=-t*travel;const progress=t/stance+.5;
     tip=-.14*Math.max(0,1-progress*4)+(.4+.37*run)*Math.max(0,progress*3.1-2.1);
     y=.14*cos(tip)+(tip>0?.25:-.097)*sin(tip);
    }else{
     const k=(t+(t<0?1:0)-stance/2)/(1-stance);
     z=travel*stance*(ease(k)-.5)-(.078+.22*run)*sin(tau*k);
     tip=(.4+.37*run)*(1-k)-.14*k+(.28+.69*run)*sin(k*PI)*(1.17-1.72*k);
     y=.14*cos(tip)+(tip>0?.25:-.097)*sin(tip)+(.147+.325*run)*sin(k*PI);
    }
    z*=move;y=.14+(y-.14)*move;tip*=move;
    const striking=s!==support,turn=striking?edge*kick:0;
    if(kick>0){
     z+=kick*((striking?-.72+1.74*swingThrough:-.06)-z);
     y+=kick*((striking?.222+.36*(1-swingThrough)+.43*lift:.14)-y);
     tip+=kick*((striking?.88-.68*swingThrough-.32*lift:0)-tip);
     // 内脚背时脚尖外展，外脚背时脚尖内扣，摆腿沿相反方向切过球。
     tip-=.11*turn*swingThrough;
     y+=.03*Math.abs(turn)*swingThrough;
    }
    const h=hip-y,L=Math.max(.12,Math.min(1.3199,sqrt(h*h+z*z)));
    const bend=acos((L*L-.666*.666-.654*.654)/(2*.666*.654));
    const upper=-atan2(z,h)-atan2(.654*sin(bend),.666+.654*cos(bend));
    thigh.position.set(.134*s*width+shift,hip,0);
    thigh.rotation.set(upper,0,.018*s-shift*.68+s*turn*(.072-.19*lift));
    shin.rotation.x=bend;
    shoe.rotation.set(tip-upper-bend,s*(.075+turn*(edge>0?.71:.54)),s*turn*.13);
    const a=s*sin(phase+.095);
    arm.rotation.set(-.016-(.18+.48*m)*a*move*(1-kick)+.16*m+s*support*(.4-.81*swingThrough)*kick,0,s*(.126+.066*m+.019*breath+.66*kick));
    elbow.rotation.x=-.176-(.98*m+.096*a*move)*(1-kick)-.017*breath-.35*kick;
   }
  }
  pose();return {root,pose}
 }
})();

const names=[...Array(7)].map((_,i)=>'同学'+(i+1));
const relativeHeight=[1,.962,1.026,1.006,.987,1.04,.949];
function create(index=0){
 const link=window.frameElement.pitchLink;
 const i=link.shared?index:index===0?link.me:index===link.me?0:index;
 const model=makePupil(link.hair[i],i);
 // 游戏以米为单位。缩放放在子节点上，外层留给场上坐标和朝向。
 const root=new T.Group(),height=1.78*relativeHeight[i];
 const bounds=new T.Box3().setFromObject(model.root,true);
 const scale=height/(bounds.max.y-bounds.min.y);
 model.root.scale.setScalar(scale);
 model.root.position.y=-bounds.min.y*scale;
 root.name=names[i];
 root.userData.height=height;
 root.add(model.root);
 return {root,pose:model.pose};
}
scope.CampusPlayers=Object.freeze({names,create});
})(globalThis);
