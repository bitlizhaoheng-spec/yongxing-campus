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
  out.total++;p.x=src[0];p.z=src[1];p.y=a.ground.floor(p.x,p.z);a.pose(p)
 }
}
return out}
