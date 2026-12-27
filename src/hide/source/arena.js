// Local X follows the three courts, +Z heads through the south gates to the garden.
function hideArena(ground) {
  const angle = 14 * Math.PI / 180, c = Math.cos(angle), s = Math.sin(angle);
  const wx = (x, z) => 399 + x * c - z * s, wz = (x, z) => 507 + x * s + z * c;
  const floor = (x, z) => ground.floor(wx(x,z), wz(x,z));
  const outline = [[-51,-31],[51,-31],[51,44],[114,44],[114,76],[-9,76],[-9,47],[-51,47]];
  const inside = (x,z) => x>=-51 && x<=114 && z>=-31 && z<=76 &&
    (x<=51 || z>=44) && (z<=47 || x>=-9);
  // A straight segment must also clear both re-entrant corners.
  function inBounds(x,z,u,v) {
    if (!inside(x,z) || !inside(u,v)) return false;
    if (Math.min(z,v)<44 && Math.max(z,v)>=44 && x+(u-x)*(44-z)/(v-z)>51) return false;
    if (Math.max(z,v)>47 && Math.min(z,v)<=47 && x+(u-x)*(47-z)/(v-z)<-9) return false;
    return true;
  }
  function camera(x,z,dx,dz,y0,y1) {
    return ground.camera(wx(x,z),wz(x,z),dx*c-dz*s,dx*s+dz*c,y0,y1);
  }
  function sight(x,z,u,v,h1=2.1,h2=1.4) {
    return camera(x,z,u-x,v-z,floor(x,z)+h1,floor(u,v)+h2) === 1;
  }
  function move(x,z,dx,dz) {
    const count = Math.max(1,Math.ceil(Math.hypot(dx,dz)/.31));
    dx/=count; dz/=count;
    for (let i=0;i<count;i++) {
      let u = Math.min(114,Math.max(-51,x+dx)), v = Math.min(76,Math.max(-31,z+dz));
      if(Math.abs(v-44)<1e-8) v=44;
      if(Math.abs(v-47)<1e-8) v=47;
      if (!inBounds(x,z,u,v)) {
        if (z<44) u=Math.min(51,u);
        if (x>51) v=Math.max(44,v);
        if (z>47) u=Math.max(-9,u);
        if (x<-9) v=Math.min(47,v);
      }
      const [X,Z] = ground.move(wx(x,z),wz(x,z),(u-x)*c-(v-z)*s,(u-x)*s+(v-z)*c);
      const a=(X-399)*c+(Z-507)*s, b=(Z-507)*c-(X-399)*s;
      if (Math.abs(a-u)+Math.abs(b-v)<1e-8) {x=u;z=v}
      else if (inBounds(x,z,a,b)) {x=a;z=b}
    }
    return [x,z];
  }
  function clear(x,z,u,v) {
    if (!inBounds(x,z,u,v)) return false;
    const X=wx(x,z), Z=wz(x,z), U=wx(u,v), V=wz(u,v);
    // Stop as soon as a wall diverts us. Simulating the rest of a long
    // blocked segment is particularly expensive in the garden's dense beds.
    const sections=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/2.01));
    const dx=(U-X)/sections, dz=(V-Z)/sections;
    for(let i=0;i<sections;i++) {
      const [a,b]=ground.move(X+i*dx,Z+i*dz,dx,dz);
      if(Math.abs(a-X-(i+1)*dx)+Math.abs(b-Z-(i+1)*dz)>.002) return false;
    }
    return true;
  }
  // Build only the component reachable BOTH ways from the centre circle.
  // A ledge that can be jumped down but not climbed up must not become a spawn.
  const step=2, stride=96, graph=new Map(), nodes=[];
  function add(x,z) {
    const p={x,z,key:x+stride*z,edges:[],index:nodes.length};
    nodes.push(p); graph.set(p.key,p); return p;
  }
  add(0,0);
  const dirs=[[step,0],[-step,0],[0,step],[0,-step]];
  for (let i=0;i<nodes.length;i++) {
    const p=nodes[i];
    for (const [dx,dz] of dirs) {
      const u=p.x+dx, v=p.z+dz;
      let q=graph.get(u+stride*v);
      if (q && q.index<i) continue;
      if (!clear(p.x,p.z,u,v) || !clear(u,v,p.x,p.z)) continue;
      if (!q) q=add(u,v);
      p.edges.push(q); q.edges.push(p);
    }
  }
  // Preserve exact free positions. If the point falls in a wall, choose a
  // connected grid point instead of the nominally closest side of that wall.
  function anchor(x,z) {
    const near=[];
    let nearest=null, best=Infinity;
    for (const p of nodes) {
      const d=(p.x-x)**2+(p.z-z)**2;
      if (d<best) {best=d;nearest=p}
      if (d===0) return [p,x,z];
      if (d<36) near.push({p,d});
    }
    if(inside(x,z) && clear(x,z,x,z)) {
      near.sort((a,b)=>a.d-b.d);
      for(const {p} of near)
        if(clear(p.x,p.z,x,z) && clear(x,z,p.x,p.z)) return [p,x,z];
    }
    return [nearest,nearest.x,nearest.z];
  }
  function snap(x,z) { return anchor(x,z).slice(1) }
  const queue=new Array(nodes.length), seen=new Uint32Array(nodes.length);
  let mark=0;
  function path(x,z,u,v) {
    if (clear(x,z,u,v)) return [[u,v]];
    const [start,sx,sz]=anchor(x,z), [end,ex,ez]=anchor(u,v);
    if (sx!==x || sz!==z) return [];
    // Unit edge weights make a FIFO queue sufficient. String-pull the grid
    // path with the same ground tests that human movement uses.
    mark++;
    let head=0, tail=0;
    queue[tail++]=start; start.prev=null; seen[start.index]=mark;
    while (head<tail && seen[end.index]!==mark) {
      const p=queue[head++];
      for (const q of p.edges) {
        if (seen[q.index]===mark) continue;
        q.prev=p; seen[q.index]=mark; queue[tail++]=q;
      }
    }
    const trail=[[ex,ez]], result=[];
    let dx=0,dz=0;
    for (let q=end;q;q=q.prev) {
      const next=trail[trail.length-1], a=q.x-next[0], b=q.z-next[1];
      if(a===0 && b===0) continue;
      // Keep the approaches to the fence and south track as turn candidates.
      if(a===dx && b===dz && !(b && [32,36,42,44,46].includes(next[1]))) trail.pop();
      trail.push([q.x,q.z]);
      dx=a; dz=b;
    }
    for (let i=trail.length-1;i>=0;) {
      let j=i;
      while (j>0 && clear(x,z,...trail[j-1])) j--;
      // NPCs move on slightly before reaching a waypoint. Leave enough
      // clearance to turn east here without snagging the inside corner.
      if(j>0 && trail[j][0]===50 && trail[j][1]===44 &&
        clear(x,z,50,44.6) && clear(50,44.6,...trail[j-1])) trail[j]=[50,44.6];
      if (Math.hypot(trail[j][0]-x,trail[j][1]-z)>.001) result.push(trail[j]);
      [x,z]=trail[j]; i=j-1;
    }
    return result;
  }
  return {floor,move,clear,sight,camera,path,snap,outline};
}
