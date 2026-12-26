()=>{const a=__play,f=floorLink,out={};a.action('play');
out.actors=a.groups.map(g=>g.filter(t=>t.model.root.visible).length);
out.names=a.pupils().map(p=>p.name);
out.indoor=scene.children.includes(f.group)&&scene.children.includes(a.team);
const npc=window.campusNPC,pt=npc.root.children.map(m=>m.position.clone());
for(let i=0;i<40;i++)npc.update(.08);
out.npc=[npc.root.children.length,npc.root.children.filter((m,i)=>m.position.distanceTo(pt[i])>.1).length];
out.bad=[];out.total=0;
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
return out}
