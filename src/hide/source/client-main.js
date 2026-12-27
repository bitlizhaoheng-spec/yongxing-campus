function startHideAndSeek(){
  const $=id=>document.getElementById(id), stage=hideView();
  const campus=window.frameElement?.campusHide;
  const online=campus?campus.online:/^https?:$/.test(location.protocol)&&location.pathname.startsWith('/h/');
  const labels={bc:'双重伪装',b:'道具伪装',c:'混入人群'};
  const key='campus-hide:'+location.pathname, nickname='campus-hide-name';
  let me=null, room=null, stream=null, token='',solo=null,mode='bc',view=null,
    yaw=0,tilt=.39,last=performance.now(),tipTimer,controlMode='',isHost=false,
    canHear=true,audio,heard=0,lastSent=0,lost=false;
  const keys=new Set(),stick=[0,0], lastInput={x:0,z:0},q=[];
  let dragging=null,holding=null,pending=false;
  const set=(el,v)=>{if(el.textContent!==v)el.textContent=v};
  const show=(id,yes)=>$(id).hidden=!yes;
  const format=seconds=>String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  function remember(storage,k,v){try{if(v==null)storage.removeItem(k);else storage.setItem(k,v)}catch{}}
  function readKey(storage,k){try{return storage.getItem(k)||''}catch{return ''}}
  function toast(text,ms=2700){
    clearTimeout(tipTimer);set($('tip'),text);show('tip',true);
    tipTimer=setTimeout(()=>show('tip',false),ms);
  }
  function dialog(title,lines,confirm){
    set($('title'),title);$('copy').replaceChildren();
    for(const text of lines){const p=document.createElement('p');p.textContent=text;$('copy').appendChild(p)}
    show('confirm',!!confirm);$('confirm').onclick=()=>{$('info').close();confirm?.()};
    set($('close'),confirm?'继续游戏':'知道了');release();
    $('info').showModal();
  }
  $('close').onclick=()=>$('info').close();
  $('help').onclick=()=>dialog('课间怎么玩',[
    '1 人抓，6 人藏。联机先藏 40 秒，再找 4 分钟。练习局先藏 12 秒，再找 2 分钟。上课铃响还有人没被抓，躲藏方就赢。',
    '按 G 跟着学生走，自己移动就能接管。每次变身间隔 4 秒。变成篮球、花盆或回收桶后按空格或点「跳跃」，篮球落地会再弹一下。跳起来仍可能被抓。',
    '抓人方戴红帽。靠近到约 2 米，最近的可抓目标脚下会亮白圈，按 F 或点抓人。误抓罚站 2.5 秒。被抓的同学等 5 秒后也来抓人。',
    '看左上角地图，沿球场南边两个黄标去花廊和假山。最后一分钟广播区域，最后 30 秒每 10 秒响一次提示哨。屏幕箭头和哨声一起指示方向。',
    'WASD 移动，拖动屏幕或 Q / E 转向，Shift 冲刺，H 吹口哨。手机用左摇杆，右手拖动转向。'+(online?' 联机时查看规则不会暂停。':' 单人练习打开说明时暂停。')
  ]);
  $('multi').onclick=()=>dialog('和同学一起玩',[
    '房主在游戏文件夹里打开「启动局域网房间.cmd」，把窗口里显示的局域网地址发给同一 Wi-Fi 下的同学，自己用本机地址进入。',
    '每人用自己的手机或电脑填昵称入座。2 人就能开局，空缺由电脑补足，最多 7 人。首局随机选抓人者，之后轮换。开局后等结算回大厅才能加人。',
    '双击这个 HTML 打开的是单人练习。房间需要房主保持开服窗口开启，关闭窗口即结束联机。'
  ]);
  function wakeSound(){
    if(!canHear)return;
    try{audio=audio||new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
  }
  function sound(type,direction=0){
    if(!canHear||!audio||audio.state!=='running')return;
    const now=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
    const whistle=type==='whistle',len=whistle?.34:type==='bell'?1.18:.11;
    osc.type=whistle?'sine':'triangle';
    osc.frequency.setValueAtTime(whistle?1230:type==='bell'?784:398,now);
    if(whistle){
      osc.frequency.exponentialRampToValueAtTime(1740,now+.1);
      osc.frequency.exponentialRampToValueAtTime(1350,now+len);
    }
    gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(.078,now+.025);
    gain.gain.exponentialRampToValueAtTime(.0001,now+len);
    osc.connect(gain);
    if(audio.createStereoPanner){
      const pan=audio.createStereoPanner();pan.pan.value=-Math.sin(direction-yaw);gain.connect(pan).connect(audio.destination);
    }else gain.connect(audio.destination);
    osc.start();osc.stop(now+len+.01);
  }
  $('sound').onclick=()=>{
    canHear=!canHear;$('sound').firstElementChild.firstElementChild.setAttribute('href',canHear?'#i-sound':'#i-muted');
    wakeSound();sound('tick');toast(canHear?'声音已打开':'已静音，方向提示仍保留');
  };
  const modes=Array.from(document.querySelectorAll('[data-mode]'));
  function setMode(m){
    mode=m;
    for(const b of modes){
      b.setAttribute('aria-pressed',String(b.dataset.mode===mode));b.disabled=!!room&&!isHost;
    }
    set($('intro'),mode==='bc'?'躲进人群，或者变成球场边的一只篮球。':mode==='b'?'篮球、花盆、回收桶，哪一个在偷偷移动？':'穿上校服，跟着路过的同学一起走。');
  }
  modes.forEach(b=>b.onclick=()=>room?request('mode',{mode:b.dataset.mode}).catch(fail):setMode(b.dataset.mode));
  function lobby(){
    view=null;solo=null;heard=0;release();stage.lobby();
    for(const id of ['front','wash','location','tools'])show(id,true);
    for(const id of ['play','results','exit','blind'])show(id,false);
    show('personal',!room);show('waiting',!!room);show('online',online&&!room);
    show('choose',!online||!!room);show('solo',!online);
    set($('edition'),room?'七人联机':online?'同学邀请':'课间特别篇');
    if(campus){
      show('invite',false);set($('leave'),'回校园');
      set($('multi'),'回校园 ↗');$('multi').onclick=()=>campus.quit();
    }
    if(online&&!room)set($('intro'),'填上昵称入座，等房主开始游戏。');else setMode(room?.mode||mode);
  }
  function userName(){
    const name=$('name').value.trim().replace(/[<>&]/g,'').slice(0,10)||'同学'+Math.floor(100+Math.random()*900);
    $('name').value=name;remember(localStorage,nickname,name);return name;
  }
  function practice(role){
    wakeSound();const names=[userName()];
    solo=createGame({practice:true,mode,names,seeker:role==='seek'?0:1});
    applyView(solo.view(0),true);
  }
  $('hide').onclick=()=>practice('hide');$('seek').onclick=()=>practice('seek');
  $('skip').onclick=()=>{if(solo&&view?.blind){solo.tick(view.left);applyView(solo.view(0))}};
  async function request(route,extra={},seat=token){
    if(campus){
      if(!campus.send(route,extra))throw Error('房间连接中断，正在重连');
      return {ok:true};
    }
    const r=await fetch(route,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({token:seat,...extra}),signal:AbortSignal.timeout(5000)});
    const data=await r.json();if(!data.ok)throw Error(data.error);return data;
  }
  function fail(e){toast(e.message||'连接失败，请检查房间是否还开着')}
  function drop(forget=true){
    stream?.close();stream=null;room=null;me=null;token='';isHost=false;lost=false;
    if(forget)remember(sessionStorage,key,null);lobby();
  }
  async function leave(){
    if(campus){campus.quit();return}
    const old=token;drop();if(old)await request('leave',{},old).catch(fail);
  }
  $('leave').onclick=leave;
  $('exit').onclick=()=>dialog('离开本局？',[online?'你的位置将由电脑接手。等房主回到大厅后可以重新加入。':'本次练习进度将结束。'],online?leave:lobby);
  function refreshSeats(){
    const leader=campus?'队长':'房主';
    set($('how'),isHost?leader+'选择玩法':'本局玩法 · 由'+leader+'选择');
    const list=$('seats');list.replaceChildren();let n=0;
    room.seats.forEach((s,i)=>{
      const li=document.createElement('li');if(s?.online)n++;
      li.className=i===me?'me':s?.online?'':'empty';
      li.textContent=(i+1)+'　'+(s?s.name+(i===me?'（我）':'')+(i===room.host?' · '+leader:'')+(s.online?'':' · 离线'):'等同学');
      list.appendChild(li);
    });
    const enough=n>=(campus?1:2);
    set($('count'),'已到 '+n+' / 7　·　空位由电脑补齐');
    set($('start'),room.starting?'正在开局…':!isHost?'等'+leader+'开始':!enough?'还差一位同学':campus&&n===1?'单人练习':'开始游戏');
    $('start').disabled=!isHost||!enough||!!room.starting;
    if(campus)set($('intro'),room.error||(n===1?'等同学点「捉迷藏」加入，或先与电脑练习。':'开局后，其他同学需等下一局才能加入。'));
  }
  function onRoom(data){
    const was=room;room=data;me=data.id;isHost=room.host===me;lost=false;
    if(!data.game){
      if(was&&!view&&JSON.stringify(was)===JSON.stringify(data))return;
      if(!was||view)lobby();
      setMode(data.mode);refreshSeats();return;
    }
    applyView(data.game,!view||view.phase==='end'&&data.game.phase!=='end');
  }
  async function join(rejoin=''){
    wakeSound();$('join').disabled=true;
    try{
      const joined=await request('join',{name:userName()},rejoin);
      token=joined.token;me=joined.id;remember(sessionStorage,key,token);
      const connection=stream=new EventSource('events?token='+encodeURIComponent(token));
      connection.addEventListener('bye',()=>{if(connection===stream){drop();toast('座位已在其他页面打开或已释放')}});
      connection.onmessage=e=>{if(connection===stream)onRoom(JSON.parse(e.data))};
      connection.onerror=()=>{
        if(connection!==stream)return;
        // A browser can close the stream as it starts reloading this document.
        // Keep this tab's seat for the replacement page until explicit leave.
        if(connection.readyState===2){drop(false);toast('连接已关闭，请刷新重连');return}
        lost=true;release();toast('网络中断，正在尝试重连…',3200)
      };
    }catch(e){drop(!rejoin);fail(e)}finally{$('join').disabled=false}
  }
  $('join').onclick=()=>join();$('name').onkeydown=e=>{if(e.key==='Enter')online?join():practice('hide')};
  $('start').onclick=()=>{wakeSound();request('start',{mode}).catch(fail)};
  $('invite').onclick=async()=>{
    let url=location.href;
    if(['127.0.0.1','localhost'].includes(location.hostname)){
      let links=[];
      try{links=(await (await fetch('invite')).json()).links||[]}catch{}
      if(!links.length){
        dialog('邀请同学',['未找到局域网地址。连接同一 Wi-Fi 后，使用「启动局域网房间.cmd」开房。本机地址只在房主电脑上有效。']);return
      }
      if(links.length>1){
        dialog('选择同学能访问的网络',['这台电脑有多个网络，请复制当前 Wi-Fi 或以太网对应的链接，仅发给同学。']);
        for(const {adapter,url} of links){
          const line=document.createElement('p'),copy=document.createElement('button');
          copy.textContent='复制 · '+adapter;
          copy.onclick=async()=>{try{await navigator.clipboard.writeText(url);copy.textContent='已复制 · '+adapter}catch{copy.textContent='请选中下方链接复制'}};
          line.append(copy,document.createElement('br'),document.createTextNode(url));$('copy').appendChild(line);
        }
        return
      }
      url=links[0].url;
    }
    try{await navigator.clipboard.writeText(url);toast('已复制邀请链接，仅发给同学')}
    catch{dialog('复制以下链接',[url])}
  };
  $('again').onclick=()=>online?request('start').catch(fail):practice(view.scores[0].first?'hide':'seek');
  $('back').onclick=()=>online?(isHost?request('lobby').catch(fail):leave()):lobby();
  function results(v){
    show('tools',false);show('play',false);show('results',true);
    const rows=$('rows'),list=v.scores,alive=list.filter(p=>p.alive);
    set($('outcome'),v.winner==='seek'?'全员找到！抓人方获胜':'上课铃响！躲藏方获胜');
    const ace=list.reduce((a,b)=>a.catches>=b.catches?a:b);
    set($('high'),alive.length?'成功藏到最后 · '+alive.map(a=>a.name).join('、'):'找人高手 · '+ace.name+' 抓到了 '+ace.catches+' 人');
    rows.replaceChildren();
    list.forEach((p,id)=>{
      const tr=document.createElement('tr');if(id===(me??0))tr.className='self';
      for(const value of [p.name,p.first?'首抓':p.alive?'幸存':format(p.survived),p.catches,p.misses,p.meters+' m']){
        const td=document.createElement('td');td.textContent=value;tr.appendChild(td)
      }
      if(p.caughtBy)tr.title='被 '+p.caughtBy+' 抓到';rows.appendChild(tr)
    });
    show('again',!online||isHost);
    set($('again'),online?'轮换首抓再来':list[0].first?'换我来躲':'换我来抓');
    set($('back'),online?isHost?'回大厅':campus?'回校园':'离开房间':'返回首页');
  }
  const actions={
    ball:['篮球','1'],pot:['花盆','2'],bin:['回收桶','3'],student:['学生','4'],follow:['跟走','G'],
    dash:['冲刺','⇧'],jump:['跳跃','空格'],catch:['抓人','F'],whistle:['口哨','H']
  };
  function buttons(m){
    const prop=m.role==='hide'&&m.kind!=='student';
    const group=m.role+mode+prop;
    if(controlMode===group)return;
    controlMode=group;const host=$('actions');host.replaceChildren();
    const options=m.role==='turn'?[]:m.role==='seek'?['dash','catch']:[
      ...(mode!=='c'?['ball','pot','bin']:[]),...(mode==='bc'?['student']:[]),
      ...(mode!=='b'?['follow']:[]),'whistle','dash',...(prop?['jump']:[])];
    for(const act of options){
      const [text,k]=actions[act],b=document.createElement('button');b.dataset.act=act;
      b.innerHTML='<b>'+k+'</b><svg><use href="#i-'+act+'"/></svg><span>'+text+'</span><em hidden></em>';
      b.onclick=()=>send(act);host.appendChild(b);
    }
    set($('keys'),m.role==='turn'?'戴上红帽后，帮忙寻找其他同学':'WASD 移动　·　拖动或 Q / E 转向　·　Shift 冲刺　·　'+
      (m.role==='seek'?'靠近白圈按 F 或空格抓人':prop?'空格跳跃　·　1 / 2 / 3 变身':'G 跟着同学走，移动接管'));
  }
  function updateControls(m){
    buttons(m);
    for(const b of $('actions').children){
      if(b.dataset.act==='jump'){
        b.disabled=m.jumping;b.classList.toggle('sel',m.jumping);continue;
      }
      const act=b.dataset.act,sel=act===m.kind || act==='follow'&&m.follow ||
        act==='catch'&&m.target!==null || act==='dash'&&m.sprint>0;
      const wait=m.wait|| (act==='dash'?m.cool:act==='whistle'?m.hush:act==='catch'?0:
        act===m.kind||act==='follow'&&m.kind==='student'?0:m.change);
      const cd=b.lastElementChild;cd.hidden=!wait;
      if(wait)set(cd,Math.ceil(wait)+'s');
      b.disabled=wait>0;b.classList.toggle('sel',!!sel);
      if(act==='follow')set(b.querySelector('span'),m.follow?'停下':'跟走');
    }
  }
  function applyView(v,start=false){
    const prev=view,m=v.me;view=v;mode=v.mode;
    if(start){
      if($('info').open)$('info').close();
      release();yaw=0;tilt=.38;heard=0;controlMode='';
      for(const id of ['front','wash','location','results','tip'])show(id,false);
      for(const id of ['tools','exit','play'])show(id,true);
      if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
    }
    if(v.phase==='end'){
      if(prev?.phase!=='end'){release();sound('bell');if($('info').open)$('info').close()}
      if(prev?.phase!=='end'||$('again').hidden===isHost)results(v);
      return;
    }
    if(!start&&prev?.phase!==v.phase)sound('bell');
    else if(!start&&prev?.remaining!==v.remaining)sound('tick');
    show('blind',v.blind);
    if(v.blind){set($('seconds'),v.left);show('skip',!online);return}
    stage.apply(v.actors,m.key,m.target,start||prev?.blind);
    set($('role'),m.role==='turn'?'即将入队':m.role==='seek'?'抓人方':v.phase==='hide'?'快藏好':'躲藏方');
    set($('clock'),format(v.left));set($('total'),'还藏着 '+v.remaining+' 人');
    $('clock').style.color=v.left<=10?'#ffad8a':'';
    set($('zone'),m.zone);set($('region'),v.hint?'广播 · '+v.hint:'');
    set($('msg'),m.role==='turn'?'被发现了，'+Math.ceil(m.wait)+' 秒后加入抓人方':v.message||
      (v.phase==='hide'?'趁红帽闭眼，找地方藏好':m.target!==null?'白圈锁定 · 可以抓人':''));
    if(v.cues.length){
      const [id,direction]=v.cues[0];if(id>heard){heard=id;sound('whistle',direction)}
    }
    updateControls(m);
  }
  function mini(v){
    const ctx=$('mini').getContext('2d'),p=v.actors.find(a=>a[0]===v.me.key);if(!p)return;
    const X=x=>x+60,Z=z=>z+36;
    ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,178,118);
    ctx.beginPath();arena.outline.forEach(([x,z])=>ctx.lineTo(X(x),Z(z)));ctx.closePath();
    ctx.fillStyle='#427561';ctx.fill();ctx.strokeStyle='#b6cbb6';ctx.lineWidth=.9;ctx.stroke();
    ctx.fillStyle='#ad7154';ctx.fillRect(X(-50),Z(-30),100,62);
    for(let i=-1;i<2;i++){
      ctx.fillStyle='#397e6d';ctx.fillRect(X(33*i-14),Z(-28),28,56);
      ctx.strokeStyle='#d5dfb6';ctx.strokeRect(X(33*i-14),Z(-28),28,56);
      ctx.beginPath();ctx.arc(X(33*i),Z(0),4,0,Math.PI*2);ctx.stroke();
    }
    ctx.fillStyle='#fff1cd';ctx.font='bold 10px "Microsoft YaHei"';ctx.textAlign='center';
    ctx.fillText('球 场',58,27);ctx.fillText('花廊',86,102);ctx.fillText('假山',150,102);
    ctx.fillStyle='#ffd46b';for(const x of [-16,16])ctx.fillRect(X(x-4),Z(34),8,3);
    ctx.save();ctx.translate(X(p[1]),Z(p[2]));ctx.rotate(-yaw);
    ctx.beginPath();ctx.moveTo(0,9);ctx.lineTo(-5,-5);ctx.lineTo(0,-3);ctx.lineTo(5,-5);ctx.closePath();
    ctx.fillStyle='#ffda60';ctx.strokeStyle='#19372e';ctx.lineWidth=1.5;ctx.stroke();ctx.fill();ctx.restore();
    const arrows=['↑ 前方','↗ 右前','→ 右边','↘ 右后','↓ 后方','↙ 左后','← 左边','↖ 左前'];
    const heads=v.cues.map(([,dir])=>arrows[(Math.round((yaw-dir)*4/Math.PI)%8+8)%8]);
    set($('cue'),heads.length&&v.me.role==='seek'?'口哨声　'+[...new Set(heads)].join('　'):'');
  }
  function enabled(){return view&&!view.blind&&view.phase!=='end'&&!$('info').open&&!lost}
  function pad(){
    const k=(a,b)=>Number(keys.has(a)||keys.has(b));
    const f=k('KeyW','ArrowUp')-k('KeyS','ArrowDown')+stick[1],r=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft')+stick[0];
    const d=Math.max(1,Math.hypot(r,f));
    return [(f*Math.sin(yaw)-r*Math.cos(yaw))/d,(f*Math.cos(yaw)+r*Math.sin(yaw))/d];
  }
  async function drain(){
    if(pending||!stream||!q.length||lost)return;
    const current=stream;pending=true;
    try{while(q.length&&stream===current&&!lost){const move=q.shift();await request('input',move)}}
    catch(e){if(stream===current&&view?.phase!=='end'&&!lost)fail(e)}
    finally{pending=false;if(q.length&&stream!==current)drain()}
  }
  function send(act,forceStop=false){
    if(!forceStop&&!enabled())return;
    const [x,z]=forceStop?[0,0]:pad(),now=performance.now(),elapsed=now-lastSent;
    if(!act&&!forceStop && (!solo&&elapsed<50 ||
      Math.abs(x-lastInput.x)+Math.abs(z-lastInput.z)<.004 && (!x&&!z||elapsed<275)))return;
    lastInput.x=x;lastInput.z=z;lastSent=now;
    const move={x,z,act};
    if(solo)solo.input(0,move);
    else if(stream&&view&&view.phase!=='end'&&!lost){
      if(!act&&q.length&&!q.at(-1).act)q.pop();
      if(q.length<12)q.push(move);drain();
    }
  }
  function release(){
    keys.clear();stick.fill(0);dragging=holding=null;q.length=0;
    $('joy').firstChild.style.transform='';send(undefined,true);
  }
  const shortcuts={Digit1:'ball',Digit2:'pot',Digit3:'bin',Digit4:'student',KeyG:'follow',KeyH:'whistle',
    ShiftLeft:'dash',ShiftRight:'dash',KeyF:'catch'};
  addEventListener('keydown',e=>{
    if(!enabled()||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    if(e.code==='Escape'){$('exit').click();return}
    keys.add(e.code);
    const act=e.code==='Space'?(view.me.role==='seek'?'catch':'jump'):shortcuts[e.code];
    if(act){e.preventDefault();send(act)}
    if(e.code.startsWith('Arrow'))e.preventDefault();
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('blur',release);
  addEventListener('pagehide',()=>{const old=stream;stream=null;old?.close?.()});
  addEventListener('pageshow',e=>{if(e.persisted&&online)location.reload()});
  document.addEventListener('visibilitychange',()=>{release();last=performance.now()});
  const surface=$('view'),joystick=$('joy');
  surface.onpointerdown=e=>{
    if(!enabled())return;surface.setPointerCapture(e.pointerId);
    dragging={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  surface.onpointermove=e=>{
    if(dragging?.id!==e.pointerId)return;
    yaw-=(e.clientX-dragging.x)*.007;tilt=Math.max(.045,Math.min(.88,tilt+(e.clientY-dragging.y)*.004));
    dragging.x=e.clientX;dragging.y=e.clientY;
  };
  surface.onlostpointercapture=()=>dragging=null;
  function steer(e){
    if(holding!==e.pointerId)return;
    const b=joystick.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2;
    const d=Math.max(Math.hypot(dx,dy),b.width*.38);
    stick[0]=dx/d;stick[1]=-dy/d;
    joystick.firstChild.style.transform='translate('+stick[0]*32+'px,'+-stick[1]*32+'px)';
  }
  joystick.onpointerdown=e=>{if(enabled()){holding=e.pointerId;joystick.setPointerCapture(e.pointerId);steer(e)}};
  joystick.onpointermove=steer;
  joystick.onlostpointercapture=()=>{holding=null;stick.fill(0);joystick.firstChild.style.transform=''};
  let lastMini=0;
  function frame(now){
    const dt=Math.max(0,Math.min(.25,(now-last)/1000));last=now;
    if(enabled()){
      yaw+=dt*2.05*(Number(keys.has('KeyQ'))-Number(keys.has('KeyE')));
      send();
    }
    if(solo&&view.phase!=='end'&&!$('info').open&&!document.hidden){
      solo.tick(dt);applyView(solo.view(0));
    }
    if(!view || !view.blind&&view.phase!=='end'){
      if(view&&now-lastMini>60){mini(view);lastMini=now}
      stage.render(dt,yaw,tilt);
    }
    requestAnimationFrame(frame);
  }
  $('name').value=campus?.name||readKey(localStorage,nickname);
  lobby();stage.render(.04,0,.4,true);show('loading',false);
  if(campus){
    if(online)stream=campus;
    campus.ready(onRoom,fail);
    addEventListener('pointerdown',wakeSound,{once:true});
    addEventListener('keydown',wakeSound,{once:true});
  }else if(online){
    const restore=performance.getEntriesByType('navigation')[0]?.type==='reload'?readKey(sessionStorage,key):'';
    if(restore)join(restore);
  }
  requestAnimationFrame(frame);
}
startHideAndSeek();
