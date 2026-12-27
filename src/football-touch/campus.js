// The campus owns the player's seat and the only WebSocket. Football owns the
// controls and camera until the server acknowledges leaving the pitch.
;const campusPitch=(()=>{
 const hudRoot=el('pupilHud'),button=document.createElement('button');
 button.type='button';button.id='footballStart';button.textContent='踢足球';
 el('pupilTools').appendChild(button);
 const css=document.createElement('style');
 css.textContent=`
 #pupilHud #footballStart{color:white;background:#17526a;padding-inline:13px}
 #pupilHud #footballStart:hover{background:#21667c}
 #pupilHud.hoops #footballStart,#pupilHud.sports #footballStart{display:none!important}
 #pupilHud #pupilRoster button[data-football]:not([data-football=""]) .num{background:#17526a;box-shadow:0 0 0 2px #6adfcc}
 #footballFrame{position:fixed;z-index:2147483645;inset:0;width:100%;height:100%;border:0;display:block;background:#153c44;pointer-events:auto}
 #footballMenu{padding:23px;color:#133531;background:#fffcf1;border:none;border-radius:18px;width:min(370px,90vw);box-sizing:border-box;box-shadow:0 14px 72px #09283355;pointer-events:auto;text-align:left;font:15px/1.5 system-ui,"Microsoft YaHei",sans-serif;margin:auto}
 #footballMenu::backdrop{background:#092e36a8}
 #footballMenu b{font-size:22px}
 #footballMenu button{display:block;width:100%;border:none;border-radius:12px;cursor:pointer;padding:14px 16px;margin-top:12px;background:#dcece5;color:#133531;text-align:left;font-family:inherit;font-size:17px;font-weight:bold;line-height:1.5}
 #footballMenu #footballJoin{background:#165669;color:#fff}
 #footballMenu #footballJoin[hidden],#footballMenu #footballHint[hidden]{display:none}
 #footballMenu .league{margin-top:17px;padding-top:14px;border-top:1px solid #13353130}
 #footballMenu .fields{display:flex;gap:9px}
 #footballMenu .fields button{background:#214938;color:#fff;flex:1;text-align:center;padding:11px 5px}
 #footballMenu .league small{display:block;line-height:1.55;margin-top:4px;color:#426051}
 #footballMenu{overflow-y:auto;max-height:90dvh}
 #footballMenu button:hover{filter:brightness(1.07)}
 #footballMenu button:disabled{opacity:.7}
 #footballMenu button small{display:block;color:inherit;font:400 13px/1.6 system-ui,"Microsoft YaHei",sans-serif;opacity:.94;margin-top:4px}
 #footballMenu #footballCancel{background:transparent;padding:2px 8px;width:auto;float:right;color:#245753;margin:0;font-size:14px}
 #footballMenu #footballHint{margin:12px 0 0;text-align:center;font-size:13px;color:#325d58}
 @media(max-height:510px),(max-width:760px){#pupilHud #footballStart{padding-inline:6px}}
 `;
 document.head.appendChild(css);
 const menu=document.createElement('dialog');
 menu.id='footballMenu';menu.setAttribute('aria-labelledby','pitchTitle');
 menu.innerHTML='<button id="footballCancel">返回</button><b id="pitchTitle">校园足球</b>'+
  '<button id="footballJoin">一起踢<small>共用一颗球，自由传射、过人和抢断</small></button>'+
  '<button id="footballSolo">单人练习<small>过人、抢断、传接、射门或自由带球</small></button>'+
  '<div class="league"><b>11 对 11 比赛</b><small>独立单机 · 红蓝队对阵白衣队 · 每半场 90 秒</small>'+
  '<div class="fields"><button id="matchBig">一中大球场</button><button id="matchSmall">树德小球场</button></div></div>'+
  '<p id="footballHint" role="status"></p>';
 document.body.appendChild(menu);
 el('footballJoin').hidden=el('footballHint').hidden=!isCampusRoom;
 // A league game uses a local set of 22 actors. Reserve only our own room
 // seat as solo until we return. Never send league movement to the shared ball.
 let league=0,leaving=false;
 let frame=null,match=null,receive=null,report=null,timeout=0,opening=0,frozen=false,participants=0;
 function hint(){
  el('footballHint').textContent=participants?'一起踢 · 已有 '+participants+' 人在场上':'一起踢 · 可先上场，等同学加入';
 }
 function freeze(){if(!frozen){api.freeze();hudRoot.inert=true;frozen=true}}
 function unlock(){
  clearTimeout(opening);
  for(const b of menu.querySelectorAll('button'))b.disabled=false;
 }
 function close(){
  league=0;leaving=false;
  if(campusMatch.game)campusMatch.leave(false);
  unlock();clearTimeout(timeout);match=receive=report=null;
  if(menu.open)menu.close();
  if(frame){const old=frame;frame=null;old.pitchLink=null;old.remove()}
  if(frozen){
   frozen=false;hudRoot.inert=false;api.thaw();button.focus({preventScroll:true});button.blur();
  }
 }
 function error(message){
  if(menu.open)league=0;
  unlock();
  if(report)report(message);
  else if(menu.open)el('footballHint').textContent=message;
  else hud.toast(message);
 }
 function quit(){
  if(!isCampusRoom){close();return}
  if(!roomSession?.football('leave'))error('正在重连，请稍后退出');
 }
 function mount(shared){
  unlock();freeze();if(menu.open)menu.close();
  const f=frame=document.createElement('iframe');
  f.id='footballFrame';f.title=shared?'一起踢足球':'一脚过人 · 单人练习';f.allow='autoplay';
  f.pitchLink={
   shared,me:selected,hair:[...hair],names,quit,
   send:(op,data)=>frame===f&&shared&&roomSession?.football(op,data),
   ready(onState,onError){
    if(frame!==f)return;
    clearTimeout(timeout);receive=onState;report=onError;
    if(match)receive(match);
    f.focus();
   }
  };
  timeout=setTimeout(()=>{
   if(frame!==f||report)return;
   quit();close();hud.toast('足球场未能加载，请确认浏览器支持 WebGL');
  },25000);
  f.srcdoc=campusFootballDocument();document.body.appendChild(f);
 }
 function startLeague(){
  unlock();if(menu.open)menu.close();
  if(frozen){frozen=false;hudRoot.inert=false;api.thaw()}
  if(!campusMatch.begin(league)){
   if(isCampusRoom)leaveMatch();else close();
   hud.toast('请先退出当前练习，再进入比赛');
  }
 }
 function leaveMatch(){
  if(!isCampusRoom){close();return}
  leaving=true;freeze();quit();
 }
 function enter(op,field=0){
  league=field;
  if(!isCampusRoom){if(field)startLeague();else mount(false);return}
  if(!roomSession?.football(op)){error('请等校园房间连接完成');return}
  for(const b of menu.querySelectorAll('button'))b.disabled=true;
  opening=setTimeout(()=>error('入场较慢，请重试'),6000);
 }
 el('footballJoin').onclick=()=>enter('join');
 el('footballSolo').onclick=()=>enter('solo');
 el('matchBig').onclick=()=>enter('solo',1);
 el('matchSmall').onclick=()=>enter('solo',3);
 el('footballCancel').onclick=close;
 menu.addEventListener('cancel',e=>{e.preventDefault();if(!el('footballCancel').disabled)close()});
 button.onclick=()=>{
  if(!api.active||frame||basketball.active||campusHide.open||campusMatch.game)return;
  if(soccer){hud.toast('请先退出足球练习');return}
  freeze();hint();menu.showModal();
 };
 function snapshot(value,players){
  const n=players.filter(p=>p.football==='shared').length;
  if(n!==participants){participants=n;if(menu.open)hint()}
  if(!value){
   if(frame||leaving||campusMatch.game)close();
   return;
  }
  if(leaving)return;
  if(league&&value.mode==='solo'){
   if(!campusMatch.game)startLeague();
   return;
  }
  match=value.match;
  if(!frame)mount(value.mode==='shared');
  else if(match)receive?.(match);
 }
 return {snapshot,error,close,leaveMatch,get open(){return !!frame||!!campusMatch.game||leaving}};
})();
if(!isCampusRoom&&location.hash==='#shoot')window.addEventListener('load',()=>{
 api.action('enter');api.action('area',1);api.action('soccer');api.paint();
},{once:true});
;
