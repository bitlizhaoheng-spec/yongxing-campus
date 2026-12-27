;
// Only the player currently under local control uses this integrator. Speeds are
// in campus units/s. Animation, the guide and release all see the same speed.
function makeCourtFootwork(){
 const {hypot,sin,cos,atan2,min,max}=Math;
 const top=7.35,accel=46,coast=top/.14,brake=top/.06;
 let vx=0,vz=0,plant=0,flash=0,status='set',actor=null;
 function reset(){
   if(actor)actor.basketLow=0;
   vx=vz=plant=flash=0;status='set';actor=null;
 }
 function move(p,dt,f,r,run,yaw,ground,aiming,opposed=false,crouched=false){
   if(actor!==p){reset();actor=p}
   if(!(dt>0))return hypot(vx,vz)/top;
   const length=hypot(f,r),speed=hypot(vx,vz);
   const dx=(f*sin(yaw)-r*cos(yaw))/max(1,length);
   const dz=(f*cos(yaw)+r*sin(yaw))/max(1,length);
   const air=p.air>0||p.vy>0,reverse=length>.08&&dx*vx+dz*vz<-.65*speed*min(1,length);
   // Blend down and up over 140 ms. Jumping extends both knees.
   const low=p.basketLow=air?0:max(0,min(1,(p.basketLow||0)+(crouched?dt:-dt)/.14));
   // A short opposite tap plants the feet. Holding continues into a change
   // of direction once the plant is over. It cannot cancel a running jump.
   if(!air&&plant<=0&&speed>top*.08&&(reverse||opposed))plant=.10;
   const stopping=plant>0||opposed||length<.001;
   const target=stopping?0:(run&&!crouched?top:2.95)*(1-.48*low);
   const ax=dx*target-vx,az=dz*target-vz,delta=hypot(ax,az);
   const rate=stopping?(plant>0||opposed?brake:coast):accel;
   const t=air||delta===0?0:min(dt,delta/rate);
   const k=delta?t*rate/delta:0;
   const ox=vx,oz=vz;
   vx+=ax*k;vz+=az*k;
   if(hypot(vx,vz)<1e-7)vx=vz=0;
   // Integrate only until standstill, even during a long animation frame.
   const mx=vx*dt+(ox-vx)*t*.5,mz=vz*dt+(oz-vz)*t*.5;
   const [x,z]=ground.move(p.x,p.z,mx,mz);
   const distance=hypot(x-p.x,z-p.z);
   if(Math.abs(mx)>.00001&&Math.abs(x-p.x)<.000001)vx=0;
   if(Math.abs(mz)>.00001&&Math.abs(z-p.z)<.000001)vz=0;
   const pace=min(1,hypot(vx,vz)/top);
   if(pace>0)p.basketTravel=atan2(vx,vz);
   if(!aiming&&!stopping&&pace>.01){
     const da=p.basketTravel-p.h;
     p.h+=atan2(sin(da),cos(da))*(1-Math.exp(-18*dt));
   }
   p.x=x;p.z=z;p.y=ground.floor(x,z);
   const u=min(1,max(0,(pace-.32)/.68));
   p.phase+=distance*2*Math.PI/(2.06+1.32*u*u*(3-2*u));
   if(!air)plant=max(0,plant-dt-1e-10);
   flash=max(0,flash-dt);
   if(pace>.08)flash=0;
   else if(!air&&stopping&&speed>top*.08)flash=.44;
   status=pace<=.08?(flash>0?'stopped':'set'):air?'air':stopping?'braking':'moving';
   return pace;
 }
 return {move,reset,get status(){return status}};
}
;
