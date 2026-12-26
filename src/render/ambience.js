// Non-musical Web Audio foley, driven by distance walked and distance to the court.
// No audio files, microphone or network. The AudioContext starts only on a user gesture.
window.tripFoley=(()=>{
 let ac,master,noise,timer,wind,canopy,fan,indoor=false,prev=-1,enabled=false,side=1;
 const key=el('tripAudio');
 function channel(level,pan=0){
   const g=ac.createGain(),stereo=ac.createStereoPanner();
   g.gain.value=level;stereo.pan.value=pan;g.connect(stereo).connect(master);return g;
 }
 function bed(hz,q){
   const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),amp=channel(0);
   src.buffer=noise;src.loop=true;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q;
   src.connect(filter).connect(amp);src.start(0,Math.random()*3);
   return amp;
 }
 function tap(start,end,length,level,pan,delay=0,air=false){
   if(!enabled||ac.state!=='running')return;
   const now=ac.currentTime+delay,amp=channel(.00001,pan);
   const src=air?ac.createBufferSource():ac.createOscillator();
   if(air){
     const filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=.91;
     filter.frequency.setValueAtTime(start,now);filter.frequency.exponentialRampToValueAtTime(end,now+length);
     src.buffer=noise;src.connect(filter).connect(amp);src.start(now,Math.random()*2);
   }else{
     src.frequency.setValueAtTime(start,now);src.frequency.exponentialRampToValueAtTime(end,now+length);
     src.connect(amp);src.start(now);
   }
   amp.gain.setValueAtTime(.00001,now);amp.gain.exponentialRampToValueAtTime(level,now+.009);
   amp.gain.exponentialRampToValueAtTime(.00001,now+length);
   src.stop(now+length+.01);src.onended=()=>{src.disconnect();amp.disconnect()};
 }
 // A struck, non-musical electric school bell. Short inharmonic transients
 // share the same gesture-gated master bus as the campus ambience.
 function bell(beat){
   if(!enabled)return;
   const level=beat===115?.046:.072;
   for(const d of (beat===120?[0,.87]:[0])){
     for(let j=0;j<8;j++){
       const at=d+j*.074;
       for(const [hz,g] of [[907,1],[1483,.48],[2379,.28],[3667,.165]])
         tap(hz+5*(j%2),hz-.8,j===7?.95:.43,g*level,-.16,at);
       tap(3300,790,.094,level*.42,-.16,at,true);
     }
   }
 }
 function courtHit(x,z,kind){
   const clock=window.campusEvening?.current;
   if(clock&&(!clock.playing&&!window.__play.walkingScene||clock.inside||clock.minute>=68))return;
   if(!enabled||sunIndex===5||sunIndex===6||!el('campusGuide').classList.contains('routeMode'))return;
   const observer=window.__play.walkingScene?window.__play.status():pc.position;
   const d=Math.hypot(observer.x-x,observer.z-z);
   if(d>64)return;
   const pan=Math.min(.72,Math.max(-.72,((x-observer.x)*Math.cos(observer.yaw??view.a)-(z-observer.z)*Math.sin(observer.yaw??view.a))/Math.max(d,1)));
   const v=.14*(1-d/64);
   if(kind==='net'){tap(5700,1200,.34,v*.83,pan,0,true);return}
   if(kind==='bounce')tap(154,67,.255,v,pan);
   tap(608,211,.13,v,pan,0,true);
 }
 function mix(){
   if(!ac||!enabled)return;
   const wet=sunIndex===5,late=sunIndex===6;
   const clock=window.campusEvening?.current;
   const inside=clock?clock.inside:view.id==='journey'&&indoor||view.story==='books';
   master.gain.setTargetAtTime(clock&&!clock.playing&&!window.__play.walkingScene?0:.56,ac.currentTime,.052);
   if(clock){
     const k=clock.night;
     for(const [node,val] of [[wind,inside?.012:.064-.03*k],[canopy,inside?.005:.021-.013*k],[fan,inside?.052+.068*k:.001]])
       node.gain.setTargetAtTime(val,ac.currentTime,.41);
     return;
   }
   for(const [node,val] of [[wind,inside?.014:wet?.108:.063],[canopy,inside?.005:wet?.034:late?.008:.017],[fan,inside?.113:.002]])
     node.gain.setTargetAtTime(val,ac.currentTime,.35);
 }
 function environment(){
   if(!enabled)return;
   const wet=sunIndex===5,late=sunIndex===6;
   const {x,z}=window.__play.walkingScene?window.__play.current():pc.position,r=Math.random(),pan=r*1.6-.8;
   const court=Math.hypot(x-345,z-490);
   mix();
   const clock=window.campusEvening?.current;
   if(clock){
     const m=clock.minute;
     if(clock.playing||window.__play.walkingScene){
       if(clock.inside){
         if(m>=88||m<12){
           tap(1730,3200,.23,.048,pan,0,true);tap(2700,660,.44,.071,pan,.11,true);
           if(m>=102)for(let i=0;i<5;i++)tap(2810,1550,.108,.019,pan,.57+i*.089,true);
         }
         if(clock.shot==='books'&&m<119){
           for(let i=0;i<3;i++){tap(146,69,.138,.07,pan,i*.427);tap(1470,264,.17,.085,pan,i*.427,true)}
         }
       }else{
         if(m<61&&r>.53){tap(2140,3070,.156,.02,pan);tap(3020,1700,.204,.016,pan,.13)}
         if(m<55&&clock.shot!=='game'){
           for(let i=0;i<4;i++){tap(154,71,.155,.063,pan,i*.403);tap(1130,350,.147,.056,pan,i*.403,true)}
         }
         if(m>62)for(let j=0;j<4;j++)tap(4140,4380,.098,.012*clock.night,pan,j*.097);
       }
     }
     timer=setTimeout(environment,(clock.playing||window.__play.walkingScene?1230+Math.random()*1350:510));
     return;
   }
   if(indoor&&view.id==='journey'||view.story==='books'){
     if(r>.45){tap(1350,3100,.26,.053,pan,0,true);tap(2600,650,.43,.054,pan,.13,true)}
     if(late)for(let k=0;k<5;k++)tap(2300,1580,.09,.013,pan,.45+k*.102,true);
   }else if(wet){
     const f=620+Math.random()*820;
     tap(f,f*1.72,.092,.046,pan);tap(2600,760,.155,.061,pan,.016,true);
   }else if(late){
     for(let k=0;k<4;k++)tap(4190,4360,.076,.009,pan,k*.095);
   }else{
     if(r>.58){tap(2350,3390,.19,.021,pan);tap(3150,1940,.18,.019,pan,.13)}
     if(court<58&&!walkMix.value){
       const volume=.125*(1-court/65);
       for(let k=0;k<3;k++){tap(146,71,.23,volume,.65,k*.51);tap(530,210,.13,volume,.65,k*.51,true)}
     }
   }
   timer=setTimeout(environment,(wet?340:late?1140:1590)+Math.random()*(wet?960:2700));
 }
 function foot(d,walking,inside,stairs){
   if(inside!==indoor){indoor=inside;mix()}
   const n=Math.floor(d/(stairs?.575:1.18));
   if(enabled&&walking&&prev!==n){
     side*=-1;tap(stairs?192:134,64,.145,.114,.14*side);
     tap(inside?1330:760,190,.195,.13,.122*side,.012,true);
     if(sunIndex===5&&!inside)tap(3080,1080,.24,.117,.18*side,.02,true);
     if(inside)tap(950,350,.19,.058,.18*side,.095,true);
   }
   prev=n;
 }
 function display(){
   key.textContent=enabled?'环境音 · 开':'环境音 · 关';key.setAttribute('aria-pressed',String(enabled));
 }
 function stop(){
   enabled=false;clearTimeout(timer);
   if(ac){master.gain.setTargetAtTime(0,ac.currentTime,.03);ac.suspend().catch(()=>{})}
   display();
 }
 key.onclick=async()=>{
   if(enabled){stop();return}
   try{
     if(!ac){
       ac=new AudioContext();master=ac.createGain();master.gain.value=.56;master.connect(ac.destination);
       noise=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate);
       const data=noise.getChannelData(0);
       for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
       wind=bed(420,.55);canopy=bed(2750,.76);fan=bed(145,3.3);
     }
     enabled=true;await ac.resume();if(!enabled)return;
     master.gain.cancelScheduledValues(ac.currentTime);master.gain.setTargetAtTime(.56,ac.currentTime,.06);
     display();environment();
     const time=window.campusEvening?.current;if(time?.playing&&time.minute<2)bell(0);
   }catch{stop();key.textContent='音频不可用'}
 };
 document.addEventListener('visibilitychange',()=>{
   if(!enabled)return;
   if(document.hidden)ac.suspend();else ac.resume();
 });
 window.addEventListener('pagehide',stop);
 return {stop,mix,foot,courtHit,bell};
})();
