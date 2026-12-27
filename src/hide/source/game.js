// The same fixed-rule simulation runs in solo and in the room. Distances are
// in campus units (~1.75 units/metre). No client specifies a victim or score.
function hideZone(x,z){
  if(z>48 || x>51)return x>76?'南园假山':x>45?'南园石径':'藤架花廊';
  return z>32?'球场南路':(x<-16?'西球场':x>16?'东球场':'篮球场中场');
}
function createGame({mode='bc',names=[],seeker=0,practice=false,random=Math.random}={}){
  if(!['bc','b','c'].includes(mode))throw Error('未知玩法');
  const choose=list=>list[Math.floor(random()*list.length)], rand=(a,b)=>a+(b-a)*random();
  const {hypot,sin,cos,atan2}=Math, dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
  const props=['ball','pot','bin'], kinds={ball:'篮球',pot:'花盆',bin:'回收桶',student:'学生'};
  const HIDE=practice?12:40, SEEK=practice?120:240;
  // Analytic flight in campus units. The ball returns with 45% of its initial
  // speed. Keeping the takeoff time avoids a frame-dependent second impulse.
  const gravity=17.2,flight=.64,rebound=flight*.45;
  function land(p){p.takeoff=null;p.air=0}
  function updateJump(p){
    if(p.takeoff===null)return;
    let elapsed=t-p.takeoff,duration=flight;
    if(elapsed>=flight-1e-8){
      if(p.kind!=='ball'||elapsed>=flight+rebound-1e-8)return land(p);
      elapsed=Math.max(0,elapsed-flight);duration=rebound;
    }
    p.air=.5*gravity*elapsed*(duration-elapsed);
  }
  let phase='hide', t=0, left=HIDE, tickID=0, note='',noteUntil=0, pingAt=30, noise=[],winner='';
  const players=[],extras=[],objects=[];
  const routes=[
    [-39,-21],[-43,17],[-31,23],[-18,-22],[-18,16],[-11,23],[0,-11],[7,9],
    [16,-16],[20,23],[35,-22],[36,13],[46,19],[47,-16],[-13,41],[18,43],
    [34,42],[47,42],[2,67],[16,68],[34,68],[50,68],[68,67],[93,61],[104,63]
  ].map(p=>arena.snap(...p));
  const schoolmates=['小周','小雨','阿林','小叶','小余','阿杰','小童'];
  function unit(x,z,kind){
    [x,z]=arena.snap(x,z);
    return {x,z,kind,h:choose([0,Math.PI]),style:Math.floor(rand(0,7)),speed:0,
      route:[],pause:0,wait:0,sprint:0,cool:0,change:0,hush:0,follow:false,
      takeoff:null,air:0,steps:0,notice:'',until:0,whistles:0,catches:0,misses:0,
      moveX:0,moveZ:0,brain:0,stuck:0,checked:new Map()};
  }
  for(let id=0;id<7;id++){
    const it=id===seeker, a=(id-seeker+7)%7*Math.PI/3;
    const p=unit(it?0:sin(a)*5.8,it?0:cos(a)*5.8,!it&&mode==='b'?choose(props):'student');
    Object.assign(p,{id,bot:!names[id],name:names[id]||schoolmates[id]+' · 电脑',
      role:it?'seek':'hide',h:it?0:a,caught:it?0:null,who:-1});
    players.push(p);
  }
  // Same models, walking controller and anonymous wire representation for decoys and humans.
  if(mode!=='b') for(let i=0;i<21;i++){
    const [x,z]=routes[i];const e=unit(x+rand(-2,2),z+rand(-2,2),'student');
    e.follow=true;e.pause=rand(0,2);extras.push(e);
  }
  if(mode!=='c'){
    const placements={
      ball:[[-35,23],[1,21],[38,23],[-12,-9],[30,-14],[19,12],[-37,-18],[34,24],[28,-13],[-2,22],[-22,7],[48,1]],
      pot:[[-46,29],[46,29],[19,33],[-19,33],[-46,-28],[47,-28],[3,65],[41,67],[70,65],[106,61],[5,43],[45,45]],
      bin:[[-48,-11],[49,14],[-29,30],[13,30],[30,-30],[-14,-30],[19,41],[48,43],[11,65],[78,67],[96,60]]
    };
    for(const k of props)for(const [x,z] of placements[k]){
      const p=unit(x+rand(-.85,.85),z+rand(-.75,.75),k);
      if(objects.every(q=>dist(p,q)>1.3))objects.push(p);
    }
  }
  const all=[...players,...extras,...objects];
  for(let i=all.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));[all[i],all[j]]=[all[j],all[i]];
  }
  all.forEach((q,i)=>q.key=i);
  const hiding=()=>players.filter(p=>p.role==='hide');
  const info=(p,msg,s=2)=>{p.notice=msg;p.until=t+s};
  const announce=(msg,s=3)=>{note=msg;noteUntil=t+s};
  function sound(p){
    noise.push({x:p.x,z:p.z,at:t,id:++tickID});
  }
  function finish(){
    const last=hiding();winner=last.length?'hide':'seek';phase='end';
    for(const p of players){land(p);p.speed=0;p.route=[]}
  }
  function closest(p){
    let d=3.51, selected=null;
    if(p.role!=='seek'||phase!=='seek'||p.wait>0)return null;
    for(const q of all){
      if(q.role==='seek'||q.role==='turn')continue;
      const r=dist(p,q);
      if(r<d && arena.sight(p.x,p.z,q.x,q.z,2.1,q.air+(q.kind==='ball'?.34:1.25))
        && arena.clear(p.x,p.z,q.x,q.z)){d=r;selected=q}
    }
    return selected;
  }
  function tag(p){
    const q=closest(p);
    if(!q){info(p,'再靠近些，看到脚下的白圈再抓',1.1);return}
    if(q.role!=='hide'){
      p.wait=2.5;p.misses++;p.sprint=0;p.checked.set(q.key,t+55);
      info(p,'认错了！这是普通'+kinds[q.kind]+'，罚站 2.5 秒',2.5);return;
    }
    land(q);q.role='turn';q.wait=5;q.kind='student';q.follow=false;q.route=[];
    q.caught=SEEK-left;q.who=p.id;q.moveX=q.moveZ=q.sprint=q.speed=0;
    q.notice='';p.catches++;p.wait=.6;
    const n=hiding().length;
    announce(p.name+' 抓到了 '+q.name+(n===1?'　只剩最后一人！':'　还剩 '+n+' 人'));
    if(!n)finish();
    else if(n===1){const last=hiding()[0];last.cool=0;info(last,'最后一人！冲刺已恢复',3)}
  }
  function change(p,kind){
    if(p.kind===kind)return true;
    if(p.change>0){info(p,'变身还要等 '+Math.ceil(p.change)+' 秒',1);return false}
    if((kind==='student'&&mode==='b')||(props.includes(kind)&&mode==='c'))return false;
    land(p);p.kind=kind;p.change=4;p.follow=false;p.route=[];p.speed=0;
    if(kind!=='student')p.h=Math.round(p.h/Math.PI)*Math.PI;
    info(p,'已变成'+kinds[kind]+(kind==='student'?'':'，停下更像真的'));
    return true;
  }
  function control(p,act){
    if(p.wait>0 || phase==='end' || (p.role==='seek'&&phase==='hide'))return;
    if(act==='dash' && p.cool<=0){
      p.cool=9;p.sprint=2.2;p.follow=false;p.route=[];return;
    }
    if(p.role==='seek'){
      if(act==='catch')tag(p);
      return;
    }
    if(act==='jump'){
      if(p.role==='hide'&&props.includes(p.kind)&&p.takeoff===null)p.takeoff=t;
      return;
    }
    if(act==='whistle'&&p.hush<=0){
      p.hush=7;p.whistles++;sound(p);info(p,'你吹了一声口哨，附近的人能听见');return;
    }
    if(act==='follow' && mode!=='b'){
      if(!change(p,'student'))return;
      p.follow=!p.follow;p.route=[];p.pause=0;p.sprint=0;
      info(p,p.follow?'跟着同学走，移动就能接管':'已停止跟走');
      if(p.follow){
        let q=extras.slice().sort((a,b)=>dist(a,p)-dist(b,p))[0];
        if(q){const goal=q.route.at(-1)||[q.x,q.z];p.route=arena.path(p.x,p.z,...goal)}
      }
    }else if(act==='stop'){p.follow=false;p.route=[]}
    else if(act==='student'||props.includes(act))change(p,act);
  }
  function input(id,{x=0,z=0,act}){
    const p=players[id];
    if(!p ||p.bot||phase==='end'||!Number.isFinite(x)||!Number.isFinite(z))return;
    const scale=Math.max(1,hypot(x,z));p.moveX=x/scale;p.moveZ=z/scale;
    if((x||z)&&p.follow){p.follow=false;p.route=[]}
    if(act)control(p,act);
  }
  function bot(id,on){
    const p=players[id]; if(!p)return;
    p.autoAfter=on?t+3:0;
    p.bot=on;p.route=[];p.brain=0;p.follow=false;p.moveX=p.moveZ=0;p.goal=null;
  }
  function newWalk(p){
    const local=routes.filter(q=>hypot(q[0]-p.x,q[1]-p.z)<42 && hypot(q[0]-p.x,q[1]-p.z)>8);
    const q=choose(local.length&&random()<.84?local:routes);
    p.route=arena.path(p.x,p.z,...q);
    if(!p.route.length)p.pause=.6;
  }
  function hideAI(p){
    if(p.follow)return;
    if(!p.goal){
      const blend=mode==='c'||(mode==='bc'&&p.id%2===0);
      if(blend){if(p.kind==='student'||change(p,'student'))p.follow=true;return}
      const q=choose(objects);
      p.goal=arena.snap(q.x+rand(-3.7,3.7),q.z+rand(-3.7,3.7));
      p.route=arena.path(p.x,p.z,...p.goal);p.prop=q.kind;
    }
    if(!p.route.length && p.kind!==p.prop)change(p,p.prop);
    if(phase==='seek' && p.kind==='student' && p.route.length && mode==='bc')change(p,p.prop);
  }
  // Seekers inspect visible suspects. They do not read the role of a suspect to
  // decide whether to approach it. A moving flowerpot is much more suspicious.
  function searchAI(p,dt){
    p.brain-=dt;if(p.brain>0)return;
    // In student-only mode avoid letting a swarm of bots systematically
    // check every pupil in the first minute.
    const observing=mode==='c'&&left>60;
    p.brain=observing?rand(1.45,2.7):rand(.55,1.25);
    const inReach=closest(p);
    if(inReach && !(p.checked.get(inReach.key)>t)){
      if(observing && inReach.speed<4 && random()<.39){
        p.checked.set(inReach.key,t+rand(20,42));p.focus=null;
      }else{tag(p);return}
    }
    const clue=noise.filter(q=>dist(p,q)<60).sort((a,b)=>dist(a,p)-dist(b,p))[0];
    let q=p.focus;
    if(q && (q.role==='seek'||q.role==='turn'||p.checked.get(q.key)>t||t>p.focusUntil))q=null;
    if(!q){
      const visible=all.filter(a=>a.role!=='seek'&&a.role!=='turn'&&dist(p,a)<36&&
        !(p.checked.get(a.key)>t) && arena.sight(p.x,p.z,a.x,a.z));
      const suspicion=a=>dist(p,a)-(a.speed>4||a.air>0||a.kind!=='student'&&a.speed>0?32:0);
      q=visible.sort((a,b)=>suspicion(a)-suspicion(b))[0];
      p.focusUntil=t+6;
    }
    p.focus=q;
    if(clue && (t-p.lastPing>2 || !p.lastPing)){
      p.lastPing=t;p.route=arena.path(p.x,p.z,clue.x,clue.z);p.focus=null;return;
    }
    if(q && arena.sight(p.x,p.z,q.x,q.z)){
      p.route=arena.path(p.x,p.z,q.x,q.z);
      if(!p.route.length){p.checked.set(q.key,t+6);p.focus=null}
    }else if(!p.route.length)newWalk(p);
  }
  function step(p,dt){
    let dx=p.moveX,dz=p.moveZ, speed=p.role==='seek'?7.9:6.8;
    if(p.follow||p.bot){
      if(!p.route.length && p.follow && p.pause<=0)newWalk(p);
      if(!p.route.length){p.speed=0;return}
      const q=p.route[0];dx=q[0]-p.x;dz=q[1]-p.z;
      if(p.follow)speed=2.93;
      speed=Math.min(speed,hypot(dx,dz)/dt);
    }else if(p.role==='hide'&&p.kind==='student')speed=2.93;
    if(p.sprint>0)speed=p.role==='seek'?10.7:10;
    const len=hypot(dx,dz);
    if(len<.001){p.speed=0;if(p.route.length)p.route.shift();return}
    const d=(p.route.length?1:Math.min(1,len))*speed*dt;
    const [x,z]=arena.move(p.x,p.z,dx/len*d,dz/len*d);
    const moved=hypot(x-p.x,z-p.z);
    p.x=x;p.z=z;p.steps+=moved;p.speed=moved/dt;
    if(p.kind==='student')p.h=atan2(dx,dz);
    if(p.route.length){
      p.stuck=moved<.01?p.stuck+dt:0;
      if(p.stuck>.55){p.route=[];p.stuck=0;p.goal=null}
      else if(hypot(x-p.route[0][0],z-p.route[0][1])<.095)p.route.shift();
      if(!p.route.length&&p.follow)p.pause=rand(.35,2.5);
    }
  }
  function update(dt){
    t+=dt;left-=dt;
    if(phase==='hide'&&left<1e-6){
      phase='seek';left=SEEK;noise=[];announce('开找！戴红帽的是抓人方');
    }else if(phase==='seek' && left<1e-6){left=0;finish();return}
    noise=noise.filter(q=>t-q.at<1.65);
    if(phase==='seek'&&left<=pingAt+1e-7){
      hiding().forEach(sound);pingAt-=10;announce('广播提醒 · 留意口哨方向',2);
    }
    for(const p of players)updateJump(p);
    for(const p of extras){p.pause-=dt;step(p,dt)}
    for(const p of players){
      for(const key of ['pause','cool','sprint','hush','wait','change'])p[key]=p[key]-dt<1e-7?0:p[key]-dt;
      if(p.role==='turn' && p.wait<=0){p.role='seek';p.cool=0;p.goal=null;info(p,'戴上红帽，一起找同学！')}
      if(p.wait>0 || (p.role==='seek'&&phase==='hide')){p.speed=0;continue}
      if(p.bot&&p.autoAfter>t){p.speed=0;continue}
      if(p.bot){
        if(p.role==='seek')searchAI(p,dt);
        else hideAI(p);
      }
      if(phase==='end')break;
      if(p.wait<=0)step(p,dt);
    }
  }
  function tick(dt){
    if(!Number.isFinite(dt)||dt<=0)return;
    while(dt>1e-8&&phase!=='end'){const step=Math.min(dt,.05);update(step);dt-=step}
  }
  const round=n=>Math.round(n*100)/100;
  function view(id){
    const p=players[id],blind=phase==='hide'&&p.role==='seek';
    const rest=hiding();
    const me={key:p.key,role:p.role,kind:p.kind,follow:p.follow,jumping:p.takeoff!==null,
      wait:round(p.wait),cool:round(p.cool),sprint:round(p.sprint),hush:round(p.hush),change:round(p.change),
      count:p.catches,target:closest(p)?.key??null,zone:hideZone(p.x,p.z)};
    const actors=blind?[]:all.filter(q=>dist(p,q)<90).map(q=>[
      q.key,round(q.x),round(q.z),round(q.h),round(q.speed),q.kind,q.style,q.role==='seek'?1:q.role==='turn'?2:0,round(q.air)
    ]);
    const cues=blind?[]:noise.filter(q=>dist(p,q)<(phase==='seek'&&left<=30+1e-7?220:65))
      .map(q=>[q.id,round(atan2(q.x-p.x,q.z-p.z))]);
    const hint=phase==='seek'&&left<=60+1e-7?[...new Set(rest.map(q=>hideZone(q.x,q.z)))].join('、'):'';
    const scores=phase==='end'?players.map(q=>({name:q.name,first:q.id===seeker,
      alive:q.role==='hide',survived:Math.round(q.caught??SEEK),caughtBy:players[q.who]?.name,
      catches:q.catches,misses:q.misses,whistles:q.whistles,meters:Math.round(q.steps/1.75)})):null;
    return {phase,mode,me,actors,cues,hint,blind,left:Math.max(0,Math.ceil(left-1e-7)),remaining:rest.length,
      message:p.until>t?p.notice:t<noteUntil?note:'',winner,scores};
  }
  return {input,tick,view,bot};
}
