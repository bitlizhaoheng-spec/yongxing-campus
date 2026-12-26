// An independent set of static sculptures. No joints or motion in this layer.
function makeExhibition(){
 const layer=new T.Group();layer.name='中圈 · 经典阵容静态展';scene.add(layer);
 const scale=1.75,U=new T.Vector3(Math.sin(14*rad),0,-Math.cos(14*rad)),V=new T.Vector3(-U.z,0,U.x);
 const at=(u,y,v)=>[296+U.x*u+V.x*v,y,336+U.z*u+V.z*v];
 const xx=[0,1,2,3,4,5,6,7,8,9,10,19,20,21,18,17,16,15,14,13,12,11];
 const points=xx.map((ix,k)=>{
  let t=k-10.5,dx=1.52*t+Math.sign(t)*.28,v=Math.abs(t)>3?-3.65:0;
  return {ix,dx,v}
 });
 const holders=[];
 function add(p){
  if(holders[p.ix])return;
  const i=p.ix,record=squads[i];
  const figure=i<11?makeBarcaPlayer(i):makeMadridPlayer(i-11);
  const mount=new T.Group();mount.add(figure);
  const bounds=new T.Box3().setFromObject(figure,true);
  figure.position.y-=bounds.min.y;
  mount.name=record.cn+' · 静态';mount.position.set(...at(p.dx,.914,p.v));
  mount.scale.setScalar(scale);mount.rotation.y=Math.atan2(V.x,V.z)-.11*Math.sign(p.dx);
  let tri=0;
  figure.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;tri+=(o.geometry.index||o.geometry.attributes.position).count/3}});
  const contact=new T.Mesh(plane,new T.MeshBasicMaterial({map:tone,transparent:true,opacity:.77,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  contact.position.copy(mount.position);contact.position.y=.949;contact.scale.set(1.48,1,.98);contact.rotation.y=mount.rotation.y;
  const shade=contact.clone();shade.material=contact.material.clone();
  layer.add(mount,contact,shade);
  holders[i]={mount,shade,contact,h:(bounds.max.y-bounds.min.y)*scale,tri};
 }
 const prop=fb.group.children.find(o=>o.name==='黑白足球').clone();
 prop.position.set(...at(0,1.124,1.03));prop.castShadow=false;prop.receiveShadow=true;
 const mark=new T.Mesh(plane,new T.MeshBasicMaterial({map:tone,transparent:true,opacity:.89,depthWrite:false}));
 mark.scale.set(.87,1,.68);mark.position.set(...at(0,.949,1.03));layer.add(prop,mark);
 let kind='front',active=false;
 const view=(id)=>{
  kind=id;
  let p=points.find(o=>o.ix===+id);
  if(id==='front')return [...at(0,3.16,12.18),...at(0,2.51,0),32];
  if(id==='all')return [...at(0,6.4,32),...at(0,2.48,-1.64),43];
  if(id==='red'||id==='white'){
   const s=id==='red'?-1:1;return [...at(s*8.61,4.62,17.7),...at(s*8.61,2.45,-1.5),41]
  }
  return [...at(p.dx-.46,2.96,p.v+5.38),...at(p.dx,2.52,p.v),46];
 };
 const old=scene.onBeforeRender;
 scene.onBeforeRender=function(renderer,world,camera){
  old.apply(this,arguments);
  layer.visible=active&&!api.active;
  if(!layer.visible)return;
  const v=sun.position,w=sun.target.position,k=1/Math.max(50,v.y-w.y),dx=(w.x-v.x)*k,dz=(w.z-v.z)*k;
  for(const p of points){
   if(kind==='front'&&Math.abs(p.dx)>4.6&&!holders[p.ix])continue;
   add(p);
   const {mount,shade,contact,h}=holders[p.ix];
   const on=kind==='front'?Math.abs(p.dx)<4.6:kind==='red'?p.ix<11:kind==='white'?p.ix>=11:true;
   mount.visible=contact.visible=shade.visible=on;
   shade.position.set(mount.position.x+.47*h*dx,.943,mount.position.z+.47*h*dz);
   shade.scale.set(.96,1,Math.max(1.33,h*1.31*Math.hypot(dx,dz)));
   shade.rotation.y=Math.atan2(dx,dz);shade.material.opacity=Math.min(.45,sun.intensity*.164);
  }
  layer.updateMatrixWorld(true);
 };
 const controls=document.createElement('div');controls.id='showcase';
 controls.innerHTML='<button data-shot="front">MSN × BBC</button><button data-shot="all">全员 22</button><select aria-label="选择球星" id="starPick"></select>';
 ui.append(controls);
 const pick=el('starPick');
 pick.add(new Option('球星近看','-'));
 for(const team of [0,1]){
  const group=document.createElement('optgroup');group.label=team?'皇马 2016–17':'巴萨 2014–15';
  group.append(new Option('全队 11 人',team?'white':'red'));
  for(const a of squads.filter(a=>a.team===team))group.append(new Option(a.no+'  '+a.cn,''+a.ix));
  pick.append(group)
 }
 const buttons=Array.from(controls.querySelectorAll('button'));
 function choose(id){
  if(id==='-')id='front';items[starIndex][2]=view(id);show(starIndex)
 }
 function sync(on){
  active=on;controls.hidden=!on;
  buttons.forEach(b=>b.classList.toggle('picked',kind===b.dataset.shot));
  pick.value=['front','all'].includes(kind)?'-':kind;
  if(on)el('dHelp').textContent='老一中中圈 · 球星静态展　/　拖动旋转，滚轮缩放';
 }
 buttons.forEach(b=>b.onclick=()=>choose(b.dataset.shot));
 pick.onchange=()=>choose(pick.value);
 return {sync,view,choose,read:()=>holders.filter(Boolean).map(o=>[o.mount.name,o.h,o.tri])}
}

