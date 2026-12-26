// Add sparse leaf tips at the silhouette and break up uniform shrub colours.
;(()=>{
 let sd=93084;
 const next=()=>(sd=sd*16807%2147483647)/2147483647;
 const save=active;
 layer('南园和内院 · 灌木细叶');
 const a=active;
 for(const label of ['一中 · 内院花池与雕塑','老一中 · 南园砌石与红叶丛','老一中 · 园石与棕榈']){
  const {p,n,c}=parts[label],large=label.includes('内院');
  for(let j=0;j<p.length;j+=9){
   const red=c[j]>.113&&c[j]>c[j+1]*1.95&&c[j+2]>.053;
   const green=c[j+1]>c[j+2]*1.39&&c[j+1]>c[j]*1.14;
   if(!(green||red)||p[j+1]<.81||n[j+1]<-.38||!large&&next()>.37)continue;
   const v=(k,d)=>p[j+k+d]-p[j+d];
   const area=Math.hypot(v(3,0),v(3,1),v(3,2))*Math.hypot(v(6,0),v(6,1),v(6,2));
   if(area>5.2)continue;
   const count=large?Math.min(6,Math.floor(area*4+next())):1;
   for(let i=0;i<count;i++){
    const u=next(),w=(1-u)*next();
    const at=k=>p[j+k]+u*v(3,k)+w*v(6,k);
    const X=at(0),Y=at(1),Z=at(2),a0=next()*Math.PI*2,r=(large?.127:.082)*(.62+.8*next()),dx=r*C(a0),dz=r*S(a0);
    // A second scale of leaves softens silhouettes in the teaching courtyard.
    if(large&&green&&j%117===0&&i===0&&Y>1.3)
      leafPositions.push([X,Y,Z,.32+.09*S(j),.28,.97,false]);
    const h=r*(next()-.26),color=(.73+next()*1.58);
    const tip=[X+dx,Y+h+.044,Z+dz],left=[X+.38*dz,Y-.011,Z-.38*dx],base=[X-dx,Y-h,Z-dz],right=[X-.38*dz,Y+.021,Z+.38*dx];
    for(const point of [tip,left,right,left,base,right]){
      a.p.push(...point);
      a.n.push(-S(a0)*.6,.8,C(a0)*.6);
      const k=color*(point===tip?1.16:point===base?.62:1);
      for(let h=0;h<3;h++)a.c.push(Math.min(1,c[j+h]*k))
    }
   }
  }
 }
 active=save;
})();

