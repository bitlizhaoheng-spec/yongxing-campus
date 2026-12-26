// Carve out the doorway in the actual elevation and railing meshes; preserve all vertex attributes.
;(()=>{
 const origin=move(467,309,-39.06,18.25,13),c=C(13*rad),s=S(13*rad);
 const proj=(x,y,z,a)=>a===0?(x-origin[0])*c+(z-origin[1])*s:a===1?y:-(x-origin[0])*s+(z-origin[1])*c;
 const planes=[[0,-1.63,1],[0,1.63,-1],[1,1.68,1],[1,6.02,-1],[2,-9.8,1],[2,.45,-1]];
 for(const trim of [planes,[[0,3.08,1],[0,21.98,-1],[1,6.127,1],[1,12.76,-1],[2,-31.67,1],[2,-12.01,-1]]])for(const part of Object.values(parts)){
  if(!/一中 · 建筑 02|一中 · 内院外廊|一中 · 教学内院楼梯口/.test(part.name))continue;
  const p=[],n=[],k=[];
  function emit(q){for(let i=1;i+1<q.length;i++)for(const o of [q[0],q[i],q[i+1]]){
   p.push(o[0],o[1],o[2]);n.push(o[3],o[4],o[5]);k.push(o[6],o[7],o[8])
  }}
  for(let i=0;i<part.p.length;i+=9){
   let q=[i,i+3,i+6].map(j=>[...part.p.slice(j,j+3),...part.n.slice(j,j+3),...part.c.slice(j,j+3)]);
   for(const [axis,h,d] of trim){
    if(!q.length)break;
    const inside=[],outside=[],f=o=>(proj(o[0],o[1],o[2],axis)-h)*d;
    for(let j=0;j<q.length;j++){
     const a=q[j],b=q[(j+1)%q.length],u=f(a),v=f(b);
     (u>=0?inside:outside).push(a);
     if((u>=0)!==(v>=0)){
      const t=u/(u-v),o=a.map((x,i)=>x+(b[i]-x)*t);
      inside.push(o);outside.push(o);
     }
    }
    emit(outside);q=inside;
   }
  }
  part.p=p;part.n=n;part.c=k;
 }
 layer('一中 · 可进出的楼梯门厅');
 const p=axis(467,309,13);
 p(-39.06,15.86,3.3,5.49,.16,'#888582',1.52);
 for(const dir of [-1,1]){
  p(-39.06+dir*1.69,16.16,.12,3.58,4.39,'#cdc9be',1.68);
  p(-39.06+dir*1.664,17.93,.114,.125,4.39,'#535d5b',1.68);
 }
 p(-39.06,17.95,3.48,.11,.13,'#475353',5.93);
 p(-39.06,17.96,3.31,.22,.037,'#95948a',1.69);
})();

