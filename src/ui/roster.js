function gameHud(areas,cb){
 const B=document.body;
 function node(parent,tag,id,cls,text){
  const e=document.createElement(tag);
  if(id)e.id=id;if(cls)e.className=cls;if(text!=null)e.textContent=text;
  parent.appendChild(e);return e;
 }
 const block=(p,id,cls)=>node(p,'div',id,cls);
 const label=(p,text,cls='')=>node(p,'span','',cls,text);
 function button(p,id,text,run,cls=''){
  const b=node(p,'button',id,cls,text);b.type='button';if(run)b.onclick=run;return b
 }
 const paths={
  clock:'M9 2h6M12 2v3M19 6l2-2M12 9v5l4 2M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
  back:'M11 5l-7 7 7 7M4 12h16',
  pen:'M4 15l12-12 5 5-12 12-6 1zM13 6l5 5',
  camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  arrow:'M4 12h16M13 5l7 7-7 7',
  pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13zM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  jump:'M5 12l7-8 7 8M12 4v14M5 21h14',
  run:'M13 5a1.5 1.5 0 1 1 3 0 1.5 1.5 0 1 1-3 0M6 11l3-3 5 1 3 4 4-1M14 9l-3 6 5 2 1 5M11 15l-4 4H2'
 };
 function icon(parent,key,first=true){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
  for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.9','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
  p.setAttribute('d',paths[key]);svg.appendChild(p);first?parent.prepend(svg):parent.append(svg)
 }
 node(document.head||B,'style','pupilHudStyle','',`
body.playing :is(header,#menu,#daylight,#compare,#tex,#walk,#walkHelp,#note,#hint,#tag,#coOpen,#coBox,#coTip,#coPins,#refpanel),body.playing #pupilEnter,body:not(.playing) #pupilHud{display:none!important}
body.playing #view{inset:0!important;cursor:grab}
#pupilHud,#pupilEnter{--paper:rgba(255,254,245,.93);--ink:#143f36;--acid:#ecfb71;--soft:#56746b;--shade:0 4px 22px #0c392726;--edge:1px solid #ffffffb3;font:14px/1.35 "Microsoft YaHei UI","PingFang SC",sans-serif;color:var(--ink);letter-spacing:0;-webkit-tap-highlight-color:transparent}
#pupilEnter,#pupilHud button{font:inherit;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 12px;min-height:36px;color:inherit;border:none;cursor:pointer;border-radius:11px;white-space:nowrap;background:transparent;touch-action:manipulation}
#pupilEnter{position:fixed;right:12px;top:155px;width:104px;height:37px;z-index:23;color:#f6fff8;background:#15483f;box-shadow:var(--shade);font:600 13px "Microsoft YaHei",sans-serif}
#pupilEnter:hover{background:#286452}#pupilEnter svg{color:#effc71}
#pupilHud{position:fixed;inset:0;z-index:35;pointer-events:none;user-select:none;--left:max(18px,env(safe-area-inset-left));--right:max(18px,env(safe-area-inset-right));--top:max(16px,env(safe-area-inset-top));--bot:max(16px,env(safe-area-inset-bottom))}
#pupilHud [hidden]{display:none!important}#pupilHud *{box-sizing:border-box}
#pupilHud svg,#pupilEnter svg{height:17px;width:17px;flex:none}
#pupilHud button,#pupilHud input,#pupilHud .interactive{pointer-events:auto}
#pupilHud button:focus-visible,#pupilHud input:focus-visible,#pupilEnter:focus-visible{outline:3px solid #df9c2f;outline-offset:2px}
#pupilHud button:hover{background:#17483c12}#pupilHud button:active{transform:translateY(1px)}
#pupilHud .paper{background:var(--paper);border:var(--edge);box-shadow:var(--shade);border-radius:16px}
#pupilHud .line{display:flex;align-items:center;gap:6px}
#pupilHud .dark,#pupilHud button[aria-pressed=true]{background:#174c40;color:#fffef3}
#pupilHud .lemon{background:var(--acid);color:#143b2e;box-shadow:0 2px 4px #24481c20}
#pupilHud .lemon:hover{background:#f6ff93}
#pupilTop{position:absolute;left:var(--left);right:var(--right);top:var(--top);display:flex;align-items:center;justify-content:space-between;gap:10px}
#pupilTitle{padding:8px 13px 8px 8px;gap:9px!important;font-size:16px;font-weight:700;white-space:nowrap;letter-spacing:.02em;min-height:47px}
#pupilTitle svg{background:var(--acid);color:var(--ink);width:29px;height:29px;padding:5px;border-radius:10px}
#pupilAreas{padding:4px;display:grid;grid-template-columns:repeat(4,1fr);gap:2px}
#pupilAreas button{font-size:13px;padding:0 14px}
#pupilHud #pupilExit{padding:0 15px;min-height:46px;font-size:13px}
#pupilExit:hover{background:#f8faf3}
#pupilMission{position:absolute;top:calc(var(--top) + 59px);left:var(--left);padding:12px 15px;min-width:198px}
#pupilMission .line{justify-content:space-between}
#pupilMission .cap{color:var(--soft);font-size:12px}
#pupilMission .target{font-weight:700;font-size:16px;gap:14px;margin-top:6px}
#pupilMission .dist{font-size:15px;padding:2px 8px;background:var(--acid);border-radius:7px;font-variant-numeric:tabular-nums}
#pupilMission .steps{display:flex;gap:4px;margin-top:9px}
#pupilMission .steps i{background:#d0dcd4;height:4px;border-radius:4px;flex:1}
#pupilMission .steps i.filled{background:#25836d}
#pupilDock{position:absolute;bottom:var(--bot);left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100% - var(--left) - var(--right));text-align:center}
#pupilControls{padding:7px;display:flex;align-items:stretch;gap:5px}
#pupilRoster{display:flex;align-items:stretch;gap:2px;min-width:0}
#pupilRoster button{padding:6px 5px;flex-direction:column;gap:3px;width:clamp(53px,6.4vw,87px);min-width:0;font-size:12px}
#pupilRoster button[aria-pressed=true]{background:#174c40;color:#fff}
#pupilRoster button[aria-pressed=true] .num{background:var(--acid);color:#133f35}
#pupilRoster .num{font:bold 13px/23px Arial;width:23px;height:23px;background:var(--bag);color:white;border-radius:50%}
#pupilRoster .nick{overflow:hidden;max-width:100%;text-overflow:ellipsis;white-space:nowrap}
#pupilTools{display:flex;gap:5px;padding-left:6px;border-left:1px solid #1f564627}
#pupilTools button{font-size:13px}
#pupilHud #pupilGo{font-size:17px;gap:12px;letter-spacing:.05em;min-width:106px}
#pupilHud #pupilPhoto{background:#dceae1;color:var(--ink)}
#pupilHelp{display:block;width:fit-content;margin:7px auto 0;padding:5px 13px;color:#fffef6;background:#143c34d6;border-radius:12px;font-size:12px;line-height:18px}
#pupilToast{position:absolute;left:50%;top:21%;transform:translateX(-50%);padding:9px 18px;border-radius:14px;background:#133d36ec;color:#fcffed;box-shadow:var(--shade);max-width:78%;text-align:center;font-weight:600;overflow-wrap:anywhere}
#pupilEditShade{position:absolute;inset:0;background:#0a28264d;display:grid;place-items:center;z-index:10}
#pupilEditor{padding:20px;width:min(330px,91vw);text-align:left;max-height:94dvh;overflow:auto}
#pupilEditor strong{font-size:18px}
#pupilEditor p{margin:4px 0 14px;color:var(--soft);font-size:12px}
#pupilEditor input{font:inherit;font-size:16px;width:100%;background:#fff;border:1px solid #c0d1c9;border-radius:9px;color:var(--ink);padding:9px 12px;margin-bottom:10px;user-select:text}
#pupilEditor .line button{flex:1}
#pupilEditor .line{padding:4px;background:#dce8df;border-radius:13px}
#pupilEditor .line.bottom{background:none;padding:0;margin-top:15px}
#pupilTouch{display:none}
@media(max-width:890px){
 #pupilHud{--left:max(9px,env(safe-area-inset-left));--right:max(9px,env(safe-area-inset-right));--top:max(9px,env(safe-area-inset-top));--bot:max(9px,env(safe-area-inset-bottom))}
 #pupilHud #pupilTitle{font-size:14px;min-height:39px;padding:5px 9px 5px 6px}
 #pupilAreas button{font-size:12px;padding:0 8px;min-height:32px}
 #pupilHud #pupilExit{min-height:40px;padding:0 10px}
 #pupilRoster button{width:clamp(42px,7.2vw,63px)}
 #pupilTools button{padding:0 9px}#pupilHud #pupilGo{min-width:83px;font-size:16px;gap:5px}
 #pupilMission{top:calc(var(--top) + 49px);padding:9px 11px}
}
@media(max-width:690px){
 #pupilTop{flex-wrap:wrap;gap:6px}
 #pupilAreas{order:3;width:100%;padding:3px}
 #pupilAreas button{min-height:30px;padding:0 3px}
 #pupilMission{top:calc(var(--top) + 89px);min-width:155px}
 #pupilMission .target{font-size:14px;margin-top:3px}
 #pupilMission .steps{margin-top:5px}
 #pupilDock{width:min(470px,calc(100% - 16px))}
 #pupilControls{display:block;padding:5px}
 #pupilRoster{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:1px}
 #pupilRoster button{width:100%;font-size:11px;gap:2px;padding:4px 2px}
 #pupilRoster .num{font-size:12px;line-height:21px;width:21px;height:21px}
 #pupilTools{margin-top:4px;border:none;padding:0}
 #pupilTools button{flex:1;min-height:34px}
 #pupilHelp{margin-top:4px;padding:4px 9px;font-size:11px}
 #pupilToast{top:34%;width:max-content}
}
@media(pointer:coarse),(max-width:760px){
 #pupilHud:not(.posing) #pupilTouch{display:flex;align-items:center;justify-content:space-between;position:absolute;bottom:calc(var(--bot) + 82px);left:var(--left);right:var(--right)}
 #pupilStick{width:111px;height:111px;border-radius:50%;background:#153c374f;border:2px solid #ffffffe3;box-shadow:0 3px 14px #152f2c30;display:grid;place-items:center;touch-action:none}
 #pupilStick span{display:block;width:45px;height:45px;background:#fffef4e8;border-radius:50%;border:3px solid #fafbe9;box-shadow:0 2px 8px #14352c36}
 #pupilTouch .line{align-items:flex-end;gap:10px}
 #pupilTouch button{height:62px;width:62px;flex-direction:column;gap:1px;border-radius:50%;font-size:13px;touch-action:none}
 #pupilTouch button svg{width:22px;height:22px}
 #pupilTouch #pupilRun{margin-bottom:-17px}#pupilRun[aria-pressed=true]{background:#174c40}
 #pupilHud:not(.posing) #pupilHelp{display:none}
}
@media(max-width:690px){#pupilHud:not(.posing) #pupilTouch{bottom:calc(var(--bot) + 108px)}}
@media(max-height:510px){
 #pupilHelp{display:none}#pupilHud #pupilMission{min-width:152px;padding:6px 9px;top:calc(var(--top) + 49px)}
 #pupilMission .steps{display:none}#pupilMission .target{font-size:13px;margin-top:1px}
 #pupilHud #pupilAreas{order:0;width:auto}#pupilAreas button{padding:0 4px;font-size:11px}#pupilTop{flex-wrap:nowrap;gap:3px}
 #pupilHud #pupilTitle{font-size:12px;gap:3px!important}#pupilTitle svg{display:none}
 #pupilHud #pupilExit{font-size:12px}#pupilHud:not(.posing) #pupilTouch{bottom:calc(var(--bot) + 70px)}
 #pupilHud #pupilStick{width:87px;height:87px}#pupilStick span{width:36px;height:36px}
 #pupilTouch button{height:49px;width:49px;font-size:11px}
 #pupilDock{width:max-content}#pupilControls{display:flex}#pupilTools{margin:0}#pupilTools button{padding:0 6px}
 #pupilRoster{display:flex}#pupilRoster button{width:clamp(36px,6.5vw,53px)}#pupilToast{top:26%}
}
@media(max-width:610px){#pupilEnter{top:87px;width:96px;right:1vw;height:32px;min-height:32px;font-size:12px}}
@media(max-width:580px) and (max-height:510px){#pupilTitle{display:none}#pupilHud #pupilAreas{flex:1}#pupilHud #pupilExit{padding:0 6px}#pupilExit svg,#pupilTools svg{display:none}#pupilHud #pupilGo{min-width:48px;font-size:13px}#pupilTools button{font-size:12px;padding:0 4px}#pupilRoster button{width:clamp(30px,7vw,40px)}}
`);
 const entry=button(B,'pupilEnter','校园漫游',()=>cb('enter'));icon(entry,'clock');
 const hud=block(B,'pupilHud'),top=block(hud,'pupilTop');
 const title=node(top,'div','pupilTitle','paper line','永兴 · 校园漫游');icon(title,'clock');
 const tabs=block(top,'pupilAreas','paper');
 const areaBtns=areas.map((a,i)=>button(tabs,'pupilArea'+i,a.name||String(a),()=>{stopTouch();cb('area',i)}));
 icon(button(top,'pupilExit','回到模型',()=>{stopTouch();cb('exit')},'paper'),'back');
 const mission=block(hud,'pupilMission','paper'),cap=block(mission,'','line cap'),capLeft=block(cap,'','line');
 icon(capLeft,'pin');const task=label(capLeft,'下一站'),tally=label(cap,'');
 const detail=block(mission,'','line target'),place=label(detail,''),distance=label(detail,'','dist');
 const steps=block(mission,'','steps'),bars=Array.from({length:3},()=>node(steps,'i'));
 const dock=block(hud,'pupilDock'),controls=block(dock,'pupilControls','paper'),roster=block(controls,'pupilRoster');
 const bags=['#24568b','#356063','#844857','#405075','#815735','#364358','#624d84'];
 const people=bags.concat(bags.slice(0,4)).map((color,i)=>{
  const b=button(roster,'pupilSelect'+i,'',()=>{stopTouch();cb('select',i)});
  b.style.setProperty('--bag',color);label(b,i+1,'num');const text=label(b,'','nick');return {b,text};
 });
 const tools=block(controls,'pupilTools');
 const edit=button(tools,'pupilEdit','改造型',openEditor);
 icon(edit,'pen');
 const photo=button(tools,'pupilPhoto','合影',()=>{stopTouch();cb('photo')});
 icon(photo,'camera');
 const go=button(tools,'pupilGo','出发',()=>cb('play'),'lemon');icon(go,'arrow',false);
 const help=block(dock,'pupilHelp');
 const toastNode=block(hud,'pupilToast');toastNode.hidden=true;toastNode.setAttribute('role','status');
 let info=null,wait=0,lastKey='',draftHair=false;
 function toast(text){clearTimeout(wait);toastNode.textContent=String(text||'');toastNode.hidden=!text;wait=setTimeout(()=>toastNode.hidden=true,2600)}
 const shade=block(hud,'pupilEditShade','interactive');shade.hidden=true;
 const dialog=block(shade,'pupilEditor','paper');dialog.setAttribute('role','dialog');dialog.setAttribute('aria-label','编辑昵称和发型');dialog.setAttribute('aria-modal','true');
 const who=node(dialog,'strong');node(dialog,'p','','','填写昵称，选一个喜欢的发型。');
 const input=node(dialog,'input','pupilName');input.placeholder='昵称（最多 10 字）';input.maxLength=10;input.autocomplete='off';input.setAttribute('aria-label','昵称');
 const hair=block(dialog,'','line'),hairBtns=['短发','长发'].map((name,i)=>button(hair,'pupilHair'+i,name,()=>chooseHair(!!i)));
 const actions=block(dialog,'','line bottom');button(actions,'pupilCancel','取消',closeEditor);
 const save=button(actions,'pupilSave','保存',()=>{
  const name=input.value.trim();
  if(!name){input.focus();input.setCustomValidity('请先填写昵称');input.reportValidity();return}
  closeEditor();cb('profile',{name,female:draftHair});
 },'dark');
 input.oninput=()=>input.setCustomValidity('');
 function pressed(el,value){el.setAttribute('aria-pressed',String(!!value))}
 function chooseHair(f){draftHair=f;hairBtns.forEach((b,i)=>pressed(b,!!i===f))}
 function openEditor(){
  if(!info)return;stopTouch();who.textContent='编辑 '+(info.selected+1)+' 号同学';
  input.value=info.names[info.selected]||'';input.setCustomValidity('');chooseHair(!!info.female);
  shade.hidden=false;input.focus();input.select()
 }
 function closeEditor(){shade.hidden=true;input.blur();edit.focus({preventScroll:true})}
 shade.onpointerdown=e=>{if(e.target===shade)closeEditor()};
 shade.onkeydown=e=>{
  e.stopPropagation();if(e.isComposing)return;
  if(e.key==='Escape'){e.preventDefault();closeEditor()}
  if(e.key==='Enter'&&e.target===input){e.preventDefault();save.click()}
  if(e.key==='Tab'&&e.target===(e.shiftKey?input:save)){e.preventDefault();(e.shiftKey?save:input).focus()}
 };
 shade.onkeyup=e=>e.stopPropagation();
 const touch=block(hud,'pupilTouch'),stick=block(touch,'pupilStick','interactive'),knob=label(stick,'');
 const moves=block(touch,'','line'),run=button(moves,'pupilRun','按住跑',null,'paper'),jump=button(moves,'pupilJump','跳跃',null,'lemon');
 icon(run,'run');icon(jump,'jump');stick.setAttribute('aria-label','移动摇杆');
 let held=null,running=null;
 function move(e){
  if(held!==e.pointerId)return;
  const r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
  const r0=r.width*.32,d=Math.max(r0,Math.hypot(dx,dy)),x=dx/d,y=dy/d;
  knob.style.transform='translate('+(x*r0)+'px,'+(y*r0)+'px)';
  cb('stick',Math.hypot(x,y)<.075?[0,0]:[x,-y])
 }
 stick.onpointerdown=e=>{if(held!==null)return;e.preventDefault();held=e.pointerId;stick.setPointerCapture(held);move(e)};
 stick.onpointermove=move;
 function release(){if(held===null)return;held=null;knob.style.transform='';cb('stick',[0,0])}
 function slow(){if(running===null)return;running=null;pressed(run,false);cb('run',false)}
 function stopTouch(){release();slow()}
 for(const k of ['onpointerup','onpointercancel','onlostpointercapture']){
  stick[k]=e=>{if(held===e.pointerId)release()};
  run[k]=e=>{if(running===e.pointerId)slow()};
 }
 run.onpointerdown=e=>{if(running!==null)return;e.preventDefault();running=e.pointerId;run.setPointerCapture(running);pressed(run,true);cb('run',true)};
 jump.onpointerdown=e=>{e.preventDefault();cb('jump')};jump.onclick=e=>{if(!e.detail&&e.pointerType!=='touch'&&e.pointerType!=='mouse')cb('jump')};
 hud.oncontextmenu=e=>{if(e.target!==input)e.preventDefault()};
 window.addEventListener('blur',stopTouch);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTouch()});
 const changeSquad=block(dock,'teamMenu','paper');
