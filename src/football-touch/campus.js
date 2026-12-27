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
 menu.innerHTML='<button id="footballCancel">返回</button><b id="pitchTitle">一中足球场</b>'+
  '<button id="footballJoin">一起踢<small>共用一颗球，自由传射、过人和抢断</small></button>'+
  '<button id="footballSolo">单人练习<small>过人、抢断、传接、射门或自由带球</small></button>'+
  '<p id="footballHint"></p>';
 document.body.appendChild(menu);
 let frame=null,match=null,receive=null,report=null,timeout=0,opening=0,frozen=false,participants=0;
 function hint(){
  el('footballHint').textContent=participants?'已有 '+participants+' 人在场上':'可以先上场，等同学加入';
 }
 function freeze(){if(!frozen){api.freeze();hudRoot.inert=true;frozen=true}}
 function unlock(){
  clearTimeout(opening);
  el('footballJoin').disabled=el('footballSolo').disabled=false;
 }
 function close(){
  unlock();clearTimeout(timeout);match=receive=report=null;
  if(menu.open)menu.close();
  if(frame){const old=frame;frame=null;old.pitchLink=null;old.remove()}
  if(frozen){
   frozen=false;hudRoot.inert=false;api.thaw();button.focus({preventScroll:true});button.blur();
  }
 }
 function error(message){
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
 function enter(op){
  if(!roomSession?.football(op)){error('请等校园房间连接完成');return}
  el('footballJoin').disabled=el('footballSolo').disabled=true;
  opening=setTimeout(()=>error('入场较慢，请重试'),6000);
 }
 el('footballJoin').onclick=()=>enter('join');
 el('footballSolo').onclick=()=>enter('solo');
 el('footballCancel').onclick=close;
 menu.addEventListener('cancel',e=>{e.preventDefault();close()});
 button.onclick=()=>{
  if(!api.active||frame||basketball.active||campusHide.open)return;
  if(!isCampusRoom){mount(false);return}
  freeze();hint();menu.showModal();
 };
 function snapshot(value,players){
  const n=players.filter(p=>p.football==='shared').length;
  if(n!==participants){participants=n;if(menu.open)hint()}
  if(!value){
   if(frame)close();
   return;
  }
  match=value.match;
  if(!frame)mount(value.mode==='shared');
  else if(match)receive?.(match);
 }
 return {snapshot,error,close,get open(){return !!frame}};
})();
if(!isCampusRoom&&location.hash==='#shoot')window.addEventListener('load',()=>{
 api.action('enter');api.action('area',1);api.action('soccer');api.paint();
},{once:true});
;
