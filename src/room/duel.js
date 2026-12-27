// Room-only controls. The server times interactions, the owner's terrain map
// resolves every step (including grip forces and knockback) before publication.
function makeDuelController(host,roster,send,publish,online){
 const traits=[[62,1,1],[72,.94,.94],[54,1.08,1.09],[67,.98,1.02],[58,1.05,1.06],[76,.91,.90],[60,1.03,1.04]];
 const panel=document.createElement('div'),pad=document.createElement('div');
 panel.id='duelPanel';pad.id='duelPad';host.append(panel,pad);
 panel.innerHTML='<div><strong id="duelState">准备中</strong><span id="duelMass"></span></div>'+
  '<div>体力<i><b id="duelEnergy"></b></i><span id="duelS">100</span></div>'+
  '<div>平衡<i><b id="duelBalance"></b></i><span id="duelB">100</span></div>';
 const holds={c:new Set(),g:new Set(),e:new Set()},buttons={};
 const keymap={ControlLeft:'c',ControlRight:'c',KeyC:'c',KeyF:'g',KeyE:'e',KeyQ:'push'};
 const canPlay=()=>online()&&!campusMatch.game&&!basketball.active&&api.active&&!document.hidden&&el('pupilEditShade').hidden&&!el('radioPanel')?.open;
 let vx=0,vz=0,running=false,exhausted=false,lastSent=0,lastMsg='',lastAction=-1e4,bar='';
 function transmit(act='',force=false){
  if(!online())return;
  const packet={t:'duel',c:!!holds.c.size,g:!!holds.g.size,e:!!holds.e.size,run:running,act};
  const msg=JSON.stringify(packet);
  if(!force&&!act&&msg===lastMsg)return;
  if(send(packet)){
   lastMsg=act?'':msg;lastSent=performance.now()
  }
 }
 function heartbeat(){
  if(!online()||performance.now()-lastSent<980)return;
  if(!canPlay()&&(holds.c.size||holds.g.size||holds.e.size||running))reset();
  else transmit('',true)
 }
 function reset(){
  vx=vz=0;running=false;
  for(const [k,set] of Object.entries(holds)){set.clear();buttons[k].setAttribute('aria-pressed','false')}
  transmit()
 }
 function welcome(){
  current().duel=null;current().duelPose=null;lastAction=-1e4;
  exhausted=false;lastMsg='';bar='';reset()
 }
 function hold(k,source,on){
  const set=holds[k];
  if(on){set.add(source);cancelRoute()}else set.delete(source);
  buttons[k].setAttribute('aria-pressed',String(!!set.size));
  if(on&&k==='e')publish();
  transmit();wake()
 }
 function doAct(act){
  const now=performance.now();
  if(now-lastAction<110)return false;
  lastAction=now;cancelRoute();publish();transmit(act);wake();return true
 }
 function strike(act){
  if(!canPlay())return;
  const d=current().duel;
  if(!d||d.act||d.fall||d.grab>=0||d.held>=0||!d.b)return;
  if(d.s<({kick:20,push:14,punch:10})[act]){hud.toast('体力不足，停一下再试');return}
  doAct(act)
 }
 function jump(){
  if(!canPlay())return;
  const p=current(),d=p.duel;
  if(!d)return;
  if(d.held>=0){doAct('break');return}
  if(d.grab>=0||d.act||d.fall||!d.b||p.air||p.vy||window.onSchoolLevel?.(p.x,p.z))return;
  if(d.s<14){hud.toast('体力不足，停一下再试');return}
  if(doAct('jump')){setJump();p.vy*=Math.sqrt(traits[p.i][2])}
 }
 for(const [id,label,k] of [['Crouch','蹲','c'],['Guard','防','g'],['Grab','抓','e'],['Push','推','push'],['Punch','拳','punch'],['Kick','踢','kick']]){
  const b=buttons[k]=document.createElement('button');b.id='duel'+id;b.textContent=label;
  b.type='button';pad.appendChild(b);
  if(holds[k]){b.setAttribute('aria-pressed','false');b.title='按住'+label}
  b.oncontextmenu=e=>e.preventDefault();
  b.onpointerdown=e=>{
   if(!canPlay())return;
   e.preventDefault();b.setPointerCapture(e.pointerId);
   if(holds[k])hold(k,e.pointerId,true);else strike(k)
  };
  const release=e=>{if(holds[k]?.has(e.pointerId))hold(k,e.pointerId,false)};
  b.onpointerup=b.onlostpointercapture=b.onpointercancel=release
 }
 canvas.addEventListener('contextmenu',e=>{if(api.active)e.preventDefault()});
 window.addEventListener('keydown',e=>{
  const k=keymap[e.code];
  if(!k||!canPlay()||e.altKey||e.metaKey||e.isComposing||e.target?.matches?.('input,textarea,[contenteditable=true]'))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat)return;
  if(holds[k])hold(k,e.code,true);else strike(k)
 },true);
 window.addEventListener('keyup',e=>{
  const k=keymap[e.code];
  if(holds[k]?.has(e.code))hold(k,e.code,false)
 },true);
 function interrupted(p){
  const d=p.duel;
  return !!(d&&(d.held>=0||d.grab>=0||d.c||d.g||d.act||d.hit||d.fall||!d.b||Math.abs(d.vx)+Math.abs(d.vz)>.05))
 }
 function setRun(v){
  if(running!==v){running=v;transmit()}
 }
 function walkSpeed(p){
  vx=vz=0;setRun(false);
  return (window.onSchoolLevel?.(p.x,p.z)?2.8:3.8)*traits[p.i][1]
 }
 function step(p,dt,f,r,L,wantRun){
  const d=p.duel;
  if(!online()||!d||dt<=0)return 0;
  const [mass,speed]=traits[p.i],indoors=window.onSchoolLevel?.(p.x,p.z);
  const down=d.fall>0||d.b===0,held=d.held>=0,grab=d.grab>=0;
  if(d.s<3)exhausted=true;else if(d.s>=23)exhausted=false;
  setRun(!!(wantRun&&L>.001&&!exhausted&&!down&&!held&&!grab&&!d.c&&!d.g&&!d.act));
  const base=indoors?(running?3.24:1.97):running?7.35:2.95;
  const factor=down?0:held?.14:grab?.62:d.c?.43:d.g?.56:d.act?.52:1;
  const speedCap=base*speed*factor*(1-.58*d.hit)*(d.s<12?.81:1);
  const dx=(f*sin(yaw)-r*cos(yaw))/Math.max(1,L),dz=(f*cos(yaw)+r*sin(yaw))/Math.max(1,L);
  const ax=dx*speedCap-vx,az=dz*speedCap-vz;
  const accel=(down?55:p.air>.05?4.6:!L?24:running?16.8:20.4)*62/mass;
  const change=Math.min(1,dt*accel/Math.max(1e-6,hypot(ax,az)));
  vx+=ax*change;vz+=az*change;
  if(down||held){vx*=Math.exp(-dt*14);vz*=Math.exp(-dt*14)}
  let face=L>.001?atan2(dx,dz):p.h;
  if(grab){
   const target=roster[d.grab];
   if(target)face=atan2(target.x-p.x,target.z-p.z)
  }
  if(!down&&!held)p.h+=atan2(sin(face-p.h),cos(face-p.h))*(1-Math.exp(-(d.act?3:running?8:14)*dt));
  let mx=dt*(vx+d.vx),mz=dt*(vz+d.vz);
  // A short soft contact keeps nearby players separate while leaving room
  // for a tackle. Resolve against the already interpolated remote bodies.
  for(const q of roster){
   if(q===p||!q.duel||!q.model.root.visible||q.duel.fall>.55||down||
      Math.abs(q.y+q.air-p.y-p.air)>1.15)continue;
   const x=p.x-q.x,z=p.z-q.z,gap=hypot(x,z);
   if(gap>1.25)continue;
   const nx=gap>.001?x/gap:p.i>q.i?1:-1,nz=gap>.001?z/gap:0;
   const correction=Math.min(dt*3,Math.max(0,.89-gap)*dt*8)+Math.max(0,-mx*nx-mz*nz-Math.max(0,gap-.89));
   mx+=nx*correction;mz+=nz*correction
  }
  if(!mx&&!mz)return 0;
  const [x,z]=ground.move(p.x,p.z,mx,mz);
  const moved=hypot(x-p.x,z-p.z);
  if(Math.abs(x-p.x)<1e-6&&Math.abs(mx)>.001)vx=0;
  if(Math.abs(z-p.z)<1e-6&&Math.abs(mz)>.001)vz=0;
  p.x=clamp(x,44,872);p.z=clamp(z,85,865);p.y=ground.floor(p.x,p.z);
  const pace=down?0:clamp(moved/dt/7.35,0,1);
  const u=clamp((pace-.32)/.68,0,1);
  if(!down)p.phase+=moved*2*pi/(2.06+1.32*u*u*(3-2*u));
  return pace
 }
 function tick(dt){
  const w=1-Math.exp(-dt*18);
  for(const p of roster){
   const d=p.duel;if(!d)continue;
   const a=p.duelPose??={crouch:0,guard:0,grab:0,held:0,hit:0};
   a.crouch+=((p.air>.05?0:d.c)-a.crouch)*w;
   a.guard+=(d.g-a.guard)*w;
   a.grab+=(+(d.grab>=0)-a.grab)*w;
   a.held+=(+(d.held>=0)-a.held)*w;
   a.hit=Math.max(d.hit,a.hit*(1-w));
   a.fall=d.fall;a.action=d.act==='miss'?'kick':d.act;a.phase=d.phase;a.side=d.side;
   a.drop=.52*a.crouch*(1-a.fall)+.9*a.fall
  }
  const p=current(),d=p.duel;if(!d)return;
  const state=!d.b||d.fall?'失衡 · 起身中':d.held>=0?'被抓 · 跳跃挣脱':d.grab>=0?'抓住 · 松手放开':
   d.act==='miss'?'踢空':d.hit>.26?'受冲击':d.act?({kick:'踢腿',push:'推开',punch:'出拳'})[d.act]:
   d.g?(d.c?'蹲防':'防守'):d.c?'蹲下':holds.e.size?'靠近抓取':exhausted?'恢复体力':running?'冲刺':'自由活动';
  const next=[state,p.i,d.s,d.b].join('/');
  if(bar===next)return;bar=next;
  el('duelMass').textContent=traits[p.i][0]+' kg';
  el('duelState').textContent=state;
  el('duelS').textContent=d.s;el('duelB').textContent=d.b;
  el('duelEnergy').style.width=d.s+'%';el('duelBalance').style.width=d.b+'%';
  panel.dataset.stun=d.held>=0||!d.b||d.hit>.25?'yes':'no'
 }
 return {welcome,heartbeat,reset,step,walkSpeed,tick,strike,jump,interrupted}
}
;
