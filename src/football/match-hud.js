function makeMatchHud(onAction){
 const hud=el('pupilHud'),root=document.createElement('div');
 root.id='footballMode';hud.appendChild(root);
 root.innerHTML=`<style>
 #pupilHud.inMatch>:not(#footballMode):not(#pupilTouch){display:none!important}
 #footballMode{position:absolute;inset:0;pointer-events:none;--lime:#e8ff74;--panel:rgba(9,39,35,.93);font:600 14px/1.4 "Microsoft YaHei UI",sans-serif;color:#fffef3;font-variant-numeric:tabular-nums}
 #footballMode button{color:inherit;background:var(--panel);font-size:13px;border:1px solid #ffffff36;box-shadow:0 3px 12px #05261e26;touch-action:manipulation}
 #footballMode button:hover{background:#285c50}
 #footballMode button.accent{background:var(--lime);color:#17352b}
 #footballMode button:active{filter:brightness(.8)}
 #footballMode .glass{background:var(--panel);border:1px solid #fff3;box-shadow:0 6px 24px #04191336;border-radius:15px}
 #matchInvite,#matchOverlay{position:absolute;left:50%;transform:translate(-50%,-50%);width:min(338px,92vw);text-align:center;padding:18px;pointer-events:auto;top:45%}
 #matchInvite{z-index:5}#matchInvite b,#matchOverlay b{font-size:20px}
 #footballMode small{display:block;font-size:12px;color:#c2dbce;margin:4px 0 13px}
 #footballMode kbd{font:600 12px Arial,sans-serif;opacity:.82}#footballMode .buttons{display:flex;gap:7px;justify-content:center}
 #matchScore,#matchMenu,#matchPlayer,#matchKeys,#matchMap,#matchCall{position:absolute}
 #matchScore{display:flex;top:var(--top);left:var(--left);align-items:center;overflow:hidden;border-radius:12px}
 #matchScore span{padding:9px 11px;white-space:nowrap}
 #matchScore .red{background:linear-gradient(105deg,#253f78 45%,#ae2543 46%)}
 #matchScore .white{background:#fffdf1;color:#153b30}
 #matchScore strong{min-width:65px;text-align:center;font:700 19px Arial}
 #matchScore time{padding:0 12px;color:var(--lime);font-size:13px}
 #matchMenu{right:var(--right);top:var(--top)}
 #matchCall{left:50%;transform:translateX(-50%);top:calc(var(--top) + 54px);padding:7px 14px;white-space:nowrap;color:var(--lime)}
 #matchPlayer{left:var(--left);bottom:var(--bot);width:205px;padding:10px 13px}
 #matchPlayer div{display:flex;justify-content:space-between;align-items:center}
 #matchPlayer span{color:var(--lime);font-size:12px}
 #matchPlayer i{display:block;height:6px;border-radius:4px;background:#fff3;margin-top:7px;overflow:hidden}
 #matchPlayer em{display:block;height:100%;background:var(--lime);transform-origin:left}
 #matchPlayer small{margin:6px 0 0}
 #matchMap{left:50%;transform:translateX(-50%);bottom:var(--bot);width:162px;height:102px;border-radius:10px;background:#0b302bbd}
 #matchKeys{bottom:var(--bot);right:var(--right);display:grid;grid-template-columns:repeat(2,auto);gap:6px}
 #matchKeys button{min-width:88px;min-height:41px}
 #matchKeys button:disabled{opacity:.52;cursor:default}
 #matchKeys button:nth-child(2){background:#e8ff74;color:#14392e}
 #pupilHud.inMatch #pupilJump{display:none}
 #pupilHud.inMatch #pupilTouch{bottom:calc(var(--bot) + 78px);right:calc(var(--right) + 152px)}
 #pupilHud.inMatch #pupilRun{margin:0;background:#183f38;color:#fff}
 #matchOverlay{top:48%;z-index:4}
 #matchOverlay small{line-height:1.9}
 @media(pointer:coarse),(max-width:760px){
  #matchKeys{bottom:calc(var(--bot) + 73px);gap:5px}
  #matchKeys button{min-width:64px;padding:0 8px;min-height:46px;border-radius:20px}
  #matchKeys button kbd{display:none}
  #matchPlayer{width:175px;padding:8px 10px;font-size:12px}
  #matchMap{left:auto;right:var(--right);transform:none;width:107px;height:65px}
  #matchScore span{padding:8px 7px;font-size:12px}
  #matchScore strong{font-size:16px;min-width:50px}
  #matchScore time{font-size:11px;padding:0 7px}
  #matchMenu button{font-size:12px;min-height:33px;padding:0 9px}
  #matchMenu{gap:4px!important}
  #matchCall{top:calc(var(--top) + 42px);font-size:12px}
  #pupilHud.inMatch #pupilStick{width:92px;height:92px}
  #pupilHud.inMatch #pupilRun{width:51px;height:51px;font-size:12px}
 }
 @media(max-width:385px){#matchScore time{position:fixed;top:calc(var(--top) + 40px);left:var(--left);background:var(--panel);border-radius:6px}#matchCall{top:calc(var(--top) + 65px)}}
 @media(max-height:500px){#matchInvite{padding:11px;top:44%}#matchOverlay{padding:12px}#matchOverlay small{margin:3px 0 7px}}
 </style>
 <div class="glass" id="matchInvite" hidden role="dialog" aria-label="足球比赛">
  <b>进入足球模式？</b><small>11 对 11　·　随机分队　·　每半场 90 秒</small>
  <div class="buttons"><button data-do="decline">继续漫游</button><button class="accent" data-do="join">上场踢球 ↵</button></div>
 </div>
 <div id="matchLive" hidden>
  <div class="glass" id="matchScore"><span class="red">红蓝</span><strong></strong><span class="white">白衣</span><time></time></div>
  <div class="buttons" id="matchMenu"><button data-do="pause">暂停</button><button data-do="leave">离场</button></div>
  <div id="matchCall" class="glass" role="status"></div>
  <div id="matchPlayer" class="glass"><div><b></b><span></span></div><i><em></em></i><small></small></div>
  <canvas id="matchMap" width="324" height="204" aria-label="球员位置图，进攻方向向上"></canvas>
  <div id="matchKeys"><button data-do="pass"><span>短传</span><kbd> X</kbd></button><button data-do="shoot">射门<kbd> F</kbd></button><button data-do="through">直塞<kbd> C</kbd></button><button data-do="switch">切人<kbd> Tab</kbd></button></div>
  <div id="matchOverlay" class="glass" hidden><b></b><small></small><div class="buttons"><button data-do="leave">返回校园</button><button class="accent" data-do="resume"></button></div></div>
 </div>`;
 const invite=el('matchInvite'),live=el('matchLive'),panel=el('matchOverlay'),map=el('matchMap');
 const ctx=map.getContext('2d'),score=el('matchScore'),info=el('matchPlayer');
 for(const b of root.querySelectorAll('[data-do]'))b.onclick=()=>onAction(b.dataset.do);
 function show(on){
   invite.hidden=true;live.hidden=!on;hud.classList.toggle('inMatch',on);
 }
 function radar(m,f){
   const d=m.direction(m.user),x=p=>162+149*d*p.z/f.width,y=p=>102-91*d*p.x/f.length;
   ctx.clearRect(0,0,324,204);ctx.strokeStyle='#cceddd88';ctx.lineWidth=2;
   ctx.strokeRect(13,11,298,182);ctx.beginPath();ctx.moveTo(13,102);ctx.lineTo(311,102);ctx.stroke();
   ctx.beginPath();ctx.arc(162,102,25,0,Math.PI*2);ctx.stroke();
   for(const top of [11,157])ctx.strokeRect(91,top,142,36);
   for(const p of m.players){
     ctx.beginPath();ctx.arc(x(p),y(p),p===m.control?8:5,0,Math.PI*2);
     ctx.fillStyle=p===m.control?'#e8ff74':p.team===1?'#ff6077':'#fbfaff';ctx.fill();
     ctx.strokeStyle='#112823';ctx.stroke();
   }
   ctx.beginPath();ctx.arc(x(m.ball),y(m.ball),5,0,Math.PI*2);ctx.fillStyle='#ffaf34';ctx.fill();ctx.stroke();
 }
 function render(m,f){
   const p=m.control,ours=m.owner?.team===m.user,own=m.owner===p;
   const t=Math.ceil(m.halfTime-m.time),two=n=>String(n).padStart(2,'0');
   score.querySelector('strong').textContent=m.score.join(' – ');
   score.querySelector('time').textContent=(m.half===1?'上':'下')+' '+two(Math.floor(t/60))+':'+two(t%60);
   info.querySelector('b').textContent=m.label(m.user)+' · '+jerseyNos[m.user-1][p.i]+' 号';
   info.querySelector('span').textContent='体力 '+p.energy.toFixed(1);
   const bar=info.querySelector('em');bar.style.transform='scaleX('+p.energy/10+')';bar.style.background=p.energy<3?'#ff9468':'';
   const opp=m.players.filter(q=>q.team!==m.user).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
   const near=Math.hypot(opp.x-p.x,opp.z-p.z)<4.8;
   info.querySelector('small').textContent=roles[p.i]+'　'+(near?'对手体力 '+opp.energy.toFixed(1):own?'控球 · 向前进攻 ↑':ours?'队友控球':'向上进攻 ↑');
   const call=el('matchCall');
   call.textContent=m.waiting?m.label(m.user)+'开球 · 移动或短传开始':m.noticeTime?m.notice:'';
   call.hidden=!call.textContent||m.over||m.paused;
   el('matchKeys').querySelector('span').textContent=own?'短传':ours?'要球':'抢断';
   for(const key of ['shoot','through'])root.querySelector('[data-do="'+key+'"]').disabled=!own;
   root.querySelector('[data-do="pause"]').textContent=m.paused?'继续':'暂停';
   panel.hidden=!m.over&&!m.paused;
   if(!panel.hidden){
     const diff=m.score[m.user-1]-m.score[2-m.user];
     panel.querySelector('b').textContent=m.over?(diff===0?'平局':diff>0?'你赢了':'比赛结束')+' · '+m.score.join(' – '):'比赛暂停';
     panel.querySelector('small').innerHTML='WASD / 摇杆移动　Shift 加速<br>短传、要球或抢断 X　直塞 C　射门 F<br>Tab 切换队友　P 暂停　进攻方向 ↑';
     panel.querySelector('.accent').textContent=m.over?'再来一场':'继续比赛';
   }
   radar(m,f);
 }
 return {invite,show,render};
}
