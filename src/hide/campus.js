// Run the minigame inside the campus page. The parent owns the only socket,
// seat and invitation. The iframe owns its WebGL context and input handlers.
;const campusHide=(()=>{
 const hudRoot=el('pupilHud'),button=document.createElement('button');
 button.id='hideStart';button.type='button';button.textContent='捉迷藏';
 el('pupilTools').appendChild(button);
 const css=document.createElement('style');
 css.textContent=`
 #pupilHud #hideStart{color:#fffdf0;background:#166352;padding-inline:14px}
 #pupilHud #hideStart:hover{background:#247963}
 #pupilHud #hideStart:disabled{opacity:.6}
 #pupilHud.hoops #hideStart,#pupilHud.sports #hideStart{display:none!important}
 #pupilHud #pupilRoster button[data-hiding=yes] .num{background:#425e51;box-shadow:0 0 0 2px #f5ce60}
 #hideFrame{position:fixed;z-index:2147483645;inset:0;width:100%;height:100%;border:0;display:block;background:#174a41;pointer-events:auto}
 @media(max-height:510px){#pupilHud #hideStart{padding-inline:6px}}
 `;
 document.head.appendChild(css);
 let frame=null,state=null,receive=null,report=null,timeout=0,opening=0;
 function unlock(){
  clearTimeout(opening);button.disabled=false;button.textContent='捉迷藏';
 }
 function close(){
  unlock();clearTimeout(timeout);state=receive=report=null;
  if(!frame)return;
  const old=frame;frame=null;old.campusHide=null;old.remove();
  hudRoot.inert=false;api.thaw();button.focus({preventScroll:true});button.blur();
 }
 function error(message){
  unlock();
  if(report)report(new Error(message));
  else hud.toast(message);
 }
 function quit(){
  if(!isCampusRoom){close();return}
  if(!roomSession?.hide('leave'))error('正在重连，请稍后退出');
 }
 function mount(){
  if(frame)return;
  api.freeze();hudRoot.inert=true;
  const f=frame=document.createElement('iframe');
  f.id='hideFrame';f.title='校园捉迷藏';f.allow='autoplay';
  f.campusHide={
   online:isCampusRoom,name:names[selected],quit,
   send:(op,data)=>frame===f&&roomSession?.hide(op,data),
   ready(onState,onError){
    if(frame!==f)return;
    clearTimeout(timeout);receive=onState;report=onError;
    if(state)receive(state);
    f.focus();
   }
  };
  timeout=setTimeout(()=>{
   if(frame!==f||receive)return;
   quit();close();hud.toast('捉迷藏未能加载，请确认浏览器支持 WebGL');
  },20000);
  f.srcdoc=campusHideDocument();document.body.appendChild(f);
 }
 button.onclick=()=>{
  if(!api.active||frame||basketball.active)return;
  if(!isCampusRoom){mount();return}
  if(!roomSession?.hide('join')){hud.toast('请等校园房间连接完成');return}
  button.disabled=true;button.textContent='加入中';
  opening=setTimeout(unlock,5000);
 };
 function snapshot(value){
  if(!value){if(frame)close();return}
  if(button.disabled)unlock();
  state=value;
  if(!frame)mount();
  else receive?.(value);
 }
 return {snapshot,error,close,get open(){return !!frame}};
})();
;
