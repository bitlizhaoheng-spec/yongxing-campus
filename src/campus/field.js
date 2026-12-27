function fieldDecor(){
 layer('一中 · 跑道与足球场');
 track(296,336,120,80,6,2.08,104,sportY);stripe(296,336,164,114,104,sportY,'#738448','#485f37');pitch(296,336,151,99,104,sportY,true);
 for(let k=-1;k<=1;k++){
  let [x,z]=move(399,507,k*33,0,14);arc(x,z,4.3,0,360,sportY,.4);
  for(let t of [-1,1]){hoop(...move(x,z,0,t*27,14),14,sportY,t);arc(...move(x,z,0,t*24,14),11.4,t>0?194:14,t>0?374:194,sportY,.36);arc(...move(x,z,0,t*18,14),3.8,0,360,sportY,.29)}
 }
 layer('树德 · 田径场与旗台');
 track(622,630,71,41.65,4,2.23,13,sportY);
 stripe(622,630,96,49,13,sportY,'#69a052','#87b45e');pitch(622,630,88,44,13,sportY,false);
 let q=axis(622,630,13);
 for(let j=0;j<3;j++)q(0,-27,10-1.3*j,5.2-.4*j,.42,'#969590',.79+j*.42);
 disk(...move(622,630,0,-27,13),.32,19,'#aeb5b8',1.98);
 const ink=paintAxis(622,630,13);
 for(let i=0;i<5;i++)ink(-9,-37.5-2.1*i,197,.26,'#ebd4bc');
 for(let i=0;i<4;i++)ink(-75+i*3.8,-41.75,.4,8.6,'#ead7c0');
}
function gymRoof(){
 layer('树德 · 风雨球场');
 let a=13,x=742,z=674,p=axis(x,z,a);
 p(0,0,74,68,1,'#a1a2a0',.23);p(0,0,71,65,.3,'#719b86',1.24);
 for(let s of [-1,1]){
  const ink=paintAxis(x,z,a,gymY);
  ink(s*17,0,29,54,'#eee8d0',1);ink(s*17,0,28.1,53.1,'#658c7a',2);
  ink(s*17,0,28.1,.4,'#ece5cd');
  arc(...move(x,z,s*17,0,a),3.4,0,360,gymY,.34);
  for(let v of [-1,1])hoop(...move(x,z,s*17,v*26,a),a,gymY,v)
 }
 let col='#45535c';
 for(let u=-33;u<=33;u+=11){
  for(let s of [-1,1]){p(u,s*29,.94,.94,17.2,'#757c7d',.42);p(u,s*29,1.17,1.17,6.5,'#a54937',1.14)}
  p(u,0,.5,64,.43,col,17.45);
  for(let v=-32;v<=32;v+=4)p(u,v,.24,.24,2+3*(1-Math.pow((Math.abs(v)-17)/17,2)),col,17.54);
 }
 for(let j=-22;j<=22;j++){
  let v=j*1.52,top=19.6+3*(1-Math.pow((Math.abs(v)-17)/17,2));
  p(0,v,74,1.57,.8,j%4?'#854537':'#9e5a48',top);p(0,v,73,1.54,.31,col,top-.29)
 }
 for(let s of [-1,1])p(0,s*30,73,.42,.6,col,17.48)
 for(let i=-19;i<=19;i++){let v=i*1.52;p(-5,v,8.9,1.6,.22,'#dae1df',20.46+3*(1-Math.pow((Math.abs(v)-17)/17,2)))}
}
function southernBlock(){
 layer('树德 · 彩框长楼');let x=620,z=699,p=axis(x,z,13),iv='#eae6de',blue='#567a78';
 p(0,0,167,23,.41,'#cfcec4',.23);p(0,4,166,14,6.4,'#aba89c',.54);p(0,0,166,23,30.55,iv,6.84);
 for(let j=-8;j<=8;j++){p(j*9.85,-10.4,1.48,1.46,6.5,iv,.48);if(j%3!==0){p(j*9.85,-3.2,8.7,.5,4.4,'#993b32',1.49);p(j*9.85,-3.6,7.9,.28,3.3,'#d3c8b6',1.88)}}
 for(let dir of [-1,1]){
  for(let j=1;j<=5;j++){
   let y=6.1*j;
   p(0,11.5*dir,164,.37,3.89,blue,y+2.1);
   p(0,11.5*dir,164,.52,.24,iv,y+4.93);
   for(let v=-11;v<=11;v++)p(v*7.1,dir*11.58,v%2===0?1.67:.51,.52,4.2,iv,y+1.96);
   for(let v=-5;v<=5;v++){
    if(j<=3)p(v*14.2,dir*11.62,7,.47,.44,'#b7604b',y+1.64);
    p(v*14.2+3.5,dir*12.1,1.65,.92,1.21,'#b9bab5',y+1.14)
   }
  }
  for(let i=-3;i<=3;i++){
   const col=['#588cbb','#e6be55','#b36353','#99bada','#bc6053','#e5bd4b','#6499c7'][i+3];let u=i*24.3;
   for(let j of [-1,0,1])p(u+4.8*j,dir*11.91,.84,1.16,12.6,col,25.43);
   for(let j=0;j<3;j++)p(u,dir*11.91,10.45,1.16,.88,col,25+j*6.06);
  }
  p(0,11.51*dir,166,.5,.7,'#b7604a',6.94);
 }
 p(0,0,168,24,.81,'#faf7e8',37.59);p(0,0,165,21.3,.54,'#8e8780',38.42);
 for(let t of [-1,1]){p(t*52,1,10,10,4,iv,38.95);p(t*52,1,11,11,.67,'#dad6c7',42.9)}
}


fieldDecor();

