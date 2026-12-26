;// 校园生活 · 12 名独立校服行人。坐标沿用校园模型，每米 1.75 单位。
// 仅从外层接收 dt，不设置定时器，不参与操控组的选人和碰撞。
;(()=>{
 const T=THREE,api=window.__play,ground=api.ground||api.schoolPath?.ground;
 const {PI,cos,sin,sqrt,atan2,hypot}=Math, tau=2*PI;
 const root=new T.Group(); root.name='课间 · 校园路人';scene.add(root);
 const cloth=studentSurface(new T.MeshStandardMaterial({vertexColors:true,roughness:.86}));
 const swatches=new Map();
 let conversation=0;
 const smooth=T.MathUtils.smoothstep;
 const windowed=(t,a,b,fade)=>smooth(t,a,a+fade)*(1-smooth(t,b-fade,b));
 // 全身按各骨节的局部截面放样。每人一幅带顶点色的蒙皮网格。
 function person(i,seat=-1,role=''){
  const sitting=seat>=0,id=sitting?seat+17:i;
  const textbook=[1,3,8,12,13,16].includes(seat),thinking=[0,6,9,14,17].includes(seat);
  const mixId=k=>{const v=sin(32.419*id+27.43*k)*372.913;return v-Math.floor(v)};
  const pos=[],ix=[],colors=[],weights=[],ids=[],bones=[];
  function joint(parent,x=0,y=0,z=0){
   const bone=new T.Bone();bone.position.set(x,y,z);bone.idx=bones.length;bones.push(bone);
   if(parent)parent.add(bone);
   bone.offset=bone.position.clone(); if(parent)bone.offset.add(parent.offset);return bone
  }
  const hips=joint(null,0,.88),spine=joint(hips,0,.05),head=joint(spine,0,.502,.017);
  const skin=['#eab797','#f1c6aa','#d99e7e','#e8b193'][id%4],hair=['#28232a','#201c1b','#352720'][id%3];
  const style=sitting?[0,1,3,4,2,1,2,0,3,0,4,1,2,0,3,2,4,1][seat]:[0,2,1,3,4,2,0,3,1,2,0,4][i],blue=[2,4,6,7,9,11].includes(i);
  const white=['#ebece8','#e2e6e8','#f5f3eb'][id%3],navy='#1d293d',main=blue?'#263956':['#a6afb9','#b1b8bf','#a2aab4'][id%3],shoulder=blue?'#327cb2':white;
  const pants=blue?'#bbc2cc':'#19243d',trim=blue?'#16354f':'#92364b',shoe=['#263648','#b93842','#eeeeee','#356689'][i%4];
  const bag=['#713745','#263948','#327174','#4e5473'][i%4],hasBag=!sitting&&role!=='sport'&&role!=='books'&&i>=5&&i!==8&&i!==11;
  const detail=[];
  function surface(b,c){
    const k=pos.length-3,h=head.offset;
    const type=c===hair||c==='#302621'||c==='#33292a'||c==='#42312a'?2:c===skin||c==='#c6886d'?1:0;
    detail.push(pos[k]-h.x,pos[k+1]-h.y,pos[k+2]-h.z,type);
  }
  function rgb(col){if(!swatches.has(col))swatches.set(col,new T.Color(col));return swatches.get(col)}
  // y、半宽、半深、前移、横移。由下往上，逆时针外法线。
  function loft(b,c,rows,n=10,shape=null){
   const v=b.offset,base=pos.length/3;
   for(let k=0;k<rows.length;k++){
    const [y,w,d,z=0,x=0,col=c]=rows[k],q=rgb(col),start=base+k*n;
    for(let j=0;j<n;j++){
     const a=tau*j/n;
     const [radius,shade,dy=0,width=1]=shape?shape(a,y):[1,1];
     pos.push(v.x+x+w*sin(a)*radius*width,v.y+y+dy,v.z+z+d*cos(a)*radius);
     surface(b,col);colors.push(q.r*shade,q.g*shade,q.b*shade);ids.push(b.idx,0,0,0);weights.push(1,0,0,0);
     if(k){const f=start+j,h=start+(j+1)%n;ix.push(f-n,h-n,f,h-n,h,f)}
    }
   }
   const end=base+(rows.length-1)*n;
   for(let j=1;j<n-1;j++)ix.push(base,base+j+1,base+j,end,end+j,end+j+1)
  }
  function oval(b,c,x,y,z,w,h,d,n=7){
   loft(b,c,[[-.96,.24],[-.53,.85],[0,1],[.53,.85],[.96,.24]].map(([k,l])=>[y+h*k,w*l,d*l,z,x]),n)
  }
  function seam(b,c,x,y,z,w,h,d){
   loft(b,c,[[y-h,w,d,z,x],[y+h,w,d,z,x]],5)
  }
  // 夹克的收口、插肩色块、拉链和斜袋，同一套截面同时生成褶皱和明暗。
  function line(b,c,r,pts){
    const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
    const tube=new T.TubeGeometry(path,pts.length*2,r,5,false);
    const start=pos.length/3,v=b.offset,q=rgb(c);
    for(const k of tube.index.array)ix.push(start+k);
    const a=tube.attributes.position;
    for(let j=0;j<a.count;j++){
      pos.push(v.x+a.getX(j),v.y+a.getY(j),v.z+a.getZ(j));
      surface(b,c);colors.push(q.r,q.g,q.b);ids.push(b.idx,0,0,0);weights.push(1,0,0,0);
    }
    tube.dispose();
  }
  function folds(a,y){
    const w=sin(7*a+3*y+id)+.4*sin(15*a+11*y);
    const crease=sin(103*y+2.1*sin(a*3+id)+.6*w);
    const k=.52+.48*cos(y*21+id*.8);
    return [1+(.029*w+.034*k*crease),.869+.116*w+.103*k*crease];
  }
  loft(hips,pants,[[-.113,.073,.066],[-.085,.134,.087],[-.047,.153,.099],[.039,.153,.104]],16,()=>[1,.59]);
  const hem=sitting?-.063:-.106+.021*mixId(7),fit=.903+mixId(8)*.103;
  loft(spine,main,[[hem,.178,.123],[hem+.021,.18,.125],[hem+.03,.188,.13],[-.037,.192,.132],[-.021,.187,.135],[-.006,.193,.139],
   [.014,.189,.137],[.038,.181,.128],[.052,.176,.12],[.067,.182,.125],[.088,.18,.123],[.127,.168,.119],
   [.187,.172,.122],[.235,.178,.124],[.264,.185,.126],[.277,.19,.128,.003,0,trim],
   [.283,.191,.128,.003,0,white],[.301,.192,.127,.003,0,white],[.307,.193,.127,.003,0,shoulder],
   [.362,.215,.126,0,0,shoulder],[.394,.213,.113,0,0,shoulder],[.419,.179,.099,0,0,shoulder],[.455,.081,.068,0,0,shoulder]],26,
   (a,y)=>{const [w,k]=folds(a,y);const ao=.98-.22*smooth(y,.39,.46)-.24*(1-smooth(y,hem,hem+.068))-.11*sin(a)**4;return [w,k*ao,y>.22&&y<.39?.041*sin(a)**2:0,fit]});
  loft(spine,skin,[[.406,.065,.059],[.469,.057,.055,0,0,'#aa725b'],[.49,.054,.051,0,0,'#c2876b'],[.531,.052,.049,0,0,'#a56853']],14);
  loft(spine,navy,[[.425,.112,.093],[.445,.099,.087],[.479,.09,.078],[.483,.091,.079,0,0,white]],18,
    a=>[1,1,-.044*Math.max(0,cos(a))**8]);
  const zip=[[0,hem,.125],[.002,-.021,.142],[.005,.014,.14],[-.003,.058,.128],[.003,.091,.13],[0,.152,.124],[0,.266,.135],[0,.35,.124],[0,.418,.099],[0,.438,.092]];
  line(spine,navy,.0058,zip);line(spine,'#aeb7bd',.0018,zip.map(([x,y,z])=>[x,y,z+.005]));
  seam(spine,'#aeac98',.002,.403,.114,.004,.016,.003);
  for(const s of [-1,1]){
    const pocket=[[.084*s,.149,.11],[.116*s,.088,.096],[.137*s,.036,.087]];
    line(spine,navy,.005,pocket);line(spine,white,.002,pocket.map(([x,y,z])=>[x,y+.006,z]));
  }
  oval(spine,navy,.079,.351,.112,.022,.022,.005,14);
  oval(spine,'#dde7dc',.079,.351,.117,.018,.018,.003,12);
  line(spine,blue?'#306d93':'#385674',.0025,[[.065,.348,.12],[.079,.36,.121],[.089,.349,.12],[.08,.344,.121],[.073,.353,.121]]);
  const pack=joint(spine,0,.39,-.138);
  if(hasBag){
    loft(pack,bag,[[-.423,.11,.053,-.032],[-.401,.148,.082,-.04],[-.35,.156,.086,-.042],[-.114,.15,.077,-.04],[-.042,.127,.063,-.033],[.001,.077,.043,-.026]],16,folds);
    loft(pack,navy,[[-.421,.11,.052,-.036],[-.399,.149,.083,-.041],[-.367,.155,.087,-.042]],16);
    line(pack,bag,.009,[[-.046,-.008,-.018],[-.038,.028,-.017],[.031,.031,-.017],[.043,-.008,-.021]]);
    line(pack,'#29303a',.005,[[-.142,-.267,-.078],[-.127,-.112,-.091],[-.086,-.043,-.09],[0,-.021,-.085],[.113,-.06,-.08],[.141,-.199,-.074]]);
    loft(pack,bag,[[-.389,.086,.019,-.119],[-.361,.127,.035,-.118],[-.243,.126,.03,-.119],[-.215,.09,.024,-.12]],14,folds);
    seam(pack,'#c9b99c',0,-.16,-.123,.034,.013,.006);
    seam(pack,'#161c24',0,-.254,-.15,.101,.004,.004);
    seam(pack,'#babdc0',.072,-.267,-.156,.004,.018,.004);
    if(i%2)loft(pack,'#b9d9da',[[-.361,.033,.032,-.05,-.156],[-.184,.033,.032,-.05,-.156],[-.17,.02,.021,-.05,-.156],[-.142,.02,.02,-.05,-.156,navy]],10);
    for(const s of [-1,1]){
      line(spine,'#293344',.02,[[.156*s,.054,-.136],[s*.176,.105,.016],[s*.14,.208,.088],[s*.13,.345,.105],[s*.133,.432,.049],[s*.132,.427,-.069],[s*.115,.333,-.16]]);
      line(spine,bag,.014,[[s*.142,.22,.105],[s*.134,.345,.12],[s*.133,.447,.053],[s*.13,.439,-.067]]);
      seam(spine,'#676b69',s*.14,.221,.113,.022,.009,.006);
    }
  }
  // 放样脸型。下颌、眉弓、颧骨、发际与眼镜按角色变化，不贴真人照片。
  const jaw=.94+.105*mixId(3),face=.94+.093*mixId(4),fringe=mixId(5)>.46?1:-1;
  const eyelid=joint(head,0,.1,0),smile=joint(head,0,.043,.089);
  const lips=['#a25f55','#a45750','#99544a'][id%3],brow='#48312c';
  const cold='#c6886d',glasses=id%5===2||id%11===4;
  loft(head,skin,[[-.005,.024*jaw,.031,.047],[.005,.042*jaw,.053,.035],[.026,.061*jaw,.065,.025],
    [.047,.071*jaw,.076,.016],[.07,.079*face,.083,.011],[.086,.085*face,.088,.007],
    [.101,.086*face,.087,.006],[.117,.086*face,.093,.005],[.143,.087*face,.095,.002],
    [.177,.085,.088],[.206,.066,.072],[.228,.025,.035]],26,(a,y)=>{
     const light=(.8+.2*Math.max(0,cos(a))-.13*Math.exp(-((y-.102)**2)/.00012))*(1-.23*smooth(y,.117,.16))*(.72+.28*smooth(y,0,.059));
     return [1,light];
  });
  loft(head,skin,[[.061,.009,.005,.092],[.068,.013,.008,.094],[.073,.012,.009,.097],[.086,.009,.008,.093],[.116,.008,.006,.09]],10);
  for(const s of [-1,1]){
    oval(head,skin,s*.084*face,.083,-.003,.013,.025,.015);
    oval(head,cold,s*.091*face,.083,.007,.005,.016,.005);
    oval(head,cold,s*.006,.065,.101,.004,.0017,.0018);
    const x=s*(.032+(id%3)*.001);
    oval(eyelid,'#e4d9ce',x,0,.0875,.0145,.0052,.0037,10);
    oval(eyelid,'#332420',x,-.0002,.0915,.0049,.0052,.002,9);
    oval(eyelid,'#fff6e6',x-.0017,.002,.0933,.0012,.0011,.0006,5);
    line(eyelid,hair,.0014,[[x-s*.014,-.001,.092],[x-s*.004,.005,.093],[x+s*.006,.005,.089],[x+s*.015,.001,.084]]);
    const lift=.0024*(id%4-1);
    line(head,brow,.00235,[[s*.017,.117,.097],[s*.031,.119+lift,.094],[s*.043,.12+lift,.088],[s*.056,.115,.077]]);
    if(glasses){
      const c=id%2?'#494146':'#695048';
      line(head,c,.00145,[[s*.007,.104,.105],[s*.011,.116,.104],[s*.043,.118,.099],[s*.063,.113,.089],
       [s*.058,.087,.092],[s*.039,.081,.099],[s*.015,.086,.105],[s*.007,.104,.105]]);
      line(head,c,.0018,[[s*.062,.11,.09],[s*.08,.108,.067],[s*.092,.103,-.006]]);
    }
  }
  if(glasses)seam(head,brow,0,.104,.105,.01,.0016,.0015);
  line(smile,lips,.0019,[[-.017,.002,.001],[-.009,0,.004],[0,.0004,.005],[.011,.001,.003],[.017,.003,.001]]);
  oval(smile,'#c17b6c',0,-.003,.004,.01,.0016,.0017);
  const shine=['#302621','#33292a','#42312a'][id%3],long=style===2||style===4;
  loft(head,hair,[[.015,.047,.041,-.059],[.045,.079,.059,-.056],[.092,.091,.067,-.048],
   [.139,.097,.099,-.012],[.169,.097,.106,-.002],[.198,.089,.096,-.001],[.225,.068,.079,-.007,.007*fringe],
   [.242,.042,.049,-.009,.011*fringe],[.248,.012,.018,-.011,.013*fringe]],22,
   (a,y)=>[1+.014*sin(16*a+y*17),.89+.13*sin(27*a+15*y)+.09*cos(33*a-22*y)]);
  for(const s of [-1,1]){
    loft(head,hair,[[.082,.004,.009,.028,s*.084],[.116,.012,.047,.017,s*.084],[.163,.018,.068,.008,s*.079],[.202,.011,.051,0,s*.071]],9);
    if(style===3)loft(head,hair,[[-.032,.009,.019,-.026,s*.092],[.006,.023,.068,-.027,s*.09],[.065,.028,.079,-.027,s*.085],[.144,.025,.083,-.02,s*.076],[.206,.011,.046,-.016,s*.071]],12);
  }
  // Curved, tapered locks with an uneven part, not a row of beads.
  // A continuous fringe occludes the scalp. Finer tips break its edge.
  loft(head,hair,[[.136,.093,.105],[.156,.098,.111],[.179,.098,.109],[.207,.086,.098],[.232,.054,.061]],34,
   (a,y)=>[1+.012*sin(21*a+y*12),.83+.095*sin(19*a+21*y)+.055*sin(32*a+39*y),
    Math.max(0,1-(y-.136)*19)*(.008*sin(7*a)+.004*cos(16*a+id)+.024*fringe*sin(a)-.029*sin(a)**2)]);
  for(let j=-9;j<=9;j++){
    const u=j/9,x=.081*u,bend=long?Math.sign(u+.18)*.013:fringe*(.006+.02*mixId(j+21));
    const tip=.128+.019*mixId(j+18)+.022*u*fringe-.028*u*u;
    const z=.105-.061*u*u;
    loft(head,j%4===0?shine:hair,[[tip,.001,.001,z,x+bend],
      [tip+.013,.006,.003,z+.001,x+bend*.47],[.174,.009,.006,z-.005,x],
      [.205,.021,.018,z-.022,x*.85-bend*.7],[.229-.013*u*u,.011,.012,z-.052,x*.63-bend]],8);
  }
  const pony=joint(head,0,.158,-.107);
  if(long){
    oval(pony,trim,0,.003,-.01,.032,.03,.026);
    if(style===4)oval(pony,hair,0,.032,-.042,.054,.053,.049,12);
    else for(let k=-2;k<=2;k++){
      const x=k*.011;
      loft(pony,k===-1?shine:hair,[[-.259+.018*k,.003,.003,-.068,x*1.6],[-.18,.011,.021,-.083,x*1.3],
       [-.086,.018,.039,-.075,x],[.004,.016,.03,-.044,x],[.024,.007,.011,-.021,x*.84]],9);
    }
  }
  // Uneven side locks and two loose strands along the ponytail.
  for(const s of [-1,1]){
    for(let k=0;k<3;k++){
      const x=s*(.085+.002*k);
      line(head,k===1?shine:hair,.0015,[[x*.76,.205,.049],[x,.161,.046],[x*1.044,.117,.036],[x*.99,.073+.013*k,.043]]);
    }
    if(style===2)line(pony,shine,.0017,[[.013*s,.018,-.029],[.042*s,-.062,-.07],[.033*s,-.165,-.108],[.049*s,-.228,-.077]]);
  }
  const limbs=[-1,1].map(s=>{
   const arm=joint(spine,s*(.166+.014*mixId(7)),.359),elbow=joint(arm,0,-.295),thigh=joint(hips,s*.087),shin=joint(thigh,0,-.421),foot=joint(shin,0,-.421);
   const wrist=joint(elbow,0,-.267);
   loft(arm,shoulder,[[-.323,.049,.053],[-.298,.061,.066],[-.272,.06,.061],[-.252,.057,.06],[-.229,.064,.064],[-.194,.062,.061],[-.113,.069,.073],[-.048,.071,.079],[.006,.067,.074],[.031,.054,.064,0,-.012*s],[.051,.033,.047,0,-.028*s]],14,folds);
   loft(elbow,main,[[-.271,.038,.036,0,0,navy],[-.243,.041,.041,0,0,navy],[-.238,.05,.048],[-.216,.057,.054],[-.198,.052,.05],[-.18,.054,.052],[-.152,.052,.055],[-.097,.063,.064],[-.067,.061,.06],[-.037,.064,.067],[.008,.061,.059],[.025,.048,.048]],14,folds);
   for(const [b,points] of [[arm,[[.033,.033],[.065,0],[.071,-.086],[.063,-.207],[.059,-.293]]],[elbow,[[.063,0],[.063,-.09],[.055,-.183],[.054,-.227]]]]){
     line(b,blue?white:navy,.006,points.map(([w,y])=>[s*w,y,0]));
     line(b,blue?navy:main,.003,points.map(([w,y])=>[s*w,y,.012]));
   }
   loft(wrist,skin,[[-.101,.018,.034,.006],[-.069,.021,.04,.002],[-.033,.021,.034],[.012,.023,.03]],10);
   for(let k=0;k<4;k++){
     const z=.033-k*.018,h=[.061,.067,.06,.046][k]*(sitting?.66:1);
     loft(wrist,skin,[[-.094-h,.006,.006,z-.006,-.023*s],[-.087-h*.61,.009,.009,z-.003,-.011*s],[-.083,.011,.01,z]],7);
   }
   oval(wrist,skin,-s*.019,-.072,.029,.012,.037,.013);
   if(sitting&&!textbook&&s<0){
     line(wrist,navy,.004,[[.028,-.128,.027],[-.065,.043,.014]]);
     line(wrist,'#bac4c5',.0026,[[.028,-.128,.027],[.033,-.139,.028]]);
     line(wrist,'#a3bbc6',.0045,[[-.044,.007,.018],[-.065,.043,.014]]);
   }
   loft(thigh,pants,[[-.453,.052,.052],[-.423,.067,.071],[-.391,.069,.073],[-.367,.067,.068],[-.331,.071,.074],[-.243,.078,.084],[-.14,.085,.094],[-.08,.09,.099],[-.015,.083,.081],[.037,.067,.069]],14,
     (a,y)=>{const [w,k]=folds(a,y);return [w,k*(1-.35*smooth(y,-.186,-.051)-.24*Math.max(0,-s*sin(a)))]});
   loft(shin,pants,[[-.393,.05,.051],[-.375,.062,.058],[-.354,.065,.064],[-.338,.056,.056],[-.322,.062,.063],[-.311,.057,.055],[-.285,.06,.056],[-.154,.07,.075,-.009],[-.086,.066,.068],[-.053,.069,.072],[.005,.066,.071],[.031,.052,.052]],13,folds);
   for(const [bone,cuts] of [[thigh,[[-.43,.065],[-.36,.069],[-.27,.076],[-.092,.09],[-.03,.084]]],[shin,[[-.377,.062],[-.333,.057],[-.174,.069],[-.046,.067],[.007,.066]]]])
     line(bone,blue?navy:'#a7b1c3',.005,cuts.map(([y,x])=>[s*x,y,0]));
   loft(foot,white,[[-.006,.04,.04],[.04,.04,.04],[.075,.035,.035]],9);
   loft(foot,white,[[-.082,.052,.126,.055,0,'#746d61'],[-.073,.059,.135,.055],[-.057,.061,.133,.055],[-.052,.059,.131,.055,0,shoe],[-.026,.058,.119,.048,0,shoe],[.014,.053,.078,.002,0,shoe],[.029,.05,.063,0,0,shoe]],14);
   line(foot,white,.006,[[s*.047,-.008,-.034],[s*.059,-.038,.047],[s*.05,-.032,.104]]);
   for(let k=0;k<4;k++)seam(foot,white,0,.014-k*.01,.069+k*.022,.031,.0025,.005);
   return {s,arm,elbow,wrist,thigh,shin,foot}
  });
  const g=new T.BufferGeometry();
  for(const [key,data] of [['position',pos],['color',colors],['skinWeight',weights]])g.setAttribute(key,new T.Float32BufferAttribute(data,key==='skinWeight'?4:3));
  g.setAttribute('studentDetail',new T.Float32BufferAttribute(detail,4));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));g.setIndex(ix);g.computeVertexNormals();
  const model=new T.SkinnedMesh(g,cloth);
  model.add(hips);model.bind(new T.Skeleton(bones));
  head.scale.set(.989,.964,1);model.receiveShadow=true;
  model.boundingSphere=new T.Sphere(new T.Vector3(0,.85,0),1.12);
  model.name='同学 '+(i+1);
  const scale=1.75*[1,.944,1.047,.957,.978,1.015,.958,.967,.993,.959,1.02,.976][i];
  model.scale.setScalar(scale);root.add(model);
  // Project each supporting foot onto the road. The oval expands and fades on lift.
  if(!sitting)for(const limb of limbs){
    const mark=limb.mark=new T.Mesh(quad,soleInk.clone());
    mark.renderOrder=2;model.add(mark);
  }
  // 球心在身体局部坐标中沿抛物线升降，最低点与场地相切。
  let ball;
  if(i===4&&!sitting){
    ball=new T.Mesh(new T.SphereGeometry(.119,18,14),new T.MeshStandardMaterial({color:0xd47330,roughness:.85}));
    ball.name='篮球 · 课间运球';
    const seam=new T.TorusGeometry(.119,.0038,4,28),rubber=new T.MeshBasicMaterial({color:0x33251d});
    for(let j=0;j<3;j++){
      const band=new T.Mesh(seam,rubber);
      band.rotation.set(j===1?PI*.5:0,j===2?PI*.5:0,0);ball.add(band);
    }
    model.add(ball);
  }
  const stride=(i<4?1.8:1.252)*(.966+.075*mixId(9)),bias=mixId(11)-.5;
  const down=new T.Vector3(0,-1,0),axis=new T.Vector3(),mid=new T.Vector3(),w=new T.Vector3(),dest=new T.Vector3(),inv=new T.Quaternion();
  // 双段反解手臂，以握笔或握伞处为目标。外展的肘部避免手腕贴在胸口。
  function reach({arm,elbow,wrist,s},x,y,z,rx,ry,rz,grip){
    const target=wrist.quaternion.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
    inv.copy(spine.quaternion).invert();
    dest.set(x,y,z).sub(w.copy(grip).applyQuaternion(target)).sub(hips.position).sub(spine.position).applyQuaternion(inv).sub(arm.position);
    const l=Math.max(.032,Math.min(.5618,dest.length())),u=(l*l+.295**2-.267**2)/(2*l);
    axis.copy(dest).normalize();dest.copy(axis).multiplyScalar(l);
    mid.set(.41*s,-.79,-.71);mid.addScaledVector(axis,-mid.dot(axis)).normalize().multiplyScalar(sqrt(Math.max(0,.295**2-u*u))).addScaledVector(axis,u);
    arm.quaternion.setFromUnitVectors(down,mid.normalize());
    dest.addScaledVector(mid,-.295).normalize();
    elbow.quaternion.setFromUnitVectors(down,dest);
    target.premultiply(inv).premultiply(inv.copy(elbow.quaternion).invert());
    elbow.quaternion.premultiply(inv.copy(arm.quaternion).invert());
  }
  const grip=new T.Vector3(.033,-.139,.028),palm=new T.Vector3(0,-.087,.012);
  function expression(t,speaking,grin){
    const period=3.19+mixId(17)*2.15,blink=(t+id*.67)%period;
    eyelid.scale.y=1-.91*Math.exp(-((blink-.19)**2)/.004);
    smile.scale.y=1+grin*.76+speaking*(1+sin(21*t)*.51);
    smile.scale.x=1+.15*grin;
    smile.rotation.z=.035*sin(2*t)+.048*grin;
  }
  function pose(t,cycle,pace,side=0,chat=0,reply=0){
   const jog=i<4,phase=t/.778%1,bounce=4*phase*(1-phase);
   if(ball){
     ball.position.set(-.363,.119+.742*bounce,.421);
     ball.rotation.set(t*2.5,.4,t*.65);
   }
   const walk=cycle*tau,swing=cos(walk)*pace,breath=sin(t*(2.1+bias*.4)),sway=sin(walk)*pace;
   const idle=(1-pace)*sin(.91*t+i);
   const wet=mode===1&&sunIndex===5&&side!==0;
   const dip=(jog?.066:.057)*(.5+.5*cos(walk*2))*pace;
   hips.position.set(.023*sway+.025*idle,.914-dip,0);
   const turn=side*(chat*.54+reply*.37);
   spine.rotation.set((jog?.115:ball?.137:hasBag?.066:.028)+.032*pace+.006*breath,
      .096*swing+.33*turn-.04*idle,-.03*sway-.024*idle+bias*.022);
   head.rotation.set(-.033+.022*sin(2.33*t)-.024*swing+reply*(.077+.063*sin(t*7.7))+.024*chat,
      turn-.065*swing+.089*sin(.93*t+i)+.186*idle,.02*cos(t*2.4)+.068*reply*side);
   expression(t,chat,reply+.4*chat);
   pack.rotation.set(.038+.042*pace*(1+sin(2*walk-.59)),.038*sway,.046*swing);
   pack.position.y=.39+.009*pace*sin(walk*2-.9)+.002*breath;
   pony.rotation.set(.19+.054*breath+pace*(.16+.173*sin(2*walk-.83)),.19*swing,.215*sin(walk-.61)*pace+.11*turn);
   for(const limb of limbs){
    const {s,arm,elbow,wrist,thigh,shin,foot}=limb;
    const f=(cycle+(s<0?.5:0))%1,contact=jog?.395:.548,u=f<contact?f/contact:(f-contact)/(1-contact);
    const grounded=f<contact;
    const z=pace*stride*contact*(grounded?.5-u:u*u*(3-2*u)-.5-.084*sin(tau*u));
    const tip=pace*(grounded?-.119*Math.max(0,1-u*5)+.34*Math.max(0,4.2*u-3.2):.34-.459*u+(jog?.84:.34)*sin(PI*u));
    const rise=(grounded?0:pace*(jog?.211:.078)*sin(PI*u)**2)+.082*cos(tip)+(tip>0?.174:-.068)*sin(tip);
    const v=hips.position.y-rise,half=Math.acos(Math.min(.99999,hypot(v,z)/.842));
    thigh.rotation.set(-atan2(z,v)-half,0,-hips.position.x*.67+s*.009);
    shin.rotation.x=half*2;
    foot.rotation.set(tip-thigh.rotation.x-shin.rotation.x,.063*s+.019*bias,0);
    const lift=smooth(rise,.087,.235);
    const mark=limb.mark;
    mark.position.set(s*.087+hips.position.x*.43,.012,z+.057+.12*tip);
    mark.scale.set(.143+.05*lift,1,.291+.049*lift);mark.rotation.y=foot.rotation.y;
    mark.material.opacity=.82-.71*lift;
    const a=cos(tau*f-.18);
    arm.rotation.set(.104+(.272+bias*.077)*pace*a,0,s*(.113+.027*pace+.021*breath));
    elbow.rotation.set(-.21-.175*pace+.085*pace*a+.021*breath,0,0);
    wrist.rotation.set(.064*sin(walk-.24)*s,.11*s,.039*breath);
    if(jog){
      arm.rotation.x=.41+.61*a;elbow.rotation.x=-1.28-.11*a;
    }else if(ball&&s<0){
      reach(limb,-.363,.119+.742*bounce+.147,.421,-1.38,-.28,-1.34,palm);
    }else if(wet&&s===(i===5?-1:1)){
      reach(limb,s*.214,1.213+.012*sway,.275,-1.76,-s*.15,0,palm);
    }else if(side&&s===side){
      // A small open-handed emphasis, followed by a return to the walking swing.
      const explain=chat*(.71+.22*sin(t*5.41));
      arm.rotation.x-=.35*explain;arm.rotation.z+=s*.32*explain;
      elbow.rotation.x-=1.12*explain;wrist.rotation.z=-s*.98*explain;
    }else if(hasBag&&s!==side&&!wet){
      const gripStrap=windowed((t+id*2.31)%13.4,4.2,7.7,.63);
      arm.rotation.x+=.21*gripStrap;elbow.rotation.x-=2.05*gripStrap;elbow.rotation.z-=s*.24*gripStrap;
    }
   }
  }
  function read(now,desk){
    const t=now*(.905+.17*mixId(13))+id*3.73;
    const {x,z,y,neighbour}=desk;
    const rest=windowed(t%14.7,9.2,13.6,.83);
    const swap=neighbour?windowed((now+(seat<7?0:6.3))%22,2.1+(neighbour<0?.65:0),5.89,.63):0;
    const glance=Math.max(rest,swap),lean=(textbook?.098:thinking?.21:.177)+.051*sin(t*.87)-glance*.111;
    const write=(1-glance)*(.74+.26*sin(4*t));
    hips.position.set(.012*sin(.71*t),.541+.012*mixId(1),-.039);
    spine.rotation.set(lean,.16*swap*neighbour+.041*sin(.71*t),bias*.129+.026*sin(.94*t)-(thinking?.103:0));
    head.rotation.set((textbook?.303:.47)+.054*sin(1.7*t)-glance*(textbook?.31:.47)+.047*swap*sin(6.3*t),.063*sin(1.83*t)+.68*swap*neighbour+.12*bias,-.055+.069*sin(t*.53));
    if(thinking)head.rotation.z-=.194;
    const lift=.037*sin(t*.83);
    if(textbook)desk.book.position.y=1.004+lift;
    expression(t,0,.8*swap);pony.rotation.set(.24-lean+.05*sin(t),.17*swap,.054*cos(t));
    for(const limb of limbs){
      const {s,thigh,shin,foot}=limb;
      thigh.rotation.set(-1.513+.021*s,0,s*.063);
      shin.rotation.x=1.566+.28*(s>0?.76+bias:.66-bias)+.041*sin(t*.76);
      foot.rotation.set(-thigh.rotation.x-shin.rotation.x+.039,.088*s,0);
      if(textbook){
        reach(limb,s*.138,.954+lift,.367,-1.88,-s*.57,s*.13,palm);
      }else if(s<0){
        const line=.5+.5*sin(t*.64),stroke=.05*sin(t*1.44)+.006*sin(t*21)*write;
        reach(limb,x-.132+stroke,y+.003+.05*glance+.003*write*sin(t*17),z+.015-.073*line+.005*write*sin(t*16),-.82+.039*sin(t*8),.41+.041*sin(4*t),.12,grip);
      }else if(thinking){
        const cheek=w.set(.084,.052,.042).applyQuaternion(head.quaternion).add(head.position).applyQuaternion(spine.quaternion).add(spine.position).add(hips.position);
        reach(limb,cheek.x+.009,cheek.y-.024,cheek.z,-2.91,-.26,.55,palm);
      }else{
        reach(limb,x+.104+.025*sin(.68*t),desk.top+.03+.008*glance,z-.166,-1.46,-.76,1.39,palm);
      }
    }
  }
  return {model,pose,scale,read,stride,textbook,hips,spine,head,limbs,
    hand(side,x,y,z,rx=-1.55,ry=0,rz=0){reach(limbs[side>0?1:0],x,y,z,rx,ry,rz,palm)}
  }
 }
 // 路线使用原场地的轴向。环道的直线和弯道相切，校道往返时先停下并自然转身。
 function path(x,z,deg,L,r=0){
  const a=deg*PI/180,A=cos(a),B=sin(a),len=L+PI*Math.abs(r||0);
  return {length:2*len,straight:!r,point(dist,side=0){
   const sign=dist<len?1:-1,d=dist%len,q=d<L?0:(d-L)/r;
   const u=sign*(Math.min(L,d)-L*.5+(r+side)*sin(q)),v=sign*(r+side)*cos(q);
   return [x+A*u-B*v,z+B*u+A*v,PI*.5-a+q+(sign<0?PI:0)]
  }}
 }
 const old=r=>path(296,336,104,120,r),newer=r=>path(622,630,13,71,r);
 const lane=(x,z,deg,L,offset)=>path(x-offset*sin(deg*PI/180),z+offset*cos(deg*PI/180),deg,L,0);
 const circuit=old(70.64),startRun=.5+85/circuit.length;
 const [cx,cz]=move(399,507,1,-14,14);
 const routes=[
  [circuit,startRun,4.75],[circuit,startRun,4.75],
  [circuit,startRun-3.46/circuit.length,4.75],[circuit,startRun-3.46/circuit.length,4.75],
  [path(cx,cz,104,14),.62,2.39],
  [lane(459,646,14,75,-18.5),.16,2.31],[lane(459,646,14,75,-20.3),.155,2.31],
  [newer(30.7),.11,2.04],[newer(33.84),.537,2.31],[newer(36),.705,2.15],
  [lane(622,630,13,64,48),.099,2.52],[lane(622,630,13,62,-44.7),.656,2.21]
 ];
 const tex=document.createElement('canvas');tex.width=tex.height=64;
 const ctx=tex.getContext('2d'),fade=ctx.createRadialGradient(32,32,1,32,32,32);
 fade.addColorStop(0,'#151323');fade.addColorStop(.51,'#151323ac');fade.addColorStop(1,'#15132300');
 ctx.fillStyle=fade;ctx.fillRect(0,0,64,64);
 const ink=new T.MeshBasicMaterial({map:new T.CanvasTexture(tex),color:0x100d0e,transparent:true,opacity:.47,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const soleInk=ink.clone();soleInk.opacity=.78;
 const quad=new T.PlaneGeometry(1.57,1.41);quad.rotateX(-PI*.5);
 const crowd=routes.map(([route,u,speed],i)=>{
  const shadow=new T.Mesh(quad,ink),p=person(i);
  p.model.add(shadow);shadow.scale.setScalar(1/p.scale);shadow.position.y=.015;
  const dist=u*route.length;
  return {...p,route,dist,speed,cycle:i*.17,pace:1,time:i*3.48,walk:i<2?15:5+(i*11%18),pause:0}
 });
 function step(p,dt,i){
  const {route:r}=p,L=r.length;
  p.time+=dt;
  let dir=0;
  if(r.straight){
   const end=p.dist<L/2?L/2:L,d=end-p.dist;
   if(!p.pause&&d<.012){p.pause=2.5;p.pace=0}
   if(p.pause){
    p.pause=Math.max(0,p.pause-dt);
    const q=Math.min(1,Math.max(0,(1.5-p.pause)/1.32));dir=PI*q*q*(3-2*q);
    if(!p.pause){p.dist=end%L;dir=0}
   }
   p.pace=Math.min(p.pace+dt*1.68,p.pause?0:Math.min(1,sqrt(d*.82)))
  }else if(i<4){p.pace=1
  }else{
   if(p.pause)p.pause=Math.max(0,p.pause-dt);
   else if((p.walk-=dt)<=0){p.pause=2.3+(i<2?1:i%4*.67);p.walk=14+(i<2?5:(i*7)%13)}
   p.pace=Math.max(0,Math.min(1,p.pace+(p.pause?-1:1)*dt*1.8))
  }
  let delta=dt*p.pace*p.speed;
  if(r.straight)delta=Math.min(delta,L*.5-p.dist%(L*.5)-.00001);
  p.dist=(p.dist+delta)%L;
  const [x,z,yaw]=r.point(p.dist,i<4&&i%2?2.08:0);
  const prior=p.model.position;
  if(dt>0)p.cycle=(p.cycle+hypot(prior.x-x,prior.z-z)/(p.stride*p.scale))%1;
  p.model.position.set(x,ground.floor(x,z)+.016,z);p.model.rotation.y=yaw+dir;
  let side=0,speak=0,nod=0;
  if(i===5||i===6||mode===2&&(i===9||i===10)){
    const other=crowd[i===5||i===9?i+1:i-1].model.position,dx=other.x-x,dz=other.z-z;
    const near=1-smooth(hypot(dx,dz),2.3,3.72);
    const groupTime=conversation+(i>6?4.73:0);
    // Keep the first exchange distinct, then vary the speaking turns and pauses.
    const clock=(groupTime+.56*sin(groupTime*.42)*smooth(groupTime,6,12))%13.6;
    const a=windowed(clock,.43,3.35,.69),b=windowed(clock,3.11,5.64,.63),c=windowed(clock,8.48,10.62,.54);
    const first=(i===5||i===9)!==(Math.floor((groupTime+.56*sin(groupTime*.42))/13.6)%2===1);
    side=Math.sign(dx*cos(yaw+dir)-dz*sin(yaw+dir));
    speak=near*(first?a+c:b);nod=near*(first?windowed(clock,3.64,6.16,.55):windowed(clock,1.07,3.49,.52)+windowed(clock,9.19,11.01,.62));
  }
  p.pose(p.time,p.cycle,p.pace,side,speak,nod);
  if(mode===2&&i===11){
    const glance=windowed((conversation+1.6)%16.2,4.9,8.12,.76);
    p.head.rotation.y+=.68*glance;p.spine.rotation.y+=.14*glance;
    p.head.rotation.x+=.069*glance*sin(5.6*p.time);
  }
  if(p.sunShadow?.visible){
    const v=sun.position.clone().sub(sun.target.position);
    p.sunShadow.rotation.y=atan2(v.x,v.z);
    p.sunShadow.scale.z=1.62*p.scale*hypot(v.x,v.z)/Math.max(1,v.y);
    p.sunShadow.position.copy(p.model.position);p.sunShadow.position.y+=.022;
  }
 }
 // The table positions and chair heights come from makeRoom() in classroom.js.
 const library=new T.Group(),readers=[];
 library.name='晚自习 · 温习与书写';
 const desks=floorLink.group.getObjectByName('教室、外廊');
 desks.add(library);library.visible=false;
 let studyTime=0;
 function study(dt){
   if(!library.visible)return;
   studyTime+=dt;
   for(const p of readers)p.read(studyTime,p.desk);
 }
 function initReaders(){
   const shirt=studentSurface(cloth.clone(),.42);
   const page=document.createElement('canvas');page.width=256;page.height=320;
   const pen=page.getContext('2d');pen.fillStyle='#f2edda';pen.fillRect(0,0,256,320);
   pen.fillStyle='#afb8be';
   for(let n=0;n<16;n++)pen.fillRect(13,31+n*18,229,1);
   pen.fillStyle='#625f58';
   for(let n=0;n<8;n++)for(let k=0;k<19;k++)pen.fillRect(17+k*11,23+n*18,4+(k*n)%6,2+k%3);
   const map=new T.CanvasTexture(page);map.colorSpace=T.SRGBColorSpace;
   const paper=new T.MeshBasicMaterial({map,color:0xe9ddbf});
   const sheet=new T.PlaneGeometry(.196,.237).rotateX(-PI/2);
   const coverGeo=new T.BoxGeometry(.158,.212,.011),inside=new T.PlaneGeometry(.148,.204);
   const covers=[0x8d4740,0x32627c,0x496a53].map(color=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.53}));
   const labelGeo=new T.BoxGeometry(.092,.027,.001),labelMat=new T.MeshBasicMaterial({color:0xeee4cb});
   const seats=[[0,0],[0,2],[0,6],[1,1],[1,4],[1,5],[2,3],[2,6],[2,7],[3,0],[3,2],[3,3],[3,5],[4,1],[4,4],[4,7],[5,3],[5,6]];
   for(const [row,col] of seats){
     const j=readers.length,p=person([8,2,0,3,11,7,1,9][j%8],j);
     const {x,z,seatX,seatZ,top,surface}=desks.userData.seats[row*8+col];
     const scale=.951+(j*5%7)*.012;
     p.model.scale.setScalar(scale);
     p.model.position.set(seatX,0,seatZ+.019);
     const neighbour=[4,7,10].includes(j)?1:[5,8,11].includes(j)?-1:0;
     p.desk={x:(x-seatX)/scale,z:(z-seatZ-.019)/scale,y:(surface+.007)/scale,top:top/scale,neighbour};
     p.model.material=shirt;library.add(p.model);readers.push(p);
     if(p.textbook){
       const book=p.desk.book=new T.Group();p.model.add(book);
       book.position.set(0,1.004,.388);book.rotation.x=-.28;
       for(const s of [-1,1]){
         const half=new T.Mesh(coverGeo,covers[j%3]);half.position.set(s*.074,0,-.027);half.rotation.y=s*.34;book.add(half);
         const leaf=new T.Mesh(inside,paper);leaf.rotation.y=PI;leaf.position.z=-.006;half.add(leaf);
         if(s<0){const tag=new T.Mesh(labelGeo,labelMat);tag.position.set(0,.048,.006);half.add(tag)}
       }
     }
     const book=new T.Mesh(sheet,paper);book.position.set(x-.14,surface+.006,z-.047);book.rotation.y=.072*sin(j);
     p.page=book;library.add(book);
   }
 }
 function parasol(p,col,side){
   const g=new T.Group(),cloth=new T.MeshStandardMaterial({color:col,side:T.DoubleSide,roughness:.94});
   const cap=new T.Mesh(new T.SphereGeometry(.485,16,5,0,tau,0,1.41),cloth);
   cap.position.y=1.774;cap.scale.y=.43;
   const shaft=new T.Mesh(new T.CylinderGeometry(.009,.009,1.013,6),new T.MeshStandardMaterial({color:0x565457}));
   shaft.position.y=1.494;
   g.add(cap,shaft);g.position.set(side*.214,0,.275);g.visible=false;
   p.model.add(g);p.cover=g;
 }
 parasol(crowd[5],0x586e92,-1);parasol(crowd[6],0x996369,1);
 const life=window.campusLife=makeAfterClass({person,ground,cloth,ink,quad});
 // The clock controls attendance, not walking speed. Returning students
 // occupy individual seats in a fixed order, including when scrubbing backwards.
 function schedule(minute,seek=false){
   life.schedule(minute,seek);
   if(!readers.length)initReaders();
   const count=minute<12?Math.ceil(18*(1-minute/12)):Math.min(18,Math.max(0,Math.floor((minute-89)*.61)));
   library.visible=root.visible&&count>0;
   readers.forEach((p,j)=>{p.model.visible=p.page.visible=((j*7+3)%18)<count});
   if(seek)study(0);
   for(let i=0;i<crowd.length;i++){
     const p=crowd[i];
     const visible=i<4?minute>=3&&minute<48+i*3:i===4?minute>=8&&minute<65:
        minute>=[1,1,5,8,4,4,4][i-5]&&minute<[78,78,56,64,70,70,70][i-5];
     p.model.visible=visible;
     if(p.sunShadow)p.sunShadow.visible=visible&&minute<79;
   }
   shadowMat.opacity=.34*(1-smooth(minute,53,79));
   return count;
 }
 function weather(i){
   life.sync(root.visible,i);
   if(window.campusEvening?.current){schedule(window.campusEvening.current.minute);return}
   shadowMat.opacity=.34;
   for(const p of readers)p.model.visible=p.page.visible=true;
   for(let j=5;j<crowd.length;j++){crowd[j].model.visible=true;if(crowd[j].sunShadow)crowd[j].sunShadow.visible=mode===2}
   if(i===6&&!readers.length)initReaders();
   library.visible=i===6&&root.visible;study(0);
   for(let j=0;j<5;j++)crowd[j].model.visible=i!==6&&i!==5;
   for(const j of [5,6]){
     crowd[j].cover.visible=i===5&&mode===1;
     if(root.visible)step(crowd[j],0,j);
   }
 }
 function update(dt=0){
  if(!root.visible||!Number.isFinite(dt))return;
  conversation+=dt;study(dt);life.update(Math.min(1,dt));
  let remaining=Math.max(0,Math.min(1,dt));
  do{
   const d=Math.min(.06,remaining);
   for(let i=0;i<crowd.length;i++)step(crowd[i],d,i);
   remaining-=d
  }while(remaining>1e-8)
 }
 function toggle(visible){root.visible=!!visible;weather(sunIndex);if(root.visible)update(0)}
 // 进入活动近景时将该组放到可见的起点，离开后仍继续其路线。
 function focus(id){
   const group=id==='trackDay'?[0,1,2,3]:id==='basketDay'?[4]:id==='dorm'?[5,6]:[];
   for(const i of group){
     const p=crowd[i];p.dist=p.route.length*routes[i][1];p.pause=0;p.pace=1;step(p,0,i);
   }
 }
 // The two students who chat outside the dorm share the bend in the walk preview.
 // Keep their original route state so a visit does not reset the game.
 function bend(r){
   const a=14*PI/180,start=26*PI/180,arc=start*r,span=arc+65;
   return {straight:true,length:span*2,point(dist){
     const back=dist>=span,d=back?span*2-dist:dist;
     const theta=Math.max(0,start-d/r);
     const [x,z]=move(296,336,r*cos(theta),60+r*sin(theta)-Math.max(0,d-arc),14);
     return [x,z,PI-a-theta+(back?PI:0)];
   }};
 }
 // 放学队伍沿直道进入弯道，伙伴用同一条中心线的弧长计时，内外圈不会逐渐走散。
 function goingHome(radius){
   const mid=88.5,straight=104,span=straight+mid*1.27;
   return {straight:true,length:2*span,point(dist){
     const back=dist>=span,d=back?2*span-dist:dist;
     const a=Math.max(0,d-straight)/mid;
     const [x,z]=move(296,336,radius*cos(a),60+Math.min(0,d-straight)+radius*sin(a),14);
     return [x,z,-14*PI/180-a+(back?PI:0)];
   }};
 }
 // The static shadow atlas stays cached. A soft contact silhouette follows each pupil.
 const shadowArt=document.createElement('canvas');shadowArt.width=96;shadowArt.height=256;
 const pen=shadowArt.getContext('2d');pen.filter='blur(3px)';pen.fillStyle='#292132';
 function shape(x,y,w,h){
   pen.beginPath();pen.ellipse(x,y,w,h,0,0,tau);pen.fill();
 }
 shape(48,23,13,18);shape(48,82,27,55);shape(34,180,9,65);shape(62,177,9,58);
 const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowArt),transparent:true,
    color:0x181418,opacity:.34,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const longPlane=new T.PlaneGeometry(1.14,1).rotateX(-PI/2).translate(0,0,-.5);
 const pupils=[
   [5,87.5,118.9,2.04],[6,89.03,118.48,2.04],[7,90.7,135.1,2.27],
   [9,86.38,150.61,1.94],[10,87.87,151.24,1.94],[11,89.3,150.77,1.94],[8,90.86,80.3,2.43]
 ];
 let previous=null,mode=0;
 function walkPair(on,evening=false){
   const next=on?(evening?2:1):0;
   if(next===mode)return;
   if(previous){
     for(const [i,saved] of previous){
       const p=crowd[i];if(p.sunShadow)p.sunShadow.visible=false;
       Object.assign(p,saved);step(p,0,i);
     }
   }
   mode=next;previous=null;
   if(!on)return;
   previous=new Map();
   for(const [i,r,d,v] of evening?pupils:[[5,88.45,8.82,2.21],[6,90.14,9.08,2.21]]){
     const p=crowd[i];
     if(!p.sunShadow){
       p.sunShadow=new T.Mesh(longPlane,shadowMat);p.sunShadow.visible=false;root.add(p.sunShadow);
     }
     previous.set(i,{...p});
     Object.assign(p,{route:evening?goingHome(r):bend(r),dist:d,pace:1,pause:0,speed:v});
     p.sunShadow.visible=evening;
     step(p,0,i);
   }
 }
 // The overview follows at walking height, without taking control of any playable student.
 const cameraRoute=goingHome(89.4);
 function follow(close=false){
   if(!root.visible||mode!==2||crowd[5].dist>193)return false;
   if(close){
     const a=crowd[5].model,b=crowd[6].model,angle=(a.rotation.y+b.rotation.y)*.5+.176;
     view.mates=[ground.floor(a.position.x,a.position.z)+1.69,39,1.09];
     Object.assign(view,{x:(a.position.x+b.position.x)*.5,z:(a.position.z+b.position.z)*.5,a:angle,t:.127,d:5.93/.54});
     return true;
   }
   delete view.mates;
   const s=crowd[5].dist-17.9;
   const [x,z]=cameraRoute.point(s);
   const a=2.48-Math.max(0,(s-104)/88.5),d=23*cos(-.043);
   Object.assign(view,{x:x-d*sin(a),z:z-d*cos(a),a,t:-.043,d:23/.54});
   return true;
 }
 function restart(){
   if(mode!==2)return;
   conversation=0;
   for(const [i,,d] of pupils){
     const p=crowd[i];Object.assign(p,{dist:d,pace:1,pause:0,cycle:i*.17,time:i*3.48});step(p,0,i);
   }
 }
 life.sync(root.visible,sunIndex);
 update(0);window.campusNPC={root,update,toggle,focus,walkPair,follow,restart,weather,schedule};
})();


