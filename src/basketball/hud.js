;
// Basketball controls are scoped to the existing player HUD.
function makeCourtHud(send){
 const host=document.getElementById('pupilHud'),css=document.createElement('style');
 css.textContent=`
 #pupilHud #courtStart{position:absolute;right:var(--right);top:calc(var(--top) + 62px);
   color:#fff9e9;background:#a53f18;box-shadow:var(--shade);padding:0 17px;gap:8px;min-height:42px}
 #courtStart svg,#courtBar svg{height:22px;width:22px;color:#ffb77a}
 #pupilHud.hoops :is(#pupilTop,#pupilHelp,#walkingBar,#pupilTools,#pupilMission,#ballLaunch){display:none!important}
 #courtSheet{position:relative}
 #courtBalance{display:flex;align-items:center;justify-content:space-between;gap:9px;position:absolute;
   top:calc(100% + 7px);left:0;padding:6px 11px;border-radius:10px;box-shadow:var(--shade);
   background:#0d352ff2;color:#a1f8d1;white-space:nowrap;font-size:12px;font-weight:bold}
 @media(max-width:760px) and (min-height:571px){
   #courtHud.holding #courtCue{top:calc(var(--top) + 94px)}
   #pupilHud.hoops:has(#courtHud.holding) #pupilToast{top:calc(var(--top) + 133px)}
 }
 #courtBalance[data-moving=yes]{color:#ffc583}
 #courtBalance i{width:75px;height:5px;background:#f6ffe530;border-radius:8px;overflow:hidden}
 #courtBalance em{display:block;height:100%;background:currentColor;transform-origin:left}
 #courtBalance[data-step=stopped] em{box-shadow:0 0 6px #adffdb}
 #pupilHud.hoops #pupilToast{top:calc(var(--top) + 64px);font-size:14px;pointer-events:none}
 #courtBar,#courtOps,#courtCue,#courtMarker{position:absolute}
 #courtHud{--dark:#103b34;--cream:#fffdf1;--trim:#b8f6d0;--hot:#ffc386}
 #courtBar{left:var(--left);right:var(--right);top:var(--top);display:flex;align-items:start;justify-content:space-between;gap:8px}
 #courtHud .glass{background:#0d352ff2;color:var(--cream);border-radius:15px;box-shadow:var(--shade);border:1px solid #d4fff02b}
 #courtSheet{display:flex;align-items:center;gap:13px;padding:9px 15px}
 #courtSheet label{display:block;font-size:11px;color:#b6dece;letter-spacing:.04em}
 #courtSheet b{font:bold 19px/23px Arial;font-variant-numeric:tabular-nums}
 #courtSheet strong{display:block;max-width:8em;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 #courtSheet .who{border-right:1px solid #efffef38;padding-right:13px}
 #courtSheet .who label{color:var(--hot);font-weight:bold}
 #courtActions{padding:5px;display:flex;gap:2px}
 #courtActions button{font-size:13px;padding:0 11px;min-height:35px}
 #courtActions button[aria-pressed=true]{background:#a43f1b;color:white}
 body.roomPlay #pupilHud.hoops :is(#duelPanel,#duelPad){display:none!important}
 body.roomPlay #pupilHud.hoops #courtOps{bottom:calc(var(--bot) + 93px)}
 #courtBoard{position:absolute;right:var(--right);top:calc(var(--top) + 55px);
   padding:13px 16px;max-height:54vh;overflow:auto;pointer-events:auto;z-index:3}
 #courtBoard div{display:grid;grid-template-columns:minmax(84px,1fr) 70px 38px;text-align:center;
   font-size:13px;gap:6px;padding:6px 0;font-variant-numeric:tabular-nums}
 #courtBoard div:first-child{color:var(--hot);font-weight:bold;border-bottom:1px solid #fff3}
 #courtBoard span:first-child{text-align:left;max-width:9em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 @media(pointer:coarse),(max-width:760px){
   body.roomPlay #pupilHud.hoops #courtOps{bottom:calc(var(--bot) + 195px)}
 }
 @media(max-width:850px){
   body.roomPlay #pupilHud:not(.hoops) #courtStart{top:calc(var(--top) + 132px)}
 }
 @media(max-height:575px){
   body.roomPlay #pupilHud:not(.hoops) #courtStart{top:calc(var(--top) + 48px)}
   body.roomPlay #pupilHud.hoops #courtOps{bottom:calc(var(--bot) + 125px)}
   body.roomPlay #pupilHud.hoops.aiming #courtOps{bottom:calc(var(--bot) + 65px)}
 }
 #courtOps{bottom:calc(var(--bot) + 132px);right:var(--right);display:grid;gap:7px;justify-items:end}
 #courtHud #courtLow{position:absolute;left:var(--left);bottom:calc(var(--bot) + 132px);
   min-height:46px;min-width:65px;padding:0 15px;gap:9px;box-shadow:var(--shade);
   background:var(--cream);color:#12392d;touch-action:none;user-select:none;-webkit-touch-callout:none}
 #courtHud #courtLow[aria-pressed=true]{background:var(--trim);transform:translateY(2px)}
 #courtOps button{box-shadow:var(--shade);background:var(--cream);font-size:14px;min-height:41px;gap:9px;padding:0 14px}
 #courtOps button:disabled{opacity:.66;cursor:default}
 #courtOps #courtFire{background:#ffb776;color:#38200f;min-height:52px;font-size:17px;font-weight:800;border-radius:15px;padding:0 19px}
 #courtOps #courtFire.good{background:#93f5c6;color:#12392d}
 #courtHud kbd{display:inline-block;font:700 12px/19px Arial;min-width:20px;border:1px solid #12392d52;border-radius:6px}
 #courtCue{bottom:calc(var(--bot) + 121px);left:50%;transform:translateX(-50%);
   padding:8px 15px;text-align:center;max-width:55vw;width:max-content;font-size:13px;line-height:1.6}
 #courtCue b{color:var(--hot);margin-right:8px}
 #courtCue.ok b{color:#8ff6c9}
 #courtMarker{background:#123f39ed;color:#fffbe9;padding:5px 10px;border-radius:10px;
   font-size:12px;transform:translate(-50%,-100%);white-space:nowrap;box-shadow:var(--shade)}
 #courtMarker i{color:var(--hot);font-style:normal;font-weight:bold}
 #courtReticle{position:absolute;pointer-events:none;left:50%;top:50%;width:4px;height:4px;
   transform:translate(-50%,-50%);border-radius:50%;color:#a1ffdc;background:currentColor;
   filter:drop-shadow(0 0 1px #00251f) drop-shadow(0 1px 1px #001b18)}
 #courtReticle i{position:absolute;left:50%;top:50%;width:8px;height:2px;border-radius:2px;
   background:currentColor;transform:translateY(-50%) rotate(var(--angle)) translateX(var(--gap));transform-origin:left}
 #courtReticle i:nth-child(1){--angle:0deg}#courtReticle i:nth-child(2){--angle:90deg}
 #courtReticle i:nth-child(3){--angle:180deg}#courtReticle i:nth-child(4){--angle:270deg}
 #courtReticle.wide{color:#ffd89a}
 #courtPower{position:absolute;bottom:calc(var(--bot) + 132px);left:50%;transform:translateX(-50%);
   display:flex;align-items:center;gap:10px;padding:10px 13px;width:min(300px,42vw);
   pointer-events:none;font-size:12px;font-weight:600;white-space:nowrap}
 #courtPower b{color:var(--hot);font:bold 14px Arial;width:38px;text-align:right;font-variant-numeric:tabular-nums}
 #courtPower .track{height:9px;flex:1;position:relative;background:#ffffff38;border-radius:5px}
 #courtPower .track i{position:absolute;display:block}
 #courtPower .fill{inset:0;background:var(--hot);transform-origin:left;border-radius:5px}
 #courtPower .zone{top:-3px;bottom:-3px;background:#65ffbf9c;border:1px solid #adffda;
   border-radius:3px;box-shadow:0 0 0 1px #103a34b3}
 #courtPower .needle{width:3px;top:-4px;bottom:-4px;transform:translateX(-50%);
   background:var(--cream);border-radius:2px;box-shadow:0 1px 3px #14322f}
 #courtPower[data-ready=true] .fill{background:#66e3ab}
 #courtPower[data-ready=true] b{color:var(--trim)}
 #courtOps #courtGuide{background:#0d352fea;color:var(--cream);font-size:12px;padding:0 12px;min-height:36px}
 #courtGuide:before{content:"";width:7px;height:7px;border:1px solid currentColor;border-radius:50%}
 #courtOps #courtGuide[aria-pressed=true]{background:var(--trim);color:var(--dark)}
 #courtGuide[aria-pressed=true]:before{background:currentColor}
 #courtOps #courtFire{touch-action:none;-webkit-touch-callout:none;min-width:112px}
 #courtHands{display:none;position:absolute;bottom:0;right:calc(100% + 8px);gap:7px}
 @media(any-pointer:coarse){
   #courtHands{display:flex}
   #courtHands button{min-width:49px;min-height:45px;padding:0 10px;font-size:14px;
     border-radius:14px;background:#0d352ff5;color:var(--cream);touch-action:none}
   #courtHands button.on{background:var(--trim);color:var(--dark)}
   #courtOps #courtAlt span{max-width:7em;overflow:hidden;text-overflow:ellipsis}
 }
 @media(min-width:891px) and (min-height:571px){
   #courtCue{top:calc(var(--top) + 8px);bottom:auto;max-width:39vw}
 }
 @media(max-width:890px){#courtCue{font-size:12px;max-width:52vw}#courtOps{bottom:calc(var(--bot) + 112px)}}
 @media(pointer:coarse),(max-width:760px){
   #courtHud kbd{display:none}#courtOps{bottom:calc(var(--bot) + 225px)}
   #courtHud #courtLow{bottom:calc(var(--bot) + 245px)}
   #pupilHud.hoops:not(.posing) #pupilTouch{bottom:calc(var(--bot) + 119px)}
   #courtOps button{font-size:13px;min-height:38px;padding:0 12px}
   #courtOps #courtFire{font-size:16px;min-height:45px;padding:0 16px}
   #courtCue{top:calc(var(--top) + 64px);bottom:auto;max-width:90vw;padding:6px 10px}
   #pupilHud.hoops #pupilToast{top:calc(var(--top) + 114px);font-size:12px}
   #courtOps #courtFire{min-width:96px}
   #courtPower{width:min(265px,65vw)}
 }
 @media(max-width:690px){
   #pupilHud #courtStart{top:calc(var(--top) + 92px);padding:0 11px}
   #pupilHud:not(.posing) #courtStart{top:calc(var(--top) + 141px)}
   #courtSheet{padding:7px 10px;gap:9px}#courtSheet svg{display:none}
   #courtSheet .who{padding-right:8px}#courtSheet strong{max-width:4.2em;font-size:12px}
   #courtSheet b{font-size:16px;line-height:18px}#courtSheet label{font-size:10px}
   #courtActions{padding:4px}#courtActions button{font-size:12px;min-height:35px;padding:0 7px}
   #courtCue{top:calc(var(--top) + 56px);width:max-content}
   #pupilHud.hoops #teamMenu{margin-bottom:3px}
   #pupilHud.hoops #pupilTouch{bottom:calc(var(--bot) + 99px)!important}
   #courtOps{bottom:calc(var(--bot) + 191px);gap:5px}
   #courtHud #courtLow{bottom:calc(var(--bot) + 222px)}
 }
 @media(max-width:410px){#courtBar{gap:3px}#courtSheet{gap:7px;padding:6px 8px}
   #courtActions button{font-size:11px;padding:0 6px}#courtSheet strong{max-width:5em;font-size:11px}
   #courtSheet .who{padding-right:6px}}
 /* Keep the left thumb free for the stick during a low dribble. */
 @media(pointer:coarse) and (min-width:350px) and (min-height:571px),
       (min-width:350px) and (max-width:760px) and (min-height:571px){
   #courtHud #courtLow{left:auto;right:calc(var(--right) + 144px);bottom:calc(var(--bot) + 136px);
     min-width:59px;min-height:52px;padding:0 12px}
 }
 @media(min-width:350px) and (max-width:690px) and (min-height:571px){
   #courtHud #courtLow{bottom:calc(var(--bot) + 116px)}
 }
 @media(max-height:570px){
   #pupilHud.hoops #teamMenu{display:none}#courtSheet{padding:5px 9px;gap:10px}
   #courtSheet b{font-size:16px;line-height:17px}#courtSheet strong{font-size:12px}
   #courtActions{padding:3px}#courtActions button{min-height:31px;font-size:12px}
   #pupilHud.hoops #pupilTouch{bottom:calc(var(--bot) + 60px)!important}
   #courtHud #courtLow{bottom:calc(var(--bot) + 155px);min-height:40px}
   #courtOps{bottom:calc(var(--bot) + 66px);gap:4px}#courtOps button{min-height:33px;font-size:12px}
   #courtOps #courtFire{min-height:38px;font-size:14px}
   #pupilHud.hoops.aiming #pupilTouch .line{margin-right:136px}
   #pupilHud.hoops.aiming #courtCue{top:calc(var(--top) + 4px);bottom:auto;max-width:36vw}
   #pupilHud.hoops.aiming #courtOps{bottom:calc(var(--bot) + 60px)}
   #pupilHud.hoops.aiming #pupilTouch #pupilRun{margin-bottom:0}
   #pupilHud.hoops:not(.aiming) #courtOps{bottom:calc(var(--bot) + 128px)}
   #courtCue{top:auto;bottom:calc(var(--bot) + 66px);max-width:47vw;font-size:11px;padding:4px 9px}
   #courtHud #courtPower{bottom:calc(var(--bot) + 66px);left:43%;width:min(200px,29vw);padding:8px 10px;gap:6px}
   #courtOps #courtGuide{min-height:33px}
   #courtHands button{min-height:40px}
   #pupilHud.hoops #pupilToast{top:calc(var(--top) + 42px)}
   #pupilHud #courtStart,#pupilHud:not(.posing) #courtStart{top:calc(var(--top) + 48px)}
 }
 @media(pointer:coarse) and (min-width:670px) and (max-height:570px){
   #courtHud #courtLow{left:auto;right:calc(var(--right) + 118px);bottom:calc(var(--bot) + 80px);
     min-width:49px;min-height:49px;padding:0 8px;font-size:12px}
   #pupilHud.hoops.aiming #courtLow{right:calc(var(--right) + 254px)}
 }
 @media(max-width:890px) and (min-height:571px){
   #pupilHud.hoops.aiming #courtCue{top:calc(var(--top) + 94px);bottom:auto;max-width:93vw;padding:6px 10px}
   #courtPower{bottom:auto;top:calc(var(--top) + 138px);padding:9px 12px}
   #pupilHud.hoops.aiming #pupilToast{top:calc(var(--top) + 185px)}
 }
 @media(min-width:891px) and (min-height:571px){
   #pupilHud.hoops.aiming #courtCue{top:calc(var(--top) + 6px);bottom:auto}
   #courtPower{bottom:auto;top:calc(var(--top) + 54px);width:285px}
   #pupilHud.hoops.aiming #pupilToast{left:var(--left);top:calc(var(--top) + 103px);transform:none}
 }
 @media(min-width:670px) and (max-height:570px){
   #pupilHud.hoops #courtCue{top:calc(var(--top) + 4px);bottom:auto;max-width:36vw}
   #courtHud #courtPower{left:28%;width:min(200px,25vw)}
 }
 @media(max-width:360px) and (min-height:571px){
   #courtHands{bottom:51px}
   #courtPower{top:calc(var(--top) + 153px)}
 }
 @media(max-width:669px) and (max-height:570px){
   #courtHud #courtPower{left:36%;width:26vw}
   #courtPower span{display:none}
   #courtHud #courtLow{bottom:calc(var(--bot) + 150px)}
   #pupilHud.hoops.aiming #pupilTouch .line{margin-right:105px}
   #pupilHud.hoops.aiming #courtCue{top:calc(var(--top) + 52px);max-width:55vw}
 }
 `;
 document.head.appendChild(css);
 const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M5 5l14 14M5 19L19 5M2 11c5 1 10-4 9-9m11 11c-5-1-10 4-9 9"/></svg>';
 const launch=document.createElement('button'),panel=document.createElement('div');
 launch.id='courtStart';launch.hidden=panel.hidden=true;launch.innerHTML=icon+'打篮球';
 panel.id='courtHud';host.append(launch,panel);
 panel.innerHTML=`
 <div id="courtBar">
  <div id="courtSheet" class="glass">`+icon+`
   <div class="who"><label id="courtName">一中篮球场</label><strong id="courtWho"></strong></div>
   <div><label>命中 / 出手</label><b id="courtScore"></b></div><div><label>抢断</label><b id="courtSteals"></b></div>
  </div>
  <div id="courtActions" class="paper">
   <button id="courtDefense" aria-pressed="false">加防守</button>
   <button id="courtReset" title="无人控球时把球放回脚边">找球</button>
   <button id="courtExit">离场</button>
  </div>
 </div>
 <div id="courtCue" class="glass" role="status"><b></b><span></span></div>
 <button id="courtLow" aria-pressed="false" title="按住蹲下，松开起身（C 或 Ctrl）"><span>蹲下</span><kbd>C</kbd></button>
 <div id="courtReticle" aria-hidden="true" hidden><i></i><i></i><i></i><i></i></div>
 <div id="courtPower" class="glass" hidden role="meter" aria-label="投篮蓄力" aria-valuemin="0" aria-valuemax="100">
   <span>蓄力</span><div class="track"><i class="fill"></i><i class="zone"></i><i class="needle"></i></div><b>0%</b>
 </div>
 <div id="courtOps">
  <div id="courtHands" hidden>
   <button id="courtLeft" aria-label="左手运球，轻点一次，按住连续运球">左手</button>
   <button id="courtRight" aria-label="右手运球，轻点一次，按住连续运球">右手</button>
  </div>
  <button id="courtGuide" aria-pressed="false" title="切换辅助投篮曲线" hidden>辅助线</button>
  <button id="courtAlt"><span></span><kbd>G</kbd></button>
  <button id="courtFire"><span></span><kbd>F</kbd></button>
 </div>
 <div id="courtMarker" hidden><i></i> <span></span></div>`;
 const board=document.createElement('div');board.id='courtBoard';board.className='glass';board.hidden=true;panel.appendChild(board);
 let lastTable='';
 const $=id=>document.getElementById(id),txt=(e,t)=>{if(e.textContent!==t)e.textContent=t};
 for(const [id,cmd] of Object.entries({courtStart:'start',courtDefense:'defense',courtReset:'find',
     courtExit:'exit',courtAlt:'alt',courtGuide:'guide'}))$(id).onclick=()=>send(cmd);
 const fire=$('courtFire'),reticle=$('courtReticle'),power=$('courtPower'),guide=$('courtGuide');
 const fill=power.querySelector('.fill'),zone=power.querySelector('.zone'),needle=power.querySelector('.needle');
 const hands=$('courtHands'),left=$('courtLeft'),right=$('courtRight');
 const fingers=new Map();
 for(const [button,side] of [[left,-1],[right,1]]){
   button.onpointerdown=e=>{
     if(e.button!==0)return;
     e.preventDefault();button.setPointerCapture(e.pointerId);
     fingers.set(e.pointerId,side);send('handle',side);
   };
   button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
     if(!fingers.delete(e.pointerId))return;
     if(fingers.size)send('handle',Array.from(fingers.values()).at(-1));
     else send(e.type==='pointerup'?'handle':'cancelHand',0);
   };
   button.oncontextmenu=e=>e.preventDefault();
   button.onclick=e=>{if(!e.detail)send('bounce',side)};
 }
 let raised=false,chargePointer=null,consumed=false;
 // Pointer capture allows the thumb to slide off the button while charging.
 // A charge can also end by losing possession, cancelling or leaving the court.
 fire.onpointerdown=e=>{
   if(e.button!==0||chargePointer!==null)return;
   consumed=raised;
   if(!raised)return;
   e.preventDefault();chargePointer=e.pointerId;fire.setPointerCapture(chargePointer);
   send('charge');
 };
 fire.onpointerup=fire.onpointercancel=fire.onlostpointercapture=e=>{
   if(e.pointerId!==chargePointer)return;
   chargePointer=null;
   send(e.type==='pointerup'&&raised?'release':'abort');
 };
 fire.oncontextmenu=e=>e.preventDefault();
 fire.onclick=e=>{
   // A synthetic click normally follows pointerup, even after release hid the meter.
   if(raised||(consumed&&e.detail))return;
   send('fire');
 };
 const lowButton=$('courtLow');
 let lowPointer=null;
 function clearLow(){fingers.clear();lowPointer=chargePointer=null}
 lowButton.onpointerdown=e=>{
   if(e.button!==0||lowPointer!==null)return;
   e.preventDefault();lowPointer=e.pointerId;lowButton.setPointerCapture(lowPointer);
   send('crouch',true);
 };
 lowButton.onpointerup=lowButton.onpointercancel=lowButton.onlostpointercapture=e=>{
   if(e.pointerId!==lowPointer)return;
   lowPointer=null;send('crouch',false);
 };
 lowButton.oncontextmenu=e=>e.preventDefault();
 const balanceNode=document.createElement('div');
 balanceNode.id='courtBalance';balanceNode.hidden=true;
 balanceNode.innerHTML='<span></span><i><em></em></i>';
 // Sit immediately below the player's statistics, clear of the trajectory.
 $('courtSheet').appendChild(balanceNode);
 function balance(held,status,speed,crouched){
   if(lowButton.getAttribute('aria-pressed')!==String(crouched)){
     lowButton.setAttribute('aria-pressed',String(crouched));
     txt(lowButton.firstChild,crouched?'低姿':'蹲下');
   }
   panel.classList.toggle('holding',held);
   balanceNode.hidden=!held;if(!held)return;
   const stable=status==='set'||status==='stopped';
   balanceNode.dataset.step=status;
   balanceNode.dataset.moving=stable?'no':'yes';
   txt(balanceNode.firstChild,({set:'站稳',moving:'跑动',air:'腾空',braking:'急停中',stopped:'已急停'})[status]);
   balanceNode.lastChild.firstChild.style.transform='scaleX('+Math.max(0,Math.min(1,(1-speed)/.92))+')';
 }
 const unit=v=>Math.max(0,Math.min(1,v||0));
 function targeting(s){
   raised=!!s.aim;
   hands.hidden=!s.own||raised;
   if(hands.hidden)fingers.clear();
   left.classList.toggle('on',s.hand==='left');right.classList.toggle('on',s.hand==='right');
   reticle.hidden=power.hidden=guide.hidden=!raised;
   if(!raised){chargePointer=null;return}
   const spread=unit(s.spread),v=unit(s.power),target=s.ideal,w=unit(s.window);
   reticle.style.left=(s.reticle?.x??50)+'%';
   reticle.style.top=(s.reticle?.y??50)+'%';
   reticle.style.setProperty('--gap',(5+17*spread)+'px');
   reticle.classList.toggle('wide',spread>.01);
   guide.setAttribute('aria-pressed',String(!!s.guide));
   const pct=Math.round(v*100);
   power.dataset.value=v;power.dataset.ideal=target??'';power.dataset.window=w;
   power.dataset.charging=!!s.charging;
   power.dataset.ready=target!=null&&Math.abs(v-target)<=w;
   power.setAttribute('aria-valuenow',String(pct));
   txt(power.lastElementChild,pct+'%');
   fill.style.transform='scaleX('+v+')';needle.style.left=(v*100)+'%';
   zone.hidden=target==null;
   if(!zone.hidden){
     const start=unit(target-w);
     zone.style.left=(start*100)+'%';zone.style.width=((unit(target+w)-start)*100)+'%';
   }
 }
 function mode(available,active){
   launch.hidden=!available||active;panel.hidden=!active;
   host.classList.toggle('hoops',active);
   if(!active){host.classList.remove('aiming');raised=false;chargePointer=null}
 }
 const cue=$('courtCue'),marker=$('courtMarker'),alt=$('courtAlt');
 function update(s){
   host.classList.toggle('aiming',!!s.aim);
   txt($('courtName'),s.court);txt($('courtWho'),s.name);
   txt($('courtScore'),s.stats.made+' / '+s.stats.attempts);txt($('courtSteals'),String(s.stats.steals));
   const defense=$('courtDefense');
   defense.setAttribute('aria-pressed',String(s.count!=null?!!s.scores:s.defense));
   txt(defense,s.count!=null?'战绩 · '+s.count:(s.defense?'撤防守':'加防守'));
   board.hidden=!s.scores;
   if(s.scores&&lastTable!==JSON.stringify(s.scores)){
     lastTable=JSON.stringify(s.scores);board.replaceChildren();
     for(const row of [['场上同学','命中 / 投篮','抢断'],...s.scores]){
       const line=document.createElement('div');
       for(const v of row){const cell=document.createElement('span');cell.textContent=v;line.appendChild(cell)}
       board.appendChild(line);
     }
   }
   txt(fire.firstChild,s.fire);fire.classList.toggle('good',s.good);
   alt.hidden=!s.alt;txt(alt.firstChild,s.alt);txt(alt.lastChild,s.aim?'Esc':'G');
   txt(cue.firstChild,s.title);txt(cue.lastChild,s.tip);cue.classList.toggle('ok',s.good);
   targeting(s);
   marker.hidden=!s.marker;
   if(s.marker){
     marker.style.left=s.marker.left+'%';marker.style.top=s.marker.top+'%';
     txt(marker.firstElementChild,s.marker.symbol);txt(marker.lastElementChild,s.marker.label);
   }
 }
 return {mode,update,balance,clearLow};
}
;
