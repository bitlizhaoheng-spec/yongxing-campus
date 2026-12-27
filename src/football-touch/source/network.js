// Runs in the football controller's scope. Practice keeps its original AI and physics.
const pitch=window.frameElement.pitchLink;
$('pitchExit').onclick=pitch.quit;
const safeName=i=>String(pitch.names[i]||'').replace(/[^一-鿿a-zA-Z0-9· _-]/g,'').trim().slice(0,10)||'同学'+(i+1);
if(!pitch.shared){
  names[0]=safeName(pitch.me);
  if(pitch.me)names[pitch.me]='同学1';
  // A dedicated free-kick spot without the opponent. R repeats the same shot.
  modes.shoot='射门练习';
  const selectMode=g.setMode,emit=g.emit;
  let goals=0,attempts=0;
  function tally(){
    $('places').querySelector('small').textContent='进球 '+goals+' / '+attempts;
  }
  g.setMode=mode=>{
    if(mode==='shoot'){
      g.start('south','shoot');goals=attempts=0;tally();
    }else{
      selectMode(mode);
      $('places').querySelector('small').textContent='永兴一中 · 2018';
    }
  };
  g.emit=(event,data)=>{
    emit(event,data);
    if(g.mode==='shoot'){
      if(event==='kick'&&data.kind==='shot'){attempts++;tally()}
      if(event==='goal'&&b.kind==='shot'){goals++;tally()}
    }
  };
  pitch.ready(()=>{},notify);
}else{
  let state=null,seq=-1,held=false,nextInput=0,lastInput='',lastKick=null,blendTime=0;
  const me=pitch.me, send=pitch.send;
  Object.assign(g,{selected:me,red:{id:-2,on:false},mode:'shared',ready:()=>true});
  const others=()=>players.filter(p=>p.on&&p.id!==me);
  const free={on:false};
  for(const p of players)Object.assign(p,{on:false,role:p.id===me?'player':'mate',plantX:0,plantZ:0});
  g.teammate=(x,y)=>{
    let best=Infinity,mate=free;
    for(const p of others()){
      let d=distance(p,b);
      if(x!=null){
        const a=toScreen(p),h=toScreen({...p,y:p.y+1.8});
        if(!a.visible||y<h.y-44||y>a.y+22||abs(x-a.x)>max(32,abs(h.y-a.y)*.37))continue;
        d=hypot(x-a.x,y-(h.y+a.y)/2);
      }
      if(d<best){best=d;mate=p}
    }
    return mate;
  };
  g.target=()=>{
    if(g.aim?.kind==='pass'){
      const m=players[g.aim.id];
      if(g.aim.mate&&m?.on)return m;
      // Same speed bonus as a server-side pass aimed at someone's feet.
      return others().find(p=>distance(p,g.aim)<.8)||null;
    }
    const m=g.teammate();
    return m.on?m:null;
  };
  g.trace=action=>{
    const q={...action.b},points=[],path=[],peers=others();
    const point=()=>({x:q.x,y:q.y,z:q.z});
    let travel=0,end='';
    path.push(point());
    for(let i=1;i<=660;i++){
      const old=point();
      let e=F.advance(q,F.flat,[]);
      travel+=distance(old,q);
      for(const p of peers){
        const pass=q.kind==='pass',reach=pass?.67:q.y<.62?.43:.32;
        if(q.y<(pass?.67:1.78)&&distance(q,p)<reach){
          e=pass?'receive':'block';if(pass)q.receiver=p.id;break;
        }
      }
      const stop=!q.vx&&!q.vz&&!q.vy||abs(q.x)>=34||abs(q.z)>=49;
      if(i%4===0||e||stop)path.push(point());
      if(e)points.push({...point(),event:e});
      if(['receive','block','goal'].includes(e)||stop||travel>55){end=e||'stop';break}
    }
    return {path,points,end,travel,receiver:q.receiver};
  };
  const guarded=()=>g.last>=0&&g.last!==me&&players[g.last]?.on&&distance(players[g.last],b)<1.08;
  g.guarded=guarded;
  g.close=()=>distance(player(),b)<=.98&&b.y<.54&&!guarded();
  function motion({forward=0,right=0,run=false}){
    const yaw=wrap(g.yaw),k=max(1,hypot(forward,right));
    return {dx:(right*cos(yaw)+forward*sin(yaw))/k,dz:(right*sin(yaw)-forward*cos(yaw))/k,run,yaw};
  }
  g.requestSpace=()=>{
    if(held)return;
    g.stopCharge();held=true;send('press',motion(input()));
  };
  g.releaseSpace=(m={})=>{
    if(held)send('release',motion(m));
    held=false;
    if(!m.forward&&!m.right){send('input',motion(m));lastInput=''}
  };
  g.begin=(kind,foot=g.foot)=>{
    if(g.charge||player().poke)return false;
    if(guarded()){notify('靠近球，按空格抢断',.8);return false}
    if(distance(player(),b)>1.66){g.emit('far');return false}
    g.foot=foot;g.charge={kind,start:g.time};return true;
  };
  g.release=kind=>{
    if(g.charge?.kind!==kind)return;
    const power=g.strength(),a=g.plan(kind,power);
    g.charge=null;held=false;lastKick=a;
    send('kick',{kind,foot:a.foot,power,angle:g.angle, bend:a.bend,mate:a.id,
      x:a.dest?.x??b.x+9*sin(a.a),z:a.dest?.z??b.z-9*cos(a.a),height:a.dest?.height??1.15});
  };
  function blend(t){
    for(const q of state.people){
      const p=players[q.id];
      p.x+=t*(q.x-p.x);p.z+=t*(q.z-p.z);
      p.head+=t*wrap(q.head-p.head);p.phase+=t*wrap(q.phase-p.phase);
    }
    for(const key of ['x','y','z'])b[key]+=t*(state.ball[key]-b[key]);
  }
  g.step=m=>{
    g.time+=F.dt;
    if(!state)return;
    if(blendTime>0){blend(min(1,F.dt/blendTime));blendTime-=F.dt}
    g.lateral=clamp(m.right,-1,1);
    if(g.charge&&distance(player(),b)>2.3)g.stopCharge();
    if(g.time>=nextInput){
      const move=motion(m),key=JSON.stringify(move);
      if(move.dx||move.dz||held||key!==lastInput){send('input',move);lastInput=key}
      nextInput=g.time+.075;
    }
    const dir=cos(g.yaw)<0?1:-1;
    g.goalPoint.z=dir*L;g.attack.z=dir;
  };
  function sync(next){
    const e=next.event,first=!state,restart=first||(e.seq!==seq&&e.kind==='reset');
    state=next;
    for(const p of players){
      const q=next.people.find(a=>a.id===p.id);
      if(!q){p.on=false;continue}
      names[p.id]=safeName(p.id);
      if(restart||!p.on||distance(p,q)>3)Object.assign(p,q);
      else{
        const {x,y,z,head,phase,...pose}=q;
        Object.assign(p,pose);
      }
      p.on=true;
    }
    const {x,y,z,...ball}=next.ball;
    Object.assign(b,ball);
    blendTime=.0625;
    if(restart||distance(b,next.ball)>4)blend(1);
    if(restart){
      g.yaw=next.owner===me?0:atan2(b.x-player().x,player().z-b.z);
      g.aim=cursor=null;held=false;g.stopCharge();anchor();
    }
    g.last=next.last;
    g.flight=(b.kind==='pass'||b.kind==='shot')&&hypot(b.vx,b.vy,b.vz)>.08;
    g.closeControl=player().trap>.4&&g.last===me;
    modes.shared=next.people.length+' 人同场';
    $('places').querySelector('small').textContent='进球 '+next.goals+'  ·  一中';
    if(!first&&e.seq!==seq){
      if(e.kind==='kick'){
        if(e.id===me&&lastKick)g.emit('kick',lastKick);
        else impact(b.kind==='pass'?195:141,.17,.2);
      }else if(e.kind==='receive')g.emit('receive',e.id);
      else if(e.kind==='reset')notify('已重新摆球',.9);
      else if(e.kind==='steal'){
        if(e.id===me)g.emit('steal');else notify(names[e.id]+' 抢到了球',.95);
      }else if(e.kind==='miss'){if(e.id===me)g.emit('miss')}
      else if(e.kind==='goal'){notify((names[e.id]||'')+' 进球了！',1.5,true);impact(390,.18,.1)}
      else g.emit(e.kind);
    }
    seq=e.seq;
  }
  g.start=()=>send('reset');
  function pitchHelp(){
    const list=state.people.map(p=>names[p.id]+(p.id===me?'（你）':'')).join('、');
    showModal('一起踢 · '+state.people.length+' 人在场',
      '<p>'+list+'</p><div class="keys">'+
      '<b>带球</b><span>WASD 移动，Shift 趟大步。按住空格踩停，左右晃肩，换方向再松开。</span>'+
      '<b>断球</b><span>等对方把球趟出，靠近点按空格抢断。抢空要等收脚。</span>'+
      '<b>传射</b><span>左键左脚，右键右脚。指向同学或空地传球，瞄准门框射门。按久力大，横移时带弧线。</span>'+
      '<b>X / F</b><span>传给离球最近的同学 / 射向镜头前方的球门。手机点场地选落点，再按传球或射门。</span>'+
      '<b>视角和线路</b><span>Q、E 或拖动中键转向，V 换视角，T 看球。L 开关预瞄线。青线传球，黄线射门，跑动会改变落点。</span>'+
      '<b>R 摆球</b><span>由 '+names[state.owner]+' 摆球。球停稳且附近无人时，大家都能摆球。</span></div>'+
      '<div class="row">'+button('foot',g.foot==='left'?'当前左脚':'当前右脚')+button('backCampus','回校园')+'</div>');
  }
  help=practice=places=roster=pitchHelp;
  for(const id of ['help','practice','places','roster'])$(id).onclick=pitchHelp;
  $('places').querySelector('b').textContent='一起踢';
  $('places').title=$('roster').title='同场同学与操作';
  $('keyboard').lastElementChild.innerHTML='<kbd>R</kbd>摆球';
  pitch.ready(sync,notify);
}
