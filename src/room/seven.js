
// Local/offline pages keep their original controllers. Only a private room URL joins.
if(isCampusRoom)window.addEventListener('load',()=>{
 if(!api.active)window.campusEvening.open(true);
 if(api.active)roomSession=makeCampusSession();
},{once:true});

function makeCampusSession(){
 const roster=groups[0], home=[current().x,current().z,yaw], defaults=[false,true,false,true,false,false,true];
 const host=el('pupilHud'), top=el('pupilTop'), title=el('pupilTitle');
 document.body.classList.add('roomPlay');
 document.title='永兴一中 · 七人互动';
 function mount(parent,tag,id,text){
  const item=document.createElement(tag);item.id=id;item.textContent=text;parent.appendChild(item);return item
 }
 title.replaceChildren();
 mount(title,'b','roomLamp','');
 const badge=mount(title,'span','roomStatus','正在连接');
 badge.setAttribute('role','status');
 const tools=mount(top,'div','roomButtons','');tools.className='paper line';
 const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
 const invite=mount(tools,'button','roomInvite',local?'邀请说明':'邀请同学');
 const quit=mount(tools,'button','roomQuit','离开');
 const shade=mount(host,'div','roomCover','');
 const sheet=mount(shade,'section','roomCard','');
 mount(sheet,'small','roomIntro','永兴一中　/　2018');
 const headline=mount(sheet,'strong','roomHeading','正在进入校园');
 const sub=mount(sheet,'p','roomText','正在为你安排同学编号…');
 const retry=mount(sheet,'button','roomRetry','重新加入');retry.hidden=true;
 const labels=roster.map((p,i)=>{const tag=mount(host,'div','roomTag'+i,'');tag.className='roomTag';tag.hidden=true;return tag});
 const anchor=new T.Vector3();
 let ws=null,active=false,closed=false,owner=null,latest=new Map(),retries=0,again=0,first=true;
 let nick='',style=null,lastSent='',lastUpdate=0,received=performance.now(),joinTimeout;
 // Normal tabs always get distinct identities. Only a reload of an enrolled
 // tab may resume its hide-and-seek seat and the original walk camera.
 const resumeKey='yx-hide-resume:'+location.pathname;
 let resume=null;
 try{
  if(performance.getEntriesByType('navigation')[0]?.type==='reload'){
   const s=JSON.parse(sessionStorage.getItem(resumeKey)||'null');
   if(s&&/^[0-9a-f]{32}$/.test(s.token)&&Number.isInteger(s.area)&&areas[s.area]&&
      [s.x,s.z,s.h,s.yaw,s.tilt,s.radius].every(Number.isFinite))resume=s;
  }
  sessionStorage.removeItem(resumeKey);
 }catch{}
 const token=resume?.token||Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
 function saveReturn(inMatch){
  try{
   if(!inMatch){sessionStorage.removeItem(resumeKey);return}
   const {x,z,h}=current();
   sessionStorage.setItem(resumeKey,JSON.stringify({x,z,h,area,yaw,tilt,radius,token}));
  }catch{}
 }
 const key='yx-room-profile';
 try{
  const pref=JSON.parse(sessionStorage.getItem(key)||'{}');
  if(typeof pref.name==='string')nick=pref.name.slice(0,10);
  if(typeof pref.hair==='boolean')style=pref.hair;
 }catch{}
 function showPlayer(p,shown){
  p.model.root.visible=p.shade.visible=p.contact.visible=shown;
 }
 function haircut(i,value){
  if(hair[i]===value)return;
  const p=roster[i],old=p.model.root;
  if(!p.roomLooks)p.roomLooks=new Map([[hair[i],p.model]]);
  hair[i]=value;
  if(!p.roomLooks.has(value)){actor(p);p.roomLooks.set(value,p.model)}
  else{team.remove(old);p.model=p.roomLooks.get(value);team.add(p.model.root)}
  pose(p);
 }
 function showMessage(text,description,button=''){
  clearInput();headline.textContent=text;sub.textContent=description;retry.hidden=!button;
  retry.textContent=button;shade.hidden=false;
 }
 function send(data){
  if(ws?.readyState===WebSocket.OPEN&&ws.bufferedAmount<32768){ws.send(JSON.stringify(data));return true}
  return false;
 }
 function publish(force=false){
  if(!active||campusHide.open||campusPitch.open||campusMatch.game)return;
  const p=current(),now=performance.now();
  const state=[p.x,p.y,p.z,p.h%(2*pi),p.speed,p.phase%(2*pi),p.air].map(v=>Math.round(v*1000)/1000);
  if(!state.every(Number.isFinite))return;
  const low=basketball.active?Math.round((p.basketLow||0)*1000)/1000:0;
  const packed=state.join(',')+','+low;
  if(!force&&packed===lastSent&&now-lastUpdate<1800)return;
  if(send({t:'move',state,...(basketball.active?{low}:{})})){lastSent=packed;lastUpdate=now}
 }
 // Spawn in staggered pairs along the walkway. Test each step against the same
 // ground used by player movement so a slot never pushes through a wall.
 function arrive(start,id,region){
  let [x,z,h]=start;
  const dx=id===0?0:(id%2===1?1:-1)*1.04;
  const dz=Math.ceil(id/2)*1.93,steps=Math.ceil(hypot(dx,dz)/.24);
  for(let j=0;j<steps;j++){
   [x,z]=ground.move(x,z,(sin(h)*dz-cos(h)*dx)/steps,(cos(h)*dz+sin(h)*dx)/steps)
  }
  area=region;yaw=h;photo=false;tilt=.19;radius=8.55;
  placePerson(current(),x,z,h,area);
  el('pPlace').value=String(area);
  quest.point(goal());matchUI();
 }
 function adopt(id){
  const p=current(),from=[p.x,p.z,p.h];
  const old=owner;owner=id;
  if(selected!==id){
   showPlayer(p,false);clearInput();cancelRoute();selected=lastSlot[0]=id;
   placePerson(current(),...from,area);
  }
  if(first){
   arrive(home,id,1);first=false;
   if(resume){
    ({area,yaw,tilt,radius}=resume);
    placePerson(current(),resume.x,resume.z,resume.h,area);
    el('pPlace').value=String(area);quest.point(goal());matchUI();resume=null;
   }
  }
  haircut(id,style??defaults[id]);showPlayer(current(),true);
  active=true;retries=0;shade.hidden=true;title.dataset.live='yes';
  if(old!==null&&old!==id)hud.toast('已换到 '+(id+1)+' 号');
  else hud.toast('你是 '+(id+1)+' 号 · 点改造型设置昵称');
  publish(true);duel.welcome();wake()
 }
 function snapshot(data,court){
  if(!active)return;
  const prev=latest;
  latest=new Map(data.map(row=>[row.id,row]));
  badge.textContent='在线 '+data.length+'/7';
  for(const p of roster){
   const i=p.i,slot=latest.get(i),prior=prev.get(i),mine=i===owner;
   const button=el('pupilSelect'+i);
   const name=slot?.name||'空位';
   names[i]=name;
   button.dataset.present=mine?'self':slot?'friend':'empty';
   button.dataset.hiding=slot?.hiding?'yes':'no';
   button.dataset.football=slot?.football||'';
   p.duel=court?.members.includes(i)?null:slot?.d||null;
   if(!p.duel)p.duelPose=null;
   if(!mine){
    if(slot)haircut(i,slot.hair??defaults[i]);
    showPlayer(p,!!slot?.state);
    if(!slot?.state){labels[i].hidden=true;continue}
    labels[i].textContent=(i+1)+'  '+name;
    const [x,y,z,h,speed,phase,air]=slot.state;
    if(!prior?.state||hypot(x-p.x,z-p.z)>6){
     Object.assign(p,{x,y,z,h,speed,phase,air});pose(p)
    }
   }
  }
  basketball.sync(court);
  if(prev.size!==latest.size&&prev.size){
   const added=data.find(r=>!prev.has(r.id)&&r.id!==owner);
   const left=[...prev.values()].find(r=>!latest.has(r.id)&&r.id!==owner);
   if(added)hud.toast(added.name+' 来了');
   else if(left)hud.toast(left.name+' 离开了')
  }
  if(!raf&&api.active&&(data.length>1||prev.size!==data.length||prev.get(owner)?.name!==latest.get(owner)?.name||
     JSON.stringify(prev.get(owner)?.d)!==JSON.stringify(latest.get(owner)?.d)))wake()
 }
 function tick(dt){
  if(!active)return;
  const blend=1-Math.exp(-dt*19);
  for(const [i,slot] of latest){
   if(i===owner||!slot.state)continue;
   const p=roster[i],[x,y,z,h,speed,phase,air]=slot.state;
   p.x+=(x-p.x)*blend;p.y+=(y-p.y)*blend;p.z+=(z-p.z)*blend;
   const angle=(to,from)=>atan2(sin(to-from),cos(to-from));
   p.h+=angle(h,p.h)*blend;p.speed+=(speed-p.speed)*blend;
   p.phase+=angle(phase,p.phase)*blend;p.air+=(air-p.air)*blend;
  }
  duel.tick(dt)
 }
 function drawLabels(camera){
  if(!active)return;
  const here=current(),room=window.onSchoolLevel?.(here.x,here.z);
  for(const p of roster){
   const tag=labels[p.i];
   if(p.i===owner||!latest.get(p.i)?.state||!p.model.root.visible||
      hypot(p.x-here.x,p.z-here.z)>54||room!==window.onSchoolLevel?.(p.x,p.z)){
    tag.hidden=true;continue
   }
   const fall=p.duelPose?.fall||0,low=p.duelPose?.crouch||0;
   anchor.set(p.x,p.y+p.air+(3.2-.74*low*(1-fall)-1.92*fall-.66*(p.basketLow||0))*p.model.root.scale.y,p.z).project(camera);
   tag.dataset.hit=p.duel?.hit>.3?'yes':'no';
   tag.hidden=anchor.z>1||anchor.z< -1||Math.abs(anchor.x)>.98||Math.abs(anchor.y)>.97;
   if(!tag.hidden){
    tag.style.left=(50+50*anchor.x)+'%';tag.style.top=(50-50*anchor.y)+'%';
   }
  }
 }
 function hangup(titleText,desc,button){
  active=false;closed=true;clearTimeout(again);clearTimeout(joinTimeout);
  campusHide.close();
  campusPitch.close();
  basketball.disconnect();
  const old=ws;ws=null;if(old)old.close();
  badge.textContent='已离线';title.dataset.live='no';
  showMessage(titleText,desc,button)
 }
 function connect(){
  clearTimeout(again);closed=false;
  const url=new URL('socket',location.href);url.protocol=location.protocol==='https:'?'wss:':'ws:';
  const peer=ws=new WebSocket(url);
  joinTimeout=setTimeout(()=>{if(peer===ws&&!active)peer.close()},10000);
  peer.onopen=()=>{if(peer===ws)send({t:'join',name:nick,token,basket:true,...(style===null?{}:{hair:style}),...(owner===null?{}:{slot:owner})})};
  peer.onmessage=e=>{
   if(ws!==peer)return;
   const m=JSON.parse(e.data);received=performance.now();
   if(m.t==='welcome'){clearTimeout(joinTimeout);adopt(m.id)}
   else if(m.t==='players'){
    // Do not apply campus positions or basketball gestures to the 22 local players.
    if(!campusMatch.game)snapshot(m.players,m.basket);
    if(!!m.hide!==campusHide.open)saveReturn(!!m.hide);
    campusHide.snapshot(m.hide);
    campusPitch.snapshot(m.football,m.players);
   }
   else if(m.t==='footballError')campusPitch.error(m.error);
   else if(m.t==='hideError')campusHide.error(m.error);
   else if(m.t==='taken')hud.toast('这个编号刚被选走，换一个试试');
   else if(m.t==='full')hangup('同学到齐了','七个位置都有人，等有空位再试。','再试一次')
  };
  peer.onclose=e=>{
   if(ws!==peer||closed)return;
   clearTimeout(joinTimeout);
   active=false;title.dataset.live='no';badge.textContent='重连中';
   campusHide.close();
   campusPitch.close();
   basketball.disconnect();
   if(e.code===4001)return hangup('已在其他页面登录','本页已退出。','重新加入');
   if(++retries>6||e.code===1008)return hangup('暂时连不上','请确认房主仍在开服，重启后需用新邀请链接。','重新连接');
   showMessage('正在重连','网络连接中断，正在尝试回到原来的位置。');
   again=setTimeout(connect,Math.min(6000,650*2**(retries-1)))
  };
 }
 function handle(k,v){
  if(!active)return true;
  if(k==='jump'){duel.jump();return true}
  if(k==='area'){
   clearInput();cancelRoute();arrive(v===1?home:areas[v].start,owner,v);publish(true);wake();return true
  }
  if(k==='profile'){
   nick=v.name.slice(0,10);style=!!v.female;
   try{sessionStorage.setItem(key,JSON.stringify({name:nick,hair:style}))}catch{}
   send({t:'name',name:nick,hair:style});haircut(owner,style);wake();return true
  }
  if(k==='select'){
   if(v<0||v>6||v===owner)return true;
   const player=latest.get(v);
   if(player?.football){hud.toast(player.name+(player.football==='solo'?' 正在玩单机足球':' 正在踢足球'));return true}
   if(player?.hiding){hud.toast(player.name+' 正在玩捉迷藏');return true}
   if(!player)send({t:'pick',slot:v});
   else if(player.state){
    const dx=player.state[0]-current().x,dz=player.state[2]-current().z;
    if(hypot(dx,dz)>.3){
     yaw=atan2(dx,dz);tilt=.17;
     const p=current();
     if(!route.length&&p.speed<.05&&!duel.interrupted(p)){p.h=yaw;publish()}
    }
    hud.toast(player.name+' · 距你约 '+Math.round(hypot(dx,dz)/1.75)+' 米');wake()
   }
   return true
  }
  if(['exit','squad','soccer','photo','enter','play'].includes(k))return true;
  return false;
 }
 retry.onclick=()=>{retries=0;showMessage('正在进入校园','正在重新分配座位…');connect()};
 quit.onclick=()=>hangup('已离开房间','位置已留给其他同学。房主请在开服窗口结束服务。','再进去');
 invite.onclick=async()=>{
  if(local)return hud.toast('请回开服面板，开启外网后复制邀请链接');
  try{await navigator.clipboard.writeText(location.origin+location.pathname+'#freewalk');hud.toast('邀请链接已复制 · 仅发给受邀同学')}
  catch{hud.toast('请复制浏览器地址栏里的完整链接')}
 };
 for(const p of roster)showPlayer(p,false);
 const duel=makeDuelController(host,roster,send,publish,()=>active);
 // Avoid keeping movement keys pressed through a dropped network or modal.
 addEventListener('keydown',e=>{if(!shade.hidden&&!e.target.closest?.('#roomCard'))e.stopImmediatePropagation()},true);
 addEventListener('pagehide',()=>{closed=true;clearTimeout(again);clearTimeout(joinTimeout);ws?.close()});
 addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 setInterval(()=>{
  if(active&&performance.now()-received>13500){ws?.close();return}
  if(!campusHide.open&&!campusPitch.open){publish();duel.heartbeat()}
 },50);
 connect();
 function basket(act,data){
   if(!active)return false;
   if(!['adjust','cancel','leave'].includes(act))publish(true);
   return send({t:'basket',act,...data});
 }
 function hide(op,fields={}){
  if(!active)return false;
  if(op==='join')publish(true);
  return send({t:'hide',op,...fields});
 }
 function football(op,fields={}){
   if(!active)return false;
   if(op==='join'||op==='solo')publish(true);
   return send({t:'football',op,...fields});
 }
 return {tick,labels:drawLabels,action:handle,duel,basket,hide,football,get online(){return active}}
}
;
