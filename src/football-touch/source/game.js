(()=>{
'use strict';
const $=id=>document.getElementById(id), {PI,min,max,abs,sin,cos,atan2,hypot}=Math;
const F=Football, {clamp,wrap,L,W}=F,names=CampusPlayers.names;
const field=$('field'),popup=$('panel'),not=$('notice');
let view;
try{view=buildField(field)}catch(err){
  $('boot').querySelector('b').textContent='球场加载失败，请用开启 WebGL 的 Chrome 或 Edge 打开。';
  throw err;
}
const {game:g,look,toScreen}=view, keys=new Set();
const players=g.people, b=g.ball, player=g.mainPlayer;
let messageEnd=0,drag=null,stick=null,manual=null,paused=false,sound=true,audio=null;
let cursor=null;
let lastStrike='',strikeUntil=0;
let last=0,acc=0,drawn=false;
const touches={forward:0,right:0};
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z);
function notify(text,seconds=1.4,goal=false){
  not.textContent=text;not.classList.toggle('goal',goal);not.hidden=false;messageEnd=g.time+seconds;
}
function initAudio(){
  if(!sound||!window.AudioContext)return;
  if(!audio)audio=new AudioContext();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
}
function impact(freq,duration,level){
  if(!sound||!audio||audio.state!=='running')return;
  const time=audio.currentTime, gain=audio.createGain(),v=audio.createOscillator();
  v.type='sine';v.frequency.setValueAtTime(freq,time);v.frequency.exponentialRampToValueAtTime(48,time+duration);
  gain.gain.setValueAtTime(level,time);gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
  v.connect(gain);gain.connect(audio.destination);v.start();v.stop(time+duration);
  const n=audio.createBuffer(1,Math.floor(audio.sampleRate*duration),audio.sampleRate),out=n.getChannelData(0);
  for(let i=0;i<out.length;i++)out[i]=(Math.random()-.5)*.38*Math.exp(-10*i/out.length);
  const noise=audio.createBufferSource();noise.buffer=n;noise.connect(gain);noise.start();
}
function anchor(){
  look.first=true;look.focus=false;look.tilt=0;manual=null;
}
g.emit=(event,data)=>{
  if(event==='kick'){
    lastStrike=data.label;strikeUntil=g.time+1.1;
    impact(data.kind==='pass'?195:141,.17,.25);
    manual=null;g.pinned=-1;
  }
  if(event==='goal'){notify('好球！',1.15,true);impact(390,.18,.09)}
  if(event==='post'){notify('中柱',.85);impact(520,.36,.21)}
  if(event==='trap'||event==='bounce'||event==='receive')impact(125,.105,.1);
  if(event==='touch')impact(data==='trap'?86:142,.064,.08);
  if(event==='lost')notify('被抢断了，追近再按空格',1.24);
  if(event==='steal')notify('抢到了！',.94);
  if(event==='miss')notify('扑空了，等球离脚再抢',.95);
  if(event==='block')notify('线路被封堵',.9);
  if(event==='beat')notify('过掉了！',1,true);
  if(event==='whiff')notify('没碰到球，追近再出脚',.96);
  if(event==='far')notify('脚还够不到球',.7);
  if(event==='select'){anchor();notify('换到 '+names[data])}
  if(event==='receive'){look.focus=false;notify(names[data]+' 接球',.85)}
};
function changeAim(){
  manual=null;look.focus=false;
}
function toggleLines(){
  g.lines=!g.lines;$('routes').classList.toggle('on',g.lines);$('routes').setAttribute('aria-pressed',String(g.lines));
  notify(g.lines?'已显示传球和射门线路':'已隐藏线路');
}
const modes={pair:'二打一',duel:'一对一',defend:'练抢断',link:'练传接',solo:'自己带球'};
function resetBall(){
  handsOff();g.start();anchor();cursor=null;not.hidden=true;
}
function handsOff(){
  keys.clear();g.stopCharge();drag=null;stick=null;
  touches.forward=touches.right=0;$('stick').firstElementChild.style.transform='';
  g.releaseSpace({});
}
function toggleCamera(){
  look.high=!look.high;look.tilt=0;look.zoom=1;look.focus=false;
  notify(look.high?'高位视角':'跟随视角',.85);
}
function showModal(title,body){
  handsOff();paused=true;$('panelBody').innerHTML=body;
  popup.querySelector('h2').textContent=title;if(!popup.open)popup.showModal();
}
function closeModal(){if(popup.open)popup.close()}
popup.addEventListener('close',()=>{paused=false;last=performance.now();field.focus({preventScroll:true})});
$('close').onclick=closeModal;
popup.addEventListener('click',e=>{
  if(e.target!==popup)return;
  const r=popup.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal();
});
const button=(action,label,on=false)=>'<button data-do="'+action+'" class="'+(on?'chosen':'')+'">'+label+'</button>';
function help(){
  showModal('先把人晃开，再出脚','<div class="keys">'+
    '<b>WASD / 方向键</b><span>人往哪跑，下一脚往哪带。按 Shift 趟大步，转弯前先松开。</span>'+
    '<b>空格 · 有球</b><span>按住踩停，按 A 或 D 晃肩。换成反方向再松空格，把球拨出去。</span>'+
    '<b>空格 · 防守</b><span>看准球离脚，追到一步内点按。抢空后要等收脚。</span>'+
    '<b>左键 / 右键</b><span>左脚 / 右脚。瞄球门射，瞄队友或空地传，按久力量更大。按住空格可取消出脚。</span>'+
    '<b>X / F</b><span>快捷传给队友 / 朝球门射。按住 A 或 D 加弧线，滚轮调仰角。</span>'+
    '<b>Q E / 拖动中键</b><span>转动视角。V 切高低，L 开关预瞄线。</span>'+
    '<b>R / T / H</b><span>重新摆球 / 跟球看 / 打开或关闭帮助。</span>'+
    '</div><p>青线是传球，黄线是射门。线路按眼下的站位计算，防守人会移动，脚下的球也会滚。</p>'+
    '<div class="row">'+button('practice','换玩法')+button('places','换位置')+button('foot',g.foot==='left'?'当前左脚':'当前右脚')+'</div>'+
    '<div class="row"><button data-do="backCampus">回校园</button></div>');
}
function roster(){
  showModal('操控的同学','<div class="row">'+players.filter(q=>q!==g.red).map(q=>button('who'+q.id,names[q.id],q===player())).join('')+'</div><p>红衣同学负责防守。传到青衣同学脚边后，你会接手控制他。</p>');
}
function places(){
  showModal('换个位置','<div class="split">'+[['south','一中 · 南门前'],['centre','一中 · 中圈'],['north','一中 · 北门前'],['east','树德 · 小球场']].map(([k,v])=>button('spot'+k,v)).join('')+'</div>');
}
function practice(){
  showModal('今天想怎么踢？','<div class="split">'+Object.entries(modes).map(([id,title])=>button('mode'+id,title,id===g.mode)).join('')+button('help','查看操作')+'</div>'+
    '<p>二打一时可以自己过人，也可以传给青衣同学。一对一时没有接应。练抢断由红衣同学带球，你一动他就开始跑。</p>'+
    '<div class="row"><button data-do="backCampus">回校园</button></div>');
}
function setAngle(step){
  g.angle=clamp(g.angle+step,0,48);
  const delta=g.angle-16;
  notify('射门仰角微调 '+(delta>0?'+':'')+delta+'°',.85);
}
function bend(val){g.curve=val;notify(['固定左弧线','弧线随跑动变化','固定右弧线'][val+1],.8)}
$('panelBody').onclick=e=>{
  const op=e.target.closest('button')?.dataset.do;
  if(!op)return;
  if(op==='backCampus')return pitch.quit();
  if(op==='practice')return practice();
  if(op==='places')return places();
  if(op==='help')return help();
  if(op.startsWith('mode')||op.startsWith('spot')){
    if(op.startsWith('mode'))g.setMode(op.slice(4));else g.start(op.slice(4));
    cursor=null;anchor();not.hidden=true;
  }
  if(op.startsWith('who'))g.select(+op.slice(3));
  if(op==='foot'){g.foot=g.foot==='right'?'left':'right';notify(g.foot==='right'?'右脚':'左脚')}
  closeModal();
};
for(const [id,fn] of Object.entries({places,practice,help,roster,view:toggleCamera,routes:toggleLines,fetch:resetBall,find:()=>{look.focus=!look.focus}}))$(id).onclick=fn;
$('sound').onclick=()=>{sound=!sound;$('sound').classList.toggle('mute',!sound);if(sound){initAudio();impact(165,.08,.14)}};
function keyDown(e){
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.code;
  if(paused){if(k==='KeyH')closeModal();return}
  if(k==='Tab'||k.startsWith('Arrow')||k==='Space')e.preventDefault();
  if(e.repeat)return;
  initAudio();keys.add(k);
  if(['KeyX','KeyF'].includes(k)){g.aim=null;cursor=null}
  if(k==='Digit1'||k==='Digit2'){g.foot=k==='Digit1'?'left':'right';notify(k==='Digit1'?'左脚':'右脚',.7)}
  const fn={
    KeyX:()=>g.begin('pass'),KeyF:()=>g.begin('shot'),Space:()=>g.requestSpace(),
    KeyR:resetBall,KeyV:toggleCamera,KeyL:toggleLines,KeyH:help,KeyT:()=>{look.focus=!look.focus},
    KeyI:()=>document.body.classList.toggle('clean'),KeyB:()=>bend(0),KeyC:()=>bend(1),KeyZ:()=>bend(-1),
    Tab:practice,BracketLeft:()=>setAngle(-2),BracketRight:()=>setAngle(2),
    Escape:()=>{g.stopCharge();g.pinned=-1;look.focus=false;document.body.classList.remove('clean')}
  }[k];fn?.();
}
addEventListener('keydown',keyDown);
addEventListener('keyup',e=>{
  keys.delete(e.code);
  if(e.code==='Space')g.releaseSpace(input());
  if(!paused&&!g.charge?.mouse&&['KeyX','KeyF'].includes(e.code))g.release(e.code==='KeyX'?'pass':'shot');
});
addEventListener('blur',handsOff);
document.addEventListener('visibilitychange',()=>{handsOff();last=performance.now()});
for(const kind of ['pass','shot']){
  const el=$(kind);
  el.onpointerdown=e=>{e.preventDefault();initAudio();cursor=null;if(g.aim?.kind!==kind)g.aim=null;el.setPointerCapture(e.pointerId);g.begin(kind)};
  el.onpointerup=e=>{e.preventDefault();g.release(kind)};
  el.onpointercancel=()=>g.stopCharge();
  el.onclick=e=>{if(e.detail===0){g.begin(kind);g.release(kind)}};
}
const ctrl=$('control');
ctrl.onpointerdown=e=>{e.preventDefault();initAudio();ctrl.setPointerCapture(e.pointerId);g.requestSpace()};
ctrl.onpointerup=()=>g.releaseSpace(input());
ctrl.onpointercancel=()=>g.releaseSpace({});
field.oncontextmenu=field.onauxclick=e=>e.preventDefault();
const ray=new THREE.Raycaster(),plane=new THREE.Plane(),pt=new THREE.Vector3();
function aimAt(x,y){
  const m=g.teammate(x,y),goal=g.goalPoint,ground=g.terrain.floor(goal.x,goal.z);
  if(m.on){
    const a=toScreen(m),h=toScreen({...m,y:m.y+1.8});
    if(a.visible&&abs(x-a.x)<max(32,abs(h.y-a.y)*.37)&&y>=h.y-44&&y<=a.y+22)
      return {kind:'pass',mate:true,id:m.id,x:m.x,z:m.z};
  }
  ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},view.camera);
  ray.ray.applyMatrix4(view.world.matrixWorld.clone().invert());
  const norm=new THREE.Vector3(g.attack.x,0,g.attack.z);
  plane.set(norm,-goal.x*norm.x-goal.z*norm.z);
  if(ray.ray.intersectPlane(plane,pt)&&Math.hypot(pt.x-goal.x,pt.z-goal.z)<g.goal.mouth+.65&&pt.y>=ground-.34&&pt.y<ground+g.goal.height+.65){
    return {kind:'shot',x:pt.x,z:pt.z,height:clamp(pt.y-ground,.14,g.goal.height+.6)};
  }
  plane.set(new THREE.Vector3(0,1,0),-player().y);
  if(!ray.ray.intersectPlane(plane,pt))return null;
  const d=distance(pt,b),k=min(1,37/max(.01,d));
  return {kind:'pass',x:b.x+(pt.x-b.x)*k,z:b.z+(pt.z-b.z)*k};
}
function hover(e){
  cursor={x:e.clientX,y:e.clientY};
  g.aim=aimAt(cursor.x,cursor.y);
  if(g.charge?.mouse&&g.aim)g.charge.kind=g.aim.kind;
}
field.onpointerdown=e=>{
  if(drag)return;
  e.preventDefault();field.setPointerCapture(e.pointerId);initAudio();field.focus({preventScroll:true});
  const kicking=e.pointerType==='mouse'&&(e.button===0||e.button===2);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:g.yaw,pitch:look.tilt,kicking};
  if(kicking){
    hover(e);
    if(g.aim&&g.begin(g.aim.kind,e.button===0?'left':'right'))g.charge.mouse=true;
  }else{cursor=null;g.aim=null}
};
field.onpointermove=e=>{
  if(!drag){if(e.pointerType==='mouse'&&!g.charge)hover(e);return}
  if(drag.id!==e.pointerId)return;
  if(drag.kicking){hover(e);return}
  g.yaw=drag.a+(e.clientX-drag.x)*(e.pointerType==='touch'?.007:.004);
  look.tilt=clamp(drag.pitch+(e.clientY-drag.y)*.002,-.13,.3);
};
field.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  if(drag.kicking&&g.charge?.mouse){
    hover(e);if(g.aim)g.release(g.charge.kind);else g.stopCharge();
  }else if(!drag.kicking&&hypot(e.clientX-drag.x,e.clientY-drag.y)<5){
    hover(e);
    if(g.aim)notify(g.aim.kind==='shot'?'已瞄准球门':'已选传球位置',.6);
  }
  drag=null;
};
field.onpointercancel=()=>{if(drag?.kicking)g.stopCharge();drag=null};
field.onpointerleave=e=>{if(e.pointerType==='mouse'&&!drag&&!g.charge){g.aim=null;cursor=null}};
field.onwheel=e=>{e.preventDefault();if(e.shiftKey)look.zoom=clamp(look.zoom+Math.sign(e.deltaY)*.09,.72,1.9);else setAngle(-2*Math.sign(e.deltaY))};
const stickEl=$('stick');
function pushStick(e){
  const r=stickEl.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  const u=max(1,hypot(x,y)/40);
  touches.forward=-y/u/40;touches.right=x/u/40;
  stickEl.firstElementChild.style.transform='translate('+x/u+'px,'+y/u+'px)';
}
stickEl.onpointerdown=e=>{stick=e.pointerId;stickEl.setPointerCapture(stick);pushStick(e)};
stickEl.onpointermove=e=>{if(stick===e.pointerId)pushStick(e)};
stickEl.onpointerup=stickEl.onpointercancel=()=>{stick=null;touches.right=touches.forward=0;stickEl.firstElementChild.style.transform=''};
const map=$('map'),ctx=map.getContext('2d');
function radar(){
  const q=ctx,w=map.width,h=map.height,sc=(w-18)/(2*L);
  q.clearRect(0,0,w,h);q.strokeStyle='#e6fbf584';q.lineWidth=2;
  const circle=(x,y,r,fill)=>{q.beginPath();q.arc(x,y,r,0,2*PI);if(fill){q.fillStyle=fill;q.fill()}else q.stroke()};
  q.save();q.translate(w/2,h/2);q.scale(sc,sc);q.lineWidth=1.8/sc;
  q.fillStyle='#b1fbd510';q.fillRect(-L,-W,2*L,2*W);q.strokeRect(-L,-W,2*L,2*W);
  q.beginPath();q.moveTo(0,-W);q.lineTo(0,W);q.stroke();circle(0,0,8);
  for(const s of [-1,1]){
    q.strokeRect(s*L,-15,-s*13,30);q.strokeRect(s*L,-6.5,-s*5,13);q.strokeRect(s*L,-3.7,s*1.4,7.4);
  }
  const p=player(),small=distance(p,F.other)<53,center=small?F.other:F.main;
  const angle=center.angle,scale=small?1.55:1;
  const off=distance(center,p)>55;
  if(off){q.restore();q.clearRect(0,0,w,h);q.save();q.translate(w/2,h/2);q.scale(sc,sc);circle(0,0,25)}
  function dot(o){
    const x=o.x-(off?p:center).x,z=o.z-(off?p:center).z;
    return [clamp(-(x*sin(angle)+z*cos(angle))*scale,-L,L),clamp((x*cos(angle)-z*sin(angle))*scale,-W,W)];
  }
  for(const o of players)if(o.on&&o!==p)circle(...dot(o),1.7,o===g.red?'#ff6559':'#85f2e6');
  const [x,y]=dot(p),a=g.yaw+angle;
  q.save();q.translate(x,y);q.rotate(a);q.beginPath();q.moveTo(0,0);q.lineTo(10,5.5);q.lineTo(10,-5.5);q.fillStyle='#ffdc6075';q.fill();q.restore();
  circle(x,y,2.15,'#ffda54');circle(...dot(b),1.1,'#fff');q.restore();
}
const labels=Array.from({length:9},(_,i)=>{
  const el=document.createElement(i<7?'button':'div');el.hidden=true;
  el.tabIndex=-1;
  $('tags').appendChild(el);return el;
});
function tag(i,point,cls,text,offset=0){
  const pos=toScreen(point),el=labels[i];
  if(!pos.visible||pos.y<60||pos.x<8||pos.x>innerWidth-8||pos.y>innerHeight-20)return;
  pos.x=clamp(pos.x,52,innerWidth-52);
  el.hidden=false;el.className='tag '+cls;
  if(el.dataset.title!==text){el.innerHTML=text;el.dataset.title=text}
  el.style.transform='translate('+pos.x.toFixed(1)+'px,'+(pos.y-offset).toFixed(1)+'px) translate(-50%,-100%)';
}
function hud(plans){
  const p=player(),near=g.close(),dist=distance(p,b);
  if(g.time>messageEnd)not.hidden=true;
  labels.forEach(el=>el.hidden=true);
  const receiver=plans.pass?.trace.receiver;
  for(const q of players)if(q.on&&q!==p&&distance(p,q)<41){
    if(q===g.red){
      const state=q.poke?'出脚':q.stun>g.time?'收脚中':g.last===q.id?'带球':'防守';
      tag(q.id,{...q,y:q.y+1.88},'rival',state,5);continue;
    }
    const active=q.id===receiver;
    const text=names[q.id]+(active?' <i>'+distance(q,b).toFixed(1)+' m</i>':'');
    tag(q.id,{x:q.x,y:q.y+1.88,z:q.z},active?'pass':'mate',text,7);
  }
  for(const kind of ['shot','pass']){
    const trace=plans[kind]?.trace;
    if(trace?.end==='block'&&!plans.pass?.trace.receiver)tag(7,{...trace.path.at(-1),y:.18},'rival','被挡',6);
  }
  const shot=plans.shot?.trace;
  if(shot){
    const last=shot.path.at(-1);
    if(shot.end==='goal')tag(7,{...last,y:3.07},'shot','射门 <i>'+shot.travel.toFixed(1)+' m</i>',5);
  }
  if(dist>3.5&&!near)tag(8,{x:b.x,y:b.y+.24,z:b.z},'ball','足球 <i>'+dist.toFixed(1)+' m</i>',5);
  $('find').hidden=dist<3.5||!!g.charge;
  if(!$('find').hidden)$('find').querySelector('span').textContent=look.focus?'回到人物  T':'看球  T　'+Math.round(dist)+' m';
  $('player').textContent=names[g.selected];
  const charge=g.charge?.kind;
  for(const kind of ['shot','pass'])$(kind).classList.toggle('pressed',charge===kind);
  const bar=$('power');bar.hidden=!charge;
  if(charge){
    bar.className=charge;
    const a=g.plan(charge,g.strength());
    bar.querySelector('b').textContent=a.label+'　'+(charge==='pass'?'传球':'射门')+' '+a.v.toFixed(1)+' m/s';
    bar.querySelector('i').style.width=(10+90*g.strength())+'%';
  }
  const rival=g.last===g.red.id;
  const take=rival||dist>1.03||g.guarded?.();
  ctrl.classList.toggle('take',take);
  ctrl.querySelector('b').textContent=g.closeControl?'拨球':take?'抢断':'踩停';
  $('hint').textContent=charge?'松开'+(charge==='pass'?'传球':'射门'):g.time<strikeUntil?lastStrike:g.aim?(g.aim.kind==='shot'?'瞄准球门 · 射门':g.aim.mate?'瞄准队友 · 传球':'瞄准空地 · 传球'):'指向球门射，指向空地传';
  $('practice').querySelector('span').textContent=modes[g.mode];
  const tip=$('lesson');
  tip.hidden=!!charge||!not.hidden||document.body.classList.contains('clean')||(!g.closeControl&&g.ready()&&!rival);
  if(!tip.hidden){
    const touch=matchMedia('(pointer:coarse)').matches;
    const label=touch?(rival?'靠近球，点抢断':g.closeControl?'摇杆换方向，再松开拨球':'按住踩停，摇杆晃左，换右前方松开'):g.closeControl?'<b>A / D</b> 晃肩，换方向松开空格拨球':rival?'贴近红衣同学，等球离脚按 <b>空格</b> 抢断':g.red.on?'按住 <b>空格 + A</b> 晃左，换 <b>W + D</b> 松空格从右边过':'<b>WASD</b> 小步带球，<b>Shift</b> 趟远，<b>空格</b> 踩停';
    if(tip.innerHTML!==label)tip.innerHTML=label;
  }
  radar();
}
function input(){
  const key=(a,b)=>Number(keys.has(a)||keys.has(b));
  return {forward:key('KeyW','ArrowUp')-key('KeyS','ArrowDown')+touches.forward,
    right:key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+touches.right,
    run:!!key('ShiftLeft','ShiftRight')||hypot(touches.forward,touches.right)>.96};
}
function tick(){
  const turn=Number(keys.has('KeyE'))-Number(keys.has('KeyQ'));
  if(turn){changeAim();g.yaw+=turn*F.dt*1.62}
  g.step(input());
}
function frame(now){
  const dt=min(.12,max(0,(now-last)/1000));last=now;
  if(!paused&&!document.hidden){
    if(cursor&&drawn&&(!g.charge||g.charge.mouse)){
      g.aim=aimAt(cursor.x,cursor.y);
      if(g.aim&&g.charge?.mouse)g.charge.kind=g.aim.kind;
    }
    acc+=dt;
    while(acc>=F.dt){tick();acc-=F.dt}
    hud(view.render(dt));
    if(!drawn){$('boot').hidden=true;drawn=true}
  }
  requestAnimationFrame(frame);
}
/*NETWORK*/
requestAnimationFrame(frame);
})();
