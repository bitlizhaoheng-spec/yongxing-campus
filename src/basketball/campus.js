;
// The only basketball module that reaches into the campus controller.
function makeCampusBasketball(){
 const physics=makeBasketballPhysics(),roster=groups.flat();
 const game=isCampusRoom?makeNetworkCourt(physics,groups[0],notice):makeCourtGame(physics,roster,notice);
 const ui=makeCourtHud(input);
 const feet=makeCourtFootwork();
 const lowKeys=new Set();
 let charging=null,guide=false,mouse=null,heldHand=0;
 const shotTime=()=>QA?clock:performance.now()/1000;
 const powerNow=()=>charging?clamp((shotTime()-charging.start)/1.5,0,1):0;
 let active=false,defense=false,guard=null,delay=0,view3d=null,drag=null,nextKey=0;
 const arrowKeys=new Set(),arrived=new Set(),savedPos=new Map(),ambient=new Map();
 const pointer3=new T.Vector3(),turn=pi*14/180;
 const mobile=matchMedia('(pointer:coarse),(max-width:760px)');
 const label=p=>p.sport?(p.sport===1?'红蓝':'白衣')+jerseyNos[p.sport-1][p.i]+'号':names[p.i];
 const mine=()=>game.owner===current(),aiming=()=>!!game.aim&&mine();
 function notice(kind,p,q){
   if(kind==='missHand'||kind==='loose'){
     if(p===current())hud.toast(kind==='loose'?'球脱手了，靠近按 F 重新控球':'拍空了，等球弹到手边');
     return;
   }
   if(kind==='pickup'||kind==='catch'||kind==='steal'||kind==='intercept')delay=1.1;
   if(kind!=='shoot')clearAimInput();
   const messages={
     steal:()=>label(p)+' 抢到了球',intercept:()=>label(p)+' 空中断球',
     catch:()=>label(p)+' 接到传球',goal:()=>label(p)+' 投进了！',
     miss:()=>'没进，抢篮板！',out:()=>'球出界了，已放回场内'
   };
   if(messages[kind])hud.toast(messages[kind]());
   if(kind==='goal')window.tripFoley?.courtHit(q.x,q.z,'net');
 }
 function clearAimInput(){drag=charging=null;arrowKeys.clear()}
 function stopHand(){
   if(active&&mine()&&!aiming())game.handle(current(),0,true);
   mouse=null;heldHand=0;
 }
 function pointShot(angle,power,side=0){
   if(!aiming())return;
   yaw=atan2(sin(angle),cos(angle));
   game.adjust(current(),yaw,power,side);
 }
 canvas.addEventListener('contextmenu',e=>{if(active)e.preventDefault()});
 canvas.addEventListener('lostpointercapture',e=>{if(mouse?.id===e.pointerId)stopHand()});
 function arrange(side,lead,origin){
   if(arrived.has(side))return;
   const slots=[[0,0],[1.35,-.8],[-4.9,-4.4],[5.95,-5.25],[-6,1.88],[5.5,2.6],
     [-2.9,-8.55],[2.86,-8.8],[-9.4,-6.6],[9.6,-6.8],[.8,5.4]];
   const lineup=[lead,...groups[side].filter(p=>p!==lead)];
   const {u,v}=game.local(origin);
   const direction=v>0?-1:1;
   for(const [index,p] of lineup.entries()){
     savedPos.set(p,[p.x,p.z,p.h,p.region,p.look]);
     let [du,dv]=slots[index];
     const target=game.world(clamp(u+du*direction,-48,48),clamp(v+dv*direction,-23,23));
     let there=target;
     for(let n=1;n<100;n++){
       if(!Array.from(savedPos.keys()).some(q=>game.distance(there,q)<1.24))break;
       const span=.93*Math.sqrt(n),t=n*2.399963;
       const point={x:target.x+span*cos(t),z:target.z+span*sin(t)};
       if(game.inside(point,49,23.8))there=point;
     }
     const h=index?game.facing(there,origin):direction>0?pi-turn:-turn;
     placePerson(p,there.x,there.z,h,2);p.look=h;
   }
   arrived.add(side);
 }
 function start(){
   if(active||!api.active||area!==2)return;
   feet.reset();
   clearInput();cancelRoute();standDown();if(soccer)stopBall();
   const p=current(),origin=game.world(-33,-13.6);
   if(!view3d)view3d=makeBasketballView(T,scene,game,physics,tone);
   view3d.root.visible=true;
   photo=false;quest.point(null);
   if(isCampusRoom){
     if(!game.start(p)){view3d.root.visible=false;quest.point(goal());return}
   }else arrange(squad,p,origin);
   yaw=p.h;tilt=.225;radius=9.35;
   if(!isCampusRoom)game.start(p);
   active=true;defense=false;guard=null;
   parkDemos();
   el('pupilToast').hidden=true;matchUI();redraw();
 }
 function parkDemos(){
   if(ambient.size)return;
   // Park the two scripted basketball scenes while the live ball is in use.
   const dribbler=window.campusNPC?.root.getObjectByName('篮球 · 课间运球')?.parent;
   const demo=window.campusLife?.root.getObjectByName('放学 · 篮球')?.parent;
   for(const group of [dribbler,demo])if(group){ambient.set(group,group.visible);group.visible=false}
 }
 function restoreDemos(){
   for(const [group,v] of ambient)group.visible=v;
   ambient.clear();
 }
 function stop(){
   if(!active)return;
   feet.reset();
   clearInput();clearAimInput();active=false;guard=null;defense=false;view3d.root.visible=false;
   restoreDemos();
   if(isCampusRoom){
     game.leave();basketballPose(current(),'');
     const p=current();p.speed=p.vy=p.air=0;tilt=.19;radius=8.55;
     quest.point(goal());el('pupilToast').hidden=true;matchUI();return;
   }
   game.reset(game.world(-33,-13.6));
   for(const [p,[x,z,h,region,look]] of savedPos){
     basketballPose(p,'');placePerson(p,x,z,h,region);p.look=look;
   }
   savedPos.clear();arrived.clear();
   el('pupilToast').hidden=true;
   area=2;el('pPlace').value='2';positionTeam();matchUI();
 }
 function available(){ui.mode(area===2&&!soccer&&(!isCampusRoom||roomSession?.online),active)}
 function choose(to,idx){
   if(!groups[to]?.[idx])return;
   const old=current(),next=groups[to][idx];
   if(old===next)return;
   feet.reset();
   game.cancel(old);clearAimInput();
   if(guard)guard.speed=0;guard=null;
   if(!arrived.has(to)){
     const {u,v}=game.local(old);
     arrange(to,next,game.world(u+(u<0?2.1:-2.1),v+1.2));
   }
   old.look=old.h;old.air=old.vy=old.speed=0;
   clearInput();standDown();lastSlot[squad]=selected;
   people=groups[to];squad=to;selected=lastSlot[to]=idx;
   yaw=game.distance(next,game.ball)>1.1?game.facing(next,game.ball):next.h;
   if(next!==game.owner)next.h=yaw;
   else yaw=next.h;
   tilt=.225;radius=9.35;delay=1.2;
   redraw();
 }
 function interceptAction(k,v){
   if(!active)return false;
   if(isCampusRoom){
     if(k==='select'){game.select(v);wake();return true}
     if(k==='area'||k==='exit'){stop();return false}
     if(k==='jump'){setJump();wake();return true}
     if(k==='squad')return true;
   }
   if(k==='select'||k==='squad'){choose(k==='squad'?v:squad,k==='squad'?lastSlot[v]:v);return true}
   if(k==='photo'){input('exit');return true}
   if(['exit','area','enter','soccer'].includes(k)){stop();return k==='soccer'}
   if(k==='shoot'||k==='serve'){input(k==='shoot'?'fire':'find');return true}
   return k==='play';
 }
 function redraw(){
   if(!api.active)return;
   if(active&&isCampusRoom)pose(current());
   else if(active){for(const group of arrived)for(const p of groups[group])pose(p)}
   paint();wake();
 }
 function chase(dt){
   if(!defense)return;
   const me=current(),q=game.owner;
   if(!guard){
     const candidates=people.filter(p=>p!==me&&p!==q);
     guard=candidates.reduce((a,b)=>game.distance(a,me)<game.distance(b,me)?a:b);
   }
   const p=guard;
   delay=Math.max(0,delay-dt);
   if(q===p||!q&&!game.flight||delay>0){p.speed=0;return}
   const b=game.ball,d=game.distance(p,b);
   const step=Math.min(3.6*dt,Math.max(0,d-.93));
   p.h=game.facing(p,b);
   if(step>0){
     let [x,z]=ground.move(p.x,p.z,sin(p.h)*step,cos(p.h)*step);
     if(q&&game.distance({x,z},q)<.89){
       // Approach around the carrier, not through their torso.
       const side=sin(game.facing(p,b)-game.facing(p,q))<0?-1:1;
       const a=game.facing(p,q)+side*1.62;
       [x,z]=ground.move(p.x,p.z,sin(a)*step,cos(a)*step);
     }
     const length=hypot(x-p.x,z-p.z);
     if(game.inside({x,z})&&(!q||game.distance({x,z},q)>.86)){
       p.x=x;p.z=z;p.y=ground.floor(x,z);p.phase+=length*2.4;p.speed=Math.min(1,length/dt/7.35);
     }else p.speed=0;
   }else p.speed=0;
   if(d<1.63&&b.y<p.y+3.4&&game.protectedFor<=0)game.reach(p);
 }
 function step(dt){
   const p=current();
   // Keep the carrier and the defender separated even if both run for the ball.
   for(const i of isCampusRoom?[0]:arrived)for(const q of groups[i]){
     if(p===q||!q.model.root.visible)continue;
     const d=game.distance(p,q);
     if(d>=.96)continue;
     const a=game.facing(q,p);
     [p.x,p.z]=ground.move(p.x,p.z,sin(a)*(.96-d),cos(a)*(.96-d));
     p.y=ground.floor(p.x,p.z);
   }
   if(!game.inside(p,50,31.3)){
     const {u,v}=game.local(p);
     Object.assign(p,game.world(clamp(u,-49.99,49.99),clamp(v,-31.29,31.29)));
     p.y=ground.floor(p.x,p.z);
   }
   if(aiming()&&arrowKeys.size&&clock>=nextKey)adjustKeys(dt*.95);
   if(aiming()&&charging&&game.aim.power!==powerNow())pointShot(yaw,powerNow(),game.aim.side);
   chase(dt);game.tick(dt);
   if(!aiming()&&charging)clearAimInput();
 }
 function input(cmd,value){
   if(cmd==='start'){start();return}
   if(!active)return;
   const p=current(),g=game;
   if(cmd==='exit'){stop();redraw();return}
   if(cmd==='crouch'){
     if(value)lowKeys.add('touch');else lowKeys.delete('touch');
     wake();return;
   }
   if(cmd==='guide')guide=!guide;
   else if(cmd==='handle'){
     if(mine()&&!aiming()&&g.handle(p,value))heldHand=value;
   }else if(cmd==='cancelHand'){
     stopHand();
   }else if(cmd==='bounce'){
     if(mine()&&!aiming()){g.handle(p,value);g.handle(p,0)}
   }else if(cmd==='fire'){
     if(!mine()){
       if(!g.reach(p)&&g.distance(p,g.ball)>2.05)hud.toast('靠近球，再伸手');
     }else if(!aiming()){
       clearAimInput();pointer=null;cancelRoute();
       g.beginAim(p,yaw);
     }
   }else if(cmd==='charge'){
     if(aiming()&&!charging)charging={start:shotTime(),source:value||'pad'};
   }else if(cmd==='release'||cmd==='abort'){
     if(!aiming()||!charging||charging.source!==(value||'pad'))return;
     const power=powerNow();
     charging=null;
     if(cmd==='abort')pointShot(yaw,0);
     else{pointShot(yaw,power,g.aim.side);g.release(p);clearAimInput()}
   }else if(cmd==='alt'){
     if(!g.cancel(p)&&mine()){
       const q=g.receiver(p,guard);
       if(q)g.pass(p,q);else hud.toast('靠近一名接球队员');
     }
     clearAimInput();
   }else if(cmd==='defense'){
     if(isCampusRoom){game.toggle();redraw();return}
     defense=!defense;
     if(guard)guard.speed=0;guard=null;delay=.85;
     hud.toast(defense?'红圈队员会来抢球':'已关闭电脑防守');
   }else if(cmd==='find'){
     if(mine())hud.toast(aiming()?'正在举球':'球在你身边');
     else if(isCampusRoom)g.find();
     else if(g.owner||!g.settled){
       yaw=g.facing(p,g.ball);hud.toast(g.owner?label(g.owner)+' 正在控球，靠近抢球':'球还在动，跑过去接球');
     }else{
       const pt=g.pos(p,.53,0,1.16);g.reset(g.inside(pt)?pt:p);el('pupilToast').hidden=true;
     }
   }
   redraw();
 }
 function adjustKeys(k){
   const down=q=>+arrowKeys.has(q);
   const turn=down('ArrowLeft')+down('KeyQ')-down('ArrowRight')-down('KeyE');
   if(turn)pointShot(yaw+k*turn,powerNow(),-.35*turn);
 }
 function key(e){
   if(!active)return false;
   const k=e.code;
   if(k==='KeyC'||k==='ControlLeft'||k==='ControlRight'){
     e.preventDefault();lowKeys.add(k);wake();return true;
   }
   if(aiming()&&k==='KeyF'){
     e.preventDefault();if(!e.repeat)input('charge','key');return true;
   }
   if(aiming()&&(k==='ArrowLeft'||k==='ArrowRight'||k==='KeyQ'||k==='KeyE')&&!heldKeys.has(k)){
     e.preventDefault();
     if(!e.repeat){arrowKeys.add(k);adjustKeys(.006);nextKey=clock+.15;if(QA)redraw();else wake()}
     return true;
   }
   const cmd=({KeyF:'fire',KeyG:'alt',KeyR:'find',Escape:aiming()?'alt':'exit'})[k];
   if(!cmd)return false;
   e.preventDefault();if(!e.repeat)input(cmd);return true;
 }
 function pointerInput(e){
   if(!active)return false;
   if(!aiming()){
     if(e.type==='pointerdown'&&mine()&&e.pointerType==='mouse'&&(e.button===0||e.button===2))
       mouse={id:e.pointerId,buttons:0};
     if(mouse&&mouse.id===e.pointerId){
       if(e.type==='pointercancel')stopHand();
       else{
         // A second mouse button changes the bitmask on pointermove, without
         // another pointerdown. The most recently pressed button takes over.
         const buttons=e.buttons&3;
         if(buttons!==mouse.buttons){
           const down=buttons&~mouse.buttons;
           mouse.buttons=buttons;
           if(!buttons)mouse=null;
           input('handle',!buttons?0:(down||buttons)===2?1:-1);
         }
       }
     }
     return false;
   }
   if(e.type==='pointerdown'&&!drag){
     canvas.setPointerCapture(e.pointerId);
     drag={id:e.pointerId,x:e.clientX,yaw};
   }else if(e.pointerId===drag?.id){
     if(e.type==='pointermove'){
       const delta=e.clientX-drag.x;
       pointShot(drag.yaw-delta*(mobile.matches?.004:.0026),powerNow(),clamp(delta/180,-1,1));
       if(QA)redraw();else wake();
     }else drag=null;
   }
   return true;
 }
 function marker(p){
   if(mine())return null;
   const b=game.ball,d=game.distance(p,b),owner=game.owner;
   if(!owner&&game.flight&&b.y>p.y+2.8)return null;
   pointer3.set(b.x,owner?owner.y+3.54-.66*(owner.basketLow||0):b.y+.57,b.z).project(gc);
   const angle=game.facing(p,b)-yaw,behind=cos(angle)<0&&d>4;
   const on=!behind&&Math.abs(pointer3.x)<.89&&pointer3.z<1;
   if(isCampusRoom&&owner&&on&&Math.abs(pointer3.y)<.94)return null;
   return {left:on?clamp(50+50*pointer3.x,13,87):sin(angle)<0?87:13,
     top:on?clamp(50-50*pointer3.y,25,73):46,
     symbol:on?'▼':sin(angle)<0?'▶':'◀',
     label:(owner?label(owner):'篮球')+(d>2?' · '+Math.round(d/1.75)+' 米':'')};
 }
 function draw(){
   available();
   if(!active){
     if(isCampusRoom&&game.count&&game.inside(current(),92,75)){
       if(!view3d)view3d=makeBasketballView(T,scene,game,physics,tone);
       parkDemos();view3d.root.visible=true;view3d.draw(null,null,null,clock);
     }else if(view3d?.root.visible){view3d.root.visible=false;restoreDemos()}
     return;
   }
   const g=game,p=current(),data=g.statsFor(p),aim=aiming()?g.aim:null;
   const recipient=mine()&&!aim?g.receiver(p,guard):null;
   const sight=aim&&physics.sight(g.ball,aim.heading);
   const ideal=sight&&sight.alignment>.92&&sight.ideal<=1?sight.ideal:null;
   const good=!!charging&&ideal!==null&&Math.abs(aim.power-ideal)<=sight.window;
   if(!mine()||aim){mouse=null;heldHand=0}
   const side=heldHand||g.bounce?.hand;
   const hand=side===-1?'left':side===1?'right':'';
   const reticle={x:50,y:40};
   if(aim){
     const d=ideal===null?10:sight.d;
     pointer3.set(g.ball.x+sin(aim.heading)*d,physics.hoops[0].y,g.ball.z+cos(aim.heading)*d).project(gc);
     reticle.x=clamp(50+50*pointer3.x,4,96);reticle.y=clamp(50-50*pointer3.y,9,86);
   }
   const h=aim?.hoop||g.nearest(p),court=['西场','中场','东场'][h.court]+(h.end<0?' · 北篮':' · 南篮');
   let title='',tip='',fire='',alt='';
   if(aim){
     title=charging?(good?'力度合适':'蓄力中'):'举球';
     tip=charging?(ideal===null?'自由投篮，松开出手':good?'瞄准后松开出手':'到绿色区间时松开出手'):
       mobile.matches?'左右拖动瞄准，按住蓄力，松开投篮':'拖动或 ← → 瞄准 · 按住 F 蓄力，松开投篮';
     fire=charging?'松开出手':'按住蓄力';alt='收球';
   }else if(mine()){
     title=hand?(hand==='left'?'左手运球':'右手运球'):'控球';
     tip=mobile.matches?'按住连续运球 · 轻点拍一次':'左键左手 · 右键右手 · 按住连续运球';
     fire='举球';alt=recipient?'传给'+label(recipient):'';
   }else if(g.owner){
     title=label(g.owner)+' 控球';
     tip=g.canTouch(p)?'现在可以伸手抢断':g.protectedFor?'刚换球权，稍等一下':'靠近运球一侧，伸手抢断';fire='抢球';
   }else if(g.flight&&!g.flight.bounced&&!g.ball.scored){
     title=g.flight.type==='pass'?'传球中':'投篮中';tip='预判落点，跳起拦球';fire='拦截';
   }else{
     title=g.canTouch(p)?'可以拿球':'场上自由球';
     tip=mobile.matches?'靠近篮球，点拿球':'靠近按 F 拿球 · 点下方号码换人';fire='拿球';
     if(isCampusRoom)tip=mobile.matches?'靠近篮球，点拿球':'靠近按 F 拿球 · WASD 移动';
   }
   if(mine()&&!charging){
     if(feet.status==='air')tip='带速起跳会偏，落地急停后再跳投';
     else if(feet.status==='moving'&&aim)tip=mobile.matches?'松开摇杆或轻推反向急停':'松键或轻点反方向急停';
     else if(feet.status==='braking')tip='减速中，停稳后更准';
     else if(feet.status==='stopped')tip=aim?'已停稳，对准篮筐后蓄力':(mobile.matches?'急停到位，点举球':'急停到位，按 F 举球');
   }
   view3d.draw(p,guard,recipient,clock,guide);
   ui.balance(mine(),feet.status,p.speed,lowKeys.size>0);
   ui.update({court,name:label(p),stats:data,aim,good,defense,title,tip,fire,alt,marker:marker(p),
     own:mine(),charging:!!charging,power:aim?.power,ideal,window:sight?.window,
     spread:(p.speed-.08)/.92,guide,reticle,hand,
     count:game.count,scores:game.report?game.scoreboard():null});
 }
 function sync(frame){
   if(game.update(frame)==='removed')stop();
   if(!aiming())clearAimInput();
   if(api.active&&!raf&&(active||game.count))wake();
 }
 function disconnect(){
   game.disconnect();stop();restoreDemos();
   if(view3d)view3d.root.visible=false;
   available();
 }
 return {feet,get active(){return active},get aiming(){return aiming()},available,interceptAction,step,input,key,
   sync,disconnect,
   get crouched(){return lowKeys.size>0},
   keyup:k=>{arrowKeys.delete(k);lowKeys.delete(k);if(k==='KeyF'&&charging?.source==='key')input('release','key')},
   clear:()=>{if(charging)pointShot(yaw,0);stopHand();clearAimInput();lowKeys.clear();ui.clearLow()},pointerInput,draw,
   pose:p=>{if(p.basketLow)basketballCrouch(p,p.basketLow);game.arm(p,basketballPose)},
   camera:()=>view3d.camera(gc,current(),yaw,tilt,radius,clock),
   extraPoses:()=>{for(const i of arrived)if(i!==squad)for(const p of groups[i])pose(p)},
   get guard(){return QA?guard:null},...(QA?{game,physics}:{})};
}
const basketball=makeCampusBasketball();
;