dock.prepend(changeSquad);
const choices=['同学','红蓝队','白衣队'].map((t,i)=>{
 const el=button(changeSquad,'teamChoice'+i,t,()=>{stopTouch();cb('squad',i)});
 label(el,i?11:7,'size');return el
});
const legend=label(changeSquad,'','squadLegend');
node(document.head,'style','lineupCss','',`
#pupilHud #teamMenu{display:flex;pointer-events:auto;align-items:center;justify-content:center;gap:3px;width:fit-content;margin:0 auto 6px;padding:4px;border-radius:14px}
#teamMenu button{min-height:31px;font-size:13px;padding:4px 12px;border-radius:10px}
#teamMenu button::before{content:"";border-radius:50%;background:#699981;border:1px solid #89ab96;width:10px;height:10px}
#teamMenu #teamChoice1::before{background:linear-gradient(90deg,#243f92 50%,#bd193f 50%);border-color:#5b558b}
#teamMenu #teamChoice2::before{background:#fff;border-color:#b4bdd8}
#teamMenu .size{font:600 11px Arial;opacity:.8}
#teamMenu .squadLegend{font-size:12px;font-weight:600;padding:0 11px;color:#366154;border-left:1px solid #b2c4bb}
#pupilHud.sports #pupilRoster{display:grid;grid-template-columns:repeat(11,minmax(0,1fr))}
#pupilHud.sports #pupilRoster button{width:clamp(44px,5.3vw,68px)}
#pupilHud.sports #pupilRoster .num{border-radius:7px;font-size:14px;line-height:24px;width:28px;height:24px}
#pupilHud.whiteSide #pupilRoster button[aria-pressed=false] .num{color:#243866;border:1px solid #b9c6dc}
#pupilHud #pupilControls{box-shadow:0 5px 16px #14342130}
@media(max-width:920px){
 #pupilHud.sports #pupilRoster button{width:clamp(35px,5.7vw,50px);padding:3px 0}
 #pupilHud.sports #pupilRoster .nick{font-size:10px}
 #teamMenu button{font-size:12px;padding:2px 8px}
}
@media(max-width:690px){
 #pupilHud #teamMenu{margin-bottom:3px;padding:3px}
 #pupilHud.sports #pupilRoster button{width:100%;min-height:34px;padding:1px 0}
 #pupilHud.sports #pupilRoster .num{font-size:12px;width:min(25px,100%)}
 #pupilHud.sports #pupilRoster .nick,#teamMenu .squadLegend{display:none}
 #pupilHud:not(.posing) #pupilTouch{bottom:calc(var(--bot) + 172px)}
 #pupilHud #pupilHelp{font-size:11px}
}
@media(max-height:520px){
 #pupilHud #teamMenu{margin:0 0 4px 0;padding:2px}
 #pupilHud #teamMenu button{min-height:25px;font-size:11px;padding:2px 7px}
 #pupilHud.sports #pupilRoster button{width:clamp(23px,5vw,42px);min-height:26px}
 #pupilHud #pupilRoster .nick,#teamMenu .squadLegend{display:none}
 #pupilHud #pupilRoster button{padding:2px;min-height:26px}
 #pupilHud:not(.posing) #pupilTouch{bottom:calc(var(--bot) + 87px)}
}
`);
function paintRoster(s){
 const side=s.squad,active=side!==0;
 hud.classList.toggle('sports',active);hud.classList.toggle('whiteSide',side===2);
 edit.hidden=active;choices.forEach((b,i)=>pressed(b,side===i));
 legend.textContent=active?'原创球员 · '+s.numbers[s.selected]+' 号 '+s.names[s.selected]:'校园漫游';
 people.forEach(({b,text},i)=>{
  b.hidden=i>=s.names.length;if(b.hidden)return;
  const n=active?s.numbers[i]:i+1,name=s.names[i];
  text.textContent=name;b.title='切换到 '+n+' 号 '+name;b.setAttribute('aria-label',b.title);
  b.querySelector('.num').textContent=n;
  b.style.setProperty('--bag',active?(i===0?(side===1?'#247c54':'#4489ac'):side===1?'linear-gradient(100deg,#1d3260 46%,#9d1a41 46%)':'#f9faff'):bags[i]);
  pressed(b,s.selected===i)
 });
}

