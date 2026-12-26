()=>{const a=__play,f=floorLink,out={};a.action('play');
out.actors=a.groups.map(g=>g.filter(t=>t.model.root.visible).length);
out.names=a.pupils().map(p=>p.name);
out.indoor=scene.children.includes(f.group)&&scene.children.includes(a.team);
const npc=window.campusNPC,pt=npc.root.children.map(m=>m.position.clone());
for(let i=0;i<40;i++)npc.update(.08);
out.npc=[npc.root.children.length,npc.root.children.filter((m,i)=>m.position.distanceTo(pt[i])>.1).length];
out.bad=[];out.total=0;
// Check the running formation for one lap, both turns of the dorm lane and the dribble.
const group=npc.root.children,ball=npc.root.getObjectByName('篮球 · 课间运球');
let low=Infinity,high=-Infinity;
for(let i=0;i<1480;i++){
 npc.update(.1);
 const [p,q]=group;
 const spacing=p.position.distanceTo(q.position);
 if(!(spacing>1.95&&spacing<2.24)){out.bad.push(['formation',i,spacing]);break}
 if(!ball){out.bad.push(['missing basketball']);break}
 low=Math.min(low,ball.position.y);high=Math.max(high,ball.position.y);
 for(const m of group.slice(5,7)){
   const {x,z}=m.position,side=-(x-459)*Math.sin(14*Math.PI/180)+(z-646)*Math.cos(14*Math.PI/180);
   if(!(side>=-21&&side<=-18)){out.bad.push(['dorm',i,side]);break}
 }
 if(out.bad.length)break;
}
if(!(low>=.118&&low<.16&&high>.82&&high<.88))out.bad.push(['bounce',low,high]);
if(f.valid(0,4.12)||!f.valid(0,3.79))out.bad.push(['lectern']);
out.life={lap:!out.bad.length,bounce:[low,high]};
for(let i=0;i<3;i++){
 a.action('squad',i);
 for(let j=0;j<a.groups[i].length;j++){
  a.action('select',j);const p=a.current(),src=[p.x,p.z];
  const wa=a.testWalk(9),d=Math.hypot(...f.dest(9).map((n,k)=>n-[p.x,p.z][k]));
  const wb=a.testWalk(8),r=Math.hypot(...f.dest(8).map((n,k)=>n-[p.x,p.z][k]));
  if(d>.12||r>.12)out.bad.push([i,j,...src,d,r,wa,wb]);
  // 教学楼门口到主席台，再进教室，返回主席台，走到中场。
  for(const id of [12,9,12,4]){
    const path=a.testWalk(id),[x,z]=id===9?f.dest(9):a.schoolPath.places[id];
    if(Math.hypot(p.x-x,p.z-z)>.12||(id===12&&Math.abs(p.y-5.875)>.02))
      out.bad.push([i,j,id,path,p.y]);
  }
  out.total++;p.x=src[0];p.z=src[1];p.y=a.ground.floor(p.x,p.z);a.pose(p)
 }
}
// Check the hand-off from the interior route to each outdoor stop.
a.action('squad',0);a.action('select',0);
out.scenic=[];
for(const id of [10,9,10,13,6,14,13,14,6,13,9,10,8,12,14,12,13,12,9]){
 const walk=a.testWalk(id),p=a.current();
 const [x,z]=(id===9||id===10||id===8)?f.dest(id):a.schoolPath.places[id];
 const distance=Math.hypot(x-p.x,z-p.z);
 if(!(distance<.12))out.bad.push(['scenic',id,distance,walk]);
 out.scenic.push(id);
}
return out}
