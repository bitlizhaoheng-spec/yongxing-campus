// 与西看台的两个实际梯段共用场地局部坐标。操场朝向为 +u。
const radioPath=(()=>{
 const theta=14*Math.PI/180,c=Math.cos(theta),s=Math.sin(theta);
 const xy=(u,v)=>[296+u*c-v*s,336+u*s+v*c];
 const uv=(x,z)=>[(x-296)*c+(z-336)*s,(z-336)*c-(x-296)*s];
 const point=xy(-84.4,0),desk=xy(-86.5,0);
 const near=(x,z)=>x>200&&x<226&&z>292&&z<339;
 const within=(u,v)=>u>=-91.3&&u< -80.12&&Math.abs(v)<20;
 const inside=(x,z)=>near(x,z)&&within(...uv(x,z));
 // 台下入口与上层前檐在俯视图中重叠。入口保留给下层，向内走过顶层平台才登台。
 function valid(u,v){
  const a=Math.abs(v);
  if(u>=-80.12)return true;
  if(a>19.42||u< -90.68)return false;
  if(u<=-83.53)return a>3.08||u>=-85.1||u<=-87.9;
  if(a>=18.35)return u<=-81.34;
  return u>=-82.32&&(a<=7.41||u<=-81.34);
 }
 function floor(x,z){
  if(!near(x,z))return null;
  const [u,v]=uv(x,z);
  if(!within(u,v))return null;
  if(u<=-83.01||Math.abs(v)>=18.33)return 5.875;
  return .57+Math.max(0,Math.min(16,1+Math.floor((Math.abs(v)-7.9765)/.647)))*.3315;
 }
 function step(x,z,dx,dz){
  if(!near(x,z))return null;
  let [u,v]=uv(x,z);
  const du=dx*c+dz*s,dv=dz*c-dx*s;
  if(!within(u,v)&&!within(u+du,v+dv))return null;
  if(valid(u+du,v))u+=du;
  if(valid(u,v+dv))v+=dv;
  return xy(u,v);
 }
 // 从入口向两侧各走 16 级台阶。中途手动接管后仍可从本段继续或原路返回。
 function stairs(x,z,up){
  const [u,v]=uv(x,z),side=v< -0.1?-1:1;
  const lane=[[-78.65,6.7],[-81.78,6.7],[-81.78,18.84],[-84.4,18.84],[-84.4,0]];
  const toWorld=([i,j])=>xy(i,j*side);
  if(!within(u,v))return lane.map(toWorld);
  let pre=[],i=0;
  if(u<=-83.53){
   if(u< -85.1&&Math.abs(v)<3.5)pre.push([u,3.5]);
   pre.push([-84.4,Math.max(u< -85.1?3.5:0,Math.abs(v))]);
   i=4;
  }else if(Math.abs(v)>=18.35)i=3;
  else if(Math.abs(v)>7.41)i=2;
  else i=1;
  if(i===1&&!up)pre.push(lane[1]);
  return pre.concat(up?lane.slice(i):lane.slice(0,i).reverse()).map(toWorld);
 }
 return {id:12,point,desk,inside,step,floor,stairs,yaw:-Math.PI/2-theta};
})();
