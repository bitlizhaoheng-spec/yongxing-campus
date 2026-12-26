// 教学内院：在旧窗带外重建间隔竖框、不锈钢栏杆、走廊天花、照明和落水管。
;(()=>{
 layer('一中 · 内院外廊栏杆与窗扇');
 for(const [cx,cz,w,d,a,N,sg] of [[467,309,126,28,13,6,1],[441,377,99,23,13,5,-1],[509,356,68,20,103,5,1]]){
  const p=axis(cx,cz,a),edge=sg*d/2,span=(w-2)/Math.round((w-2)/7.4),nn=Math.round((w-2)/span);
  const glass=['#526f78','#405764','#405664','#3e5564','#53717b','#3f535e'];
  for(let j=0;j<nn;j++){
   const u=1-w/2+span*(j+.5);
   if(cx===467&&Math.abs(Math.abs(u)-39.06)<5.8||cx===509&&Math.abs(u)<7.8)continue;
   for(let i=0;i<N;i++){
    const y=i*6.05;
    for(let k of [-1.5,-.5,.5,1.5]){
     const x=u+k*span/4;
     p(x,edge+sg*.312,span*.238,.081,2.69,glass[(3*j+2*i+Math.round(k+1.5))%6],y+2.27);
     p(x-span/8,edge+sg*.443,.087,.135,3.51,'#b7c4c6',y+2.28);
    }
    p(u,edge+sg*.443,span-.13,.153,.112,'#ced0ca',y+4.94);
    p(u,edge+sg*1.56,2.15,.125,.081,'#f8f9e6',y+7.39);
    if(j%3===1){
     for(let k=-4;k<=4;k++)p(u+k*.474,edge+sg*.484,.032,.057,2.73,'#71807c',y+2.28);
    }
   }
  }
  if(cx!==509){
   for(let i=0;i<N;i++){
     p(0,edge+sg*2.82,w,.105,.102,'#737f80',3.54+i*6.05);
     for(let k=0;k<=nn*2;k++)p((k-nn)*span/2,edge+sg*2.82,.094,.12,.58,'#9ba7a7',3.02+i*6.05);
   }
   for(let sign of [-1,1]){
     const x=(w/2-1.52)*sign;
     p(x,edge+sg*3.04,.23,.24,N*6.04,'#c6c8bf',.84);
     for(let k=0;k<2*N;k++)p(x,edge+sg*3.04,.31,.31,.16,'#939a97',1.73+k*3.01)
   }
  }
 }
 layer('一中 · 教学内院楼梯口');
 const panel=axis(467,309,13);
 // Keep the doorway in front of the ground-floor balustrade, below the canopy.
 const p=(x,v,...args)=>panel(x,v+.96,...args);
 for(const side of [-1,1]){
  const x=side*39.06;
  p(x,15.97,6.3,.34,4.49,'#85877f',1.62);
  p(x,16.22,5.87,.26,4.12,'#354549',1.68);
  for(let sign of [-1,1]){
   p(x+sign*1.478,16.389,2.75,.1,3.24,'#4e6867',1.75);
   p(x+sign*.139,16.483,.19,.1,3.48,'#b6bcb4',1.7);
   p(x+sign*.43,16.53,.07,.187,.91,'#d1d4cf',2.83);
   p(x+sign*1.48,16.49,3,.13,.21,'#a6afac',2.03);
  }
  p(x,16.49,5.91,.106,.16,'#b4b8b0',5.08);
  p(x,18.3,6.2,.297,.114,'#faffef',5.95);
 }
})();