const mobile=matchMedia('(pointer:coarse),(max-width:760px)');
 function set(s){
  info=s;
  const k=[s.squad,s.area,s.selected,+s.female,+s.photo,s.done,s.target,s.distance,+mobile.matches,...s.names].join('\u0001');
  if(k===lastKey)return;lastKey=k;
  hud.classList.toggle('posing',!!s.photo);mission.hidden=!!s.photo;go.hidden=!s.photo;photo.hidden=!!s.photo;
  areaBtns.forEach((b,i)=>pressed(b,i===s.area));
  paintRoster(s);
  edit.title='编辑当前同学的昵称和发型';
  const complete=s.done>=3;
  task.textContent=complete?'已全部打卡':'下一站';tally.textContent=s.done+' / 3';
  place.textContent=complete?'本区完成 · 换个地点吧':(s.target||'寻找打卡点');
  distance.hidden=complete||!Number.isFinite(s.distance);distance.textContent=s.distance+' 米';
  bars.forEach((b,i)=>b.classList.toggle('filled',i<s.done));
  const prompt=s.photo?'点选角色出发 · 也可以直接按 W 前进':mobile.matches?'左侧摇杆移动，拖动画面转视角':'点地面或 WASD 移动　·　Shift 跑　·　空格跳　·　拖动或 Q E 转向　·　点击号码换人';
  const tip=isCampusRoom?(mobile.matches?'按住蹲、防、抓 · 跳跃挣脱':'WASD 移动　Shift 跑　空格跳 / 挣脱　C 蹲　左键拳　右键踢　Q 推　按住 E 抓、F 防　Alt + 点击寻路'):prompt;
  if(help.textContent!==tip)help.textContent=tip;
 }
 return {set,toast}
}
globalThis.gameHud=gameHud;

;
// 只创建一枚徽章，更换目标时沿用几何和材质。time 单位为秒。
