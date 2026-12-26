function makePaths(ground){
 const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 function clear(x,z,u,v){
  let dx=u-x,dz=v-z;
  if(Math.hypot(dx,dz)<1e-6)return true;
  const [a,b]=ground.move(x,z,dx,dz);
  return Math.abs(a-u)+Math.abs(b-v)<.012
 }
 function find(x,z,tx,tz,step=2.05){
  if(clear(x,z,tx,tz))return [[tx,tz]];
  const heap=[],visited=new Set(),cost=new Map();
  function push(a){
   let i=heap.length;
   while(i){let j=(i-1)>>1;if(heap[j].score<=a.score)break;heap[i]=heap[j];i=j}
   heap[i]=a
  }
  function pop(){
   const p=heap[0],v=heap.pop();if(heap.length){
    let i=0;
    while(2*i+1<heap.length){let j=2*i+1;if(j+1<heap.length&&heap[j+1].score<heap[j].score)j++;if(v.score<=heap[j].score)break;heap[i]=heap[j];i=j}
    heap[i]=v
   }return p
  }
  push({u:x,v:z,i:0,j:0,k:0,d:0,score:0});
  let nearest=null,min=1e9;
  while(heap.length&&visited.size<8900){
   const p=pop();if(visited.has(p.k))continue;visited.add(p.k);
   const r=Math.hypot(tx-p.u,tz-p.v);if(r<min){min=r;nearest=p}
   if(r<step*2.1&&clear(p.u,p.v,tx,tz)){
    nearest={u:tx,v:tz,last:p};min=0;break;
   }
   for(let [i,j] of dirs){
    let I=p.i+i,J=p.j+j,k=I+J*4096;
    if(visited.has(k))continue;
    let u=x+I*step,v=z+J*step,d=p.d+step*(i&&j?1.41421356:1);
    if(u<44||v<85||u>872||v>865||cost.get(k)<=d)continue;
    if(!clear(p.u,p.v,u,v))continue;
    cost.set(k,d);push({u,v,k,d,i:I,j:J,last:p,score:d+1.31*Math.hypot(tx-u,tz-v)})
   }
  }
  if(min>2.95)return [];
  let list=[];
  while(nearest?.last){list.push([nearest.u,nearest.v]);nearest=nearest.last}
  list.reverse();
  const result=[];let i=0;
  while(i<list.length){
   let j=Math.min(i+22,list.length-1);
   while(j>i&&!clear(x,z,...list[j]))j--;
   result.push(list[j]);[x,z]=list[j];i=j+1;
  }
  return result;
 }
 return {find,clear};
}


;

