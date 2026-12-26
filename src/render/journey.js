// 背景为同一场景。楼梯高度、平台转弯和课桌间的通道共用人物导航的模型路径。
const campusTrip=(()=>{
 const v=(x,z,y=3.65)=>new T.Vector3(x,y,z);
 const outdoor=[[237.6,614.33],[249,605.7],[262.4,595.65],[271.27,588.99],[276,585],[281,577],[283,570],[283,561],[286,553],[290,544],[292,535],[292,526],[288,517],[286,508],[281,499],[279,491],[287,484],[299,481],[312,479],[326,477],[337,475],[342,468],[345,457],[348,448],[355,439],[360,429],[367,413],[373,397],[378.45,381.85],[383,360],[386.7,337.3],[387.2,333.3],[390,332.4],[406,330],[412,329],[420.06,318.46]];
 const f=floorLink,ground=window.__play.ground;
 const curve=new T.CatmullRomCurve3(outdoor.map(([x,z])=>v(x,z)));
 curve.arcLengthDivisions=1100;
 const outside=curve.getLength();
 const tail=f.route(...f.exit,9).map(([x,z])=>v(x,z,ground.floor(x,z)+2.78));
 const line=[curve.getPointAt(1),...tail],dist=[0];
 for(let i=1;i<line.length;i++)dist.push(dist[i-1]+line[i].distanceTo(line[i-1]));
 const inside=dist.at(-1),duration=133000,doorTime=105000;
 const mix=T.MathUtils.smoothstep;
 const at=d=>{
   if(d<=0)return curve.getPointAt(Math.max(0,1+d/outside));
   let i=1;while(i<dist.length-1&&dist[i]<d)i++;
   return line[i-1].clone().lerp(line[i],Math.min(1,(d-dist[i-1])/(dist[i]-dist[i-1])));
 };
 const stages=[[0,'老校门'],[161,'校训石'],[425,'操场校道'],[673,'教学楼'],[782,'楼梯口'],[905,'二楼外廊'],[1000,'教室']];
 const last=f.world(-.56,-2.9);
 let anchor;
 let label='',travel=0;
 function seek(t,walking){
   const ms=duration*t,frac=Math.min(1,ms/doorTime);
   const d=ms<doorTime?(frac-1)*outside:inside*Math.min(1,(ms-doorTime)/(duration-doorTime-2200));
   const p=at(d),s=mix(d,-35,1);
   const forward=at(d+10-8.6*s).sub(at(d-.7));
   forward.y=0;forward.normalize();
   const finalDir=v(last[0],last[1],0).sub(v(p.x,p.z,0)).normalize();
   forward.lerp(finalDir,mix(d,inside-3.9,inside)).normalize();
   const a=Math.atan2(-forward.x,-forward.z);
   // Use the path centre for the player, even if the viewer has orbited away.
   anchor=[p.x,p.z,a+Math.PI,t<.26?0:1];
   const climb=mix(d,dist[3]-1,dist[4]+.3)*(1-mix(d,dist[5]-.82,dist[5]+1.3));
   const tilt=-.043-.163*(1-mix(t,0,.086))+.117*s-.33*climb+.058*mix(d,inside-4,inside);
   travel=d+outside;
   const bob=.026*Math.sin(travel*5.7)*(1-mix(t,.97,1));
   const look=4;
   closeViews.journey=[p.y+bob-look*Math.tan(tilt),61+8*s,1.25];
   view={x:p.x+look*forward.x,z:p.z+look*forward.z,a,t:tilt,d:look/(.54*C(tilt)),id:'journey',lens:8};
   label=t>.947?'教室':stages.filter(([k])=>k<=t*1000+.001).at(-1)[1];
   const clock=n=>Math.floor(n/60000)+':'+String(Math.floor(n/1000)%60).padStart(2,'0');
   el('tripClock').textContent=label+'  '+clock(ms)+' / '+clock(duration);
   el('laneTime').setAttribute('aria-valuetext',el('tripClock').textContent);
   for(const b of document.querySelectorAll('[data-stage]'))b.setAttribute('aria-pressed',String(b.dataset.stage===label));
   window.tripFoley?.foot(travel,walking,d>-1,d>dist[3]&&d<dist[5]);
   return p;
 }
 return {seek,duration,stages,get anchor(){return anchor},get label(){return label},get length(){return outside+inside}};
})();
