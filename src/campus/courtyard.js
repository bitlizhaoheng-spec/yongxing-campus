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


// 内院三面墙沿用原有开间。仅加贴墙细部，避开真实可进出的楼梯洞口。
;(()=>{
 const prev=active;
 layer('一中 · 教学内院窗台及管线');
 for(const [x,z,w,d,angle,floors,sign] of [[467,309,126,28,13,6,1],[441,377,99,23,13,5,-1],[509,356,68,20,103,5,1]]){
   const place=axis(x,z,angle),count=Math.round((w-2)/7.4),pitch=(w-2)/count;
   const p=(u,v,W,D,H,col,y)=>place(u,sign*(d/2+v),W,D,H,col,y);
   for(let floor=0;floor<floors;floor++){
     const y=floor*6.05;
     if(x!==509){
       p(0,2.79,w,.48,.098,'#a59e92',y+3.14);
       p(0,2.96,w,.067,.077,'#bdbaad',y+1.9);
       p(0,1.19,w,.06,.074,'#8a887e',y+6.56);
       p(0,.88,w,.075,.047,'#9b9990',y+6.41);
     }
     for(let i=0;i<count;i++){
       const u=-w/2+1+pitch*(i+.5);
       if((x===467&&Math.abs(Math.abs(u)-39.06)<5.8)||(x===509&&Math.abs(u)<7.8))continue;
       const door=x!==509 && i%4===1;
       p(u,.58,pitch-.59,.58,.121,'#d5d4cd',y+2.23);
       p(u,.56,pitch-.68,.27,.11,'#a4a29c',y+5.79);
       if(door){
         const t=u-pitch*.247;
         p(t,.65,2.11,.11,3.9,'#5c554c',y+1.98);
         p(t,.74,1.92,.085,3.66,i%3?'#775141':'#45665d',y+2.02);
         p(t,.8,1.64,.06,.66,'#374e54',y+4.83);
         p(t,.81,.61,.055,.19,'#d8bf84',y+4.29);
         p(t+.76,.88,.08,.145,.27,'#b3b4ad',y+3.4);
       }
       if(x===509)continue;
       for(const s of [-1,1]){
         p(u+s*1.15,1.57,.082,.085,.37,'#91948e',y+6.94);
         p(u+s*1.22,1.57,.14,.33,.14,'#8e9797',y+6.9);
       }
       p(u,1.57,2.41,.22,.12,'#f1f2e7',y+6.92);
       if((i+floor*2)%5===2){
         const t=u+1.71;
         p(t,.71,1.58,.76,.97,'#c7c7bf',y+5.04);
         for(let k=0;k<5;k++)p(t,1.1,1.26,.052,.064,'#797f7e',y+5.21+k*.14);
       }
     }
   }
   for(const side of [-1,1]){
     const u=side*(w/2-1.45),v=x===509?1:3.26;
     disk(...move(x,z,u,sign*(d/2+v),angle),.133,6.05*floors,'#d4d4c9',1.18);
     for(let j=0;j<floors;j++)p(u,v,.32,.34,.104,'#807264',3.14+6.05*j);
   }
 }
 active=prev;
})();
