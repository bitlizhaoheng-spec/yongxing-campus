// node tools/test_basketball_game.cjs — no browser, renderer or third-party modules.
'use strict';
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const src = file => readFileSync(join(__dirname, '../src', file), 'utf8');
const context = vm.createContext({});
for (const file of ['basketball/physics.js', 'basketball/game.js','basketball/footwork.js'])
  vm.runInContext(src(file), context, {filename: file});
const phys = context.makeBasketballPhysics();
const {floor, radius, hoops} = phys;
const near = (x,y,eps=1e-7) => assert.ok(Math.abs(x-y)<eps, `${x} != ${y}`);
const finite = b => ['x','y','z'].every(k => Number.isFinite(b[k]));

// Use the actual roster proportions. Slot numbers intentionally repeat across groups.
const scales = src('actors/controls.js').match(/root\.scale\.setScalar\(\[([\d.,\s]+)\]\[i\]\)/)[1].split(',').map(Number);
const heights = src('actors/squads.js').match(/const heights\s*=\s*\[([\d.,\s]+)\]/)[1].split(',').map(Number);
assert.equal(scales.length,7);
assert.equal(heights.length,22);
const players = [...scales,...heights].map((size,n) => {
  const sport = n>=7, i = sport ? (n-7)%11 : n;
  const root = {scale:{x:sport?1:size},userData:sport?{sport:{height:size}}:{}};
  return {i,sport,model:{root},x:0,z:0,y:floor,h:0,air:0,speed:0};
});
const events = [];
const g = context.makeCourtGame(phys, players, (...evt)=>events.push(evt));
const [a,b,d] = players;
function put(p,u=0,v=-15,h=0) {
  Object.assign(p,g.world(u,v),{h,y:floor,speed:0,air:0,phase:0,vy:0,basketLow:0,basketTravel:h});
}
function begin(p=a,u=0,v=-15,hand=1) {
  for (const q of players) put(q,70,70);
  put(p,u,v);
  events.length=0;
  g.start(p);
  if (hand===-1) g.reset({x:2*p.x-g.ball.x,z:g.ball.z});
  assert.equal(g.owner,null);
  assert.equal(g.settled,true);
  const origin={...g.ball};
  near(g.ball.y,floor+radius);
  assert.ok(g.reach(p));
  for (const axis of ['x','y','z']) near(g.ball[axis],origin[axis]);
  assert.ok(g.ball.vy>0 && !g.settled,'pickup must lift the existing ball once');
  assert.equal(g.owner,p);
  assert.equal(events.at(-1)[0],'pickup');
  assert.equal(events.at(-1)[1],p);
}
function frames(count,hz=60) {
  for (let i=0;i<count;i++) {
    g.tick(1/hz);
    assert.ok(finite(g.ball) && g.ball.y>=floor+radius-1e-7);
  }
}
function arm(p) {
  let args;
  g.arm(p,(...a)=>args=a);
  assert.equal(args[0],p);
  return args.slice(1);
}
function tally(p) {
  const {attempts,made,steals}=g.statsFor(p);
  return [attempts,made,steals];
}
const components = ['x','y','z','vx','vy','vz'];
const motion = () => components.map(axis=>g.ball[axis]);
function badTap(p,hand,reason) {
  const original=motion(), current=g.owner;
  assert.equal(g.dribble(p,hand),false,reason);
  assert.deepEqual(motion(),original,reason+' must not change the ball');
  assert.equal(g.owner,current);
}
function tap(p,hand,h=1) {
  const before=motion();
  assert.ok(g.dribble(p,hand));
  assert.deepEqual(motion().slice(0,3),before.slice(0,3),'a tap must not teleport the ball');
  near(g.ball.vy,-4.85*Math.sqrt(h));
  assert.equal(g.bounce.hand,hand);
  assert.equal(arm(p)[0],'dribble');
  assert.equal(arm(p)[2],hand);
}
// Simulate the player turning to a basket and choosing a release time manually.
// For a backwards throw keep the range of the original target, not the far hoop.
function targetShot(p,hoop,turn=0,error=0) {
  const heading=g.facing(p,hoop)+turn;
  assert.ok(g.beginAim(p,heading));
  const power=phys.meter(g.distance(g.ball,hoop)).ideal+error;
  assert.ok(g.adjust(p,heading,power));
  near(Math.sin(g.aim.heading),Math.sin(heading));
  near(Math.cos(g.aim.heading),Math.cos(heading));
  near(g.aim.power,power);
  near(p.h,g.aim.heading);
}
function shoot(p,hoop,turn,error,hz=60) {
  const made = turn===0 && error===0;
  const before = tally(p), mark = events.length;
  targetShot(p,hoop,turn,error);
  if (turn===Math.PI) assert.notEqual(g.aim.hoop,hoop);
  else assert.equal(g.aim.hoop,hoop);
  assert.equal(arm(p)[0],'aim');
  assert.equal(g.dribble(p,-1),false);
  const prediction = g.predict();
  assert.equal(prediction.goal,made ? hoop : null);
  const {power,heading}=g.aim;
  const expected=phys.launch(g.ball,g.aim.hoop,0,0,power,heading);
  const path = prediction.points;
  assert.ok(path.every(finite));
  assert.ok(Math.max(...path.map(q=>q.y))>hoop.y);
  assert.ok(g.release(p));
  assert.equal(g.owner,null);
  assert.equal(g.aim,null);
  assert.equal(g.predict(),null);
  assert.equal(g.flight.from,p);
  assert.equal(arm(p)[0],'follow');
  assert.equal(g.release(p),false);
  for (const k of ['x','y','z']) near(g.ball[k],path[0][k]);
  for (const k of ['vx','vy','vz']) near(g.ball[k],expected[k]);
  // No auto-lock, even when the range reference happens to be a different hoop.
  near(Math.atan2(g.ball.vx,g.ball.vz),heading);
  assert.ok(g.ball.vy>0);
  frames(hz*10,hz);
  const log = events.slice(mark);
  const scores = log.filter(([kind])=>kind==='goal');
  assert.equal(scores.length,made?1:0);
  if (made) {
    assert.equal(scores[0][1],p);
    assert.equal(scores[0][2],hoop);
  }
  assert.equal(log.filter(([kind])=>kind==='miss').length,made?0:1);
  assert.deepEqual(tally(p),[before[0]+1,before[1]+Number(made),before[2]]);
  assert.ok(g.settled);
  assert.equal(g.flight,null);
  assert.equal(arm(p)[0],'');
}

// Simulate selecting a different object, including another group's identically numbered slot.
for (const [n,p] of players.entries()) {
  const other = players.find(q=>q.i===p.i && q!==p);
  begin(p);
  assert.ok(other);
  assert.equal(g.beginAim(other),false);
  assert.equal(g.pass(other,p),false);
  assert.equal(g.release(other),false);
  assert.equal(g.reach(other),false);
  assert.equal(g.owner,p);
  assert.notEqual(g.statsFor(p),g.statsFor(other));
  assert.equal(arm(other)[0],'');
  badTap(other,1,'another player');
  badTap(p,0,'invalid hand');
  for (const hand of [-1,1]) {
    begin(p,0,-15,hand);
    badTap(p,hand,'too early');
    frames(42,100);
    const h=n<7?scales[n]:heights[n-7]/1.77;
    near(g.ball.y-floor-radius,1.52*h,.02);
    assert.equal(arm(p)[0],'reach');
    const window=g.windowFor(p);
    assert.ok(window.high && window.left && window.right);
    tap(p,hand,h);
    assert.ok(g.ball.vx*hand<0,'left and right taps must send the ball to the selected side');
    badTap(p,hand,'cooldown');
    badTap(p,-hand,'no buffered second hand');
    frames(31,100);
    assert.ok(g.bounce && g.bounce.phase>.9);
    frames(2,100);
    assert.equal(g.bounce,null);
    assert.ok(g.ball.vy>0,'the ball must keep moving when the arm animation ends');
    assert.equal(arm(p)[0],'reach');
  }
  const target=hoops[n%6];
  begin(p,(target.court-1)*33,target.end*15);
  shoot(p,target,0,0);
  assert.deepEqual(tally(other),[0,0,0]);
}

// The wrong hand cannot pull the ball across the body. A missed press cannot
// schedule a second tap, even if the ball returns to hand height later.
for (const hand of [-1,1]) {
  begin(a,0,-15,hand);
  frames(18,100);
  const w=g.windowFor(a);
  assert.equal(w.left,hand===-1);
  assert.equal(w.right,hand===1);
  badTap(a,-hand,'wrong hand');
  frames(24,100);
  assert.equal(g.bounce,null);
  tap(a,hand);
  frames(20,100);
  assert.equal(g.windowFor(a).level,false);
  badTap(a,hand,'ball too low after the cooldown');
  frames(45,100);
  assert.equal(g.bounce,null);
  assert.ok(g.ball.y>floor+1 && g.ball.vy>-2);
  assert.ok(g.windowFor(a).high);
  tap(a,-hand);
}
// Being close enough to retain possession is not enough to reach behind you.
begin();
frames(42,100);
a.h=Math.PI;
frames(1,100);
assert.equal(g.owner,a);
assert.equal(g.windowFor(a).reachable,false);
badTap(a,1,'out of reach');
assert.equal(g.bounce,null);

// A rejected fast double tap must not fire when cooldown expires.
begin();
frames(42,100);
tap(a,1);
frames(3,100);
assert.equal(g.windowFor(a).right,true);
badTap(a,1,'double tap inside the 180 ms cooldown');
frames(62,100);
assert.ok(g.windowFor(a).high && g.ball.vy>-2);
assert.equal(g.bounce,null);

// Follow the unassisted motion at the integrator's tick rate. A bounce cannot
// add energy. The last rolling segment must finish without another command.
function coastToRest() {
  const rebounds=[];
  for (let i=0;i<360*14 && !g.settled;i++) {
    const before={...g.ball};
    frames(1,360);
    const ball=g.ball;
    assert.ok(motion().every(Number.isFinite));
    assert.equal(g.bounce,null,'an idle player must not schedule another tap');
    if (before.vy<0 && ball.vy>0) {
      near(ball.y,floor+radius);
      near(ball.vy,-.82*(before.vy-9.81*1.75/360),.001);
      near(ball.vx,.86*before.vx,.001);
      near(ball.vz,.86*before.vz,.001);
      if(rebounds.length) assert.ok(ball.vy<rebounds.at(-1));
      rebounds.push(ball.vy);
    }
  }
  assert.ok(rebounds.length>=3);
  assert.equal(g.owner,null);
  assert.equal(events.filter(([kind])=>kind==='loose').length,1);
  assert.ok(g.settled);
  near(g.ball.y,floor+radius);
  for(const v of motion().slice(3)) near(v,0);
  const still=motion();
  frames(120);
  assert.deepEqual(motion(),still);
  badTap(a,1,'resting loose ball');
}
begin();
coastToRest();
begin();
assert.ok(g.beginAim(a) && g.cancel(a));
coastToRest();
assert.ok(g.reach(a),'a stopped ball must be retrievable again');
assert.equal(g.owner,a);
assert.equal(events.at(-1)[0],'pickup');
begin();
frames(42,100);
tap(a,1);
badTap(a,1,'queued tap');
frames(34,100);
coastToRest();

// The assisted controls use one press, not a stream of artificial key repeats.
// Count new hand contacts separately from free floor rebounds.
const flat={move:(x,z,dx,dz)=>[x+dx,z+dz],floor:()=>floor};
function contacts(count,move=()=>{}) {
  const taps=[];
  for (let i=0;i<count;i++) {
    const last=g.bounce;
    move();
    frames(1);
    if (g.bounce && g.bounce!==last) {
      assert.ok(g.ball.vy<0,'the hand must impart downward velocity');
      taps.push(g.bounce.hand);
    }
  }
  return taps;
}
function freeMotion(count) {
  const free={...g.ball};
  for (let i=0;i<count;i++) {
    phys.step(free,1/60);
    frames(1);
    for (const k of components) near(g.ball[k],free[k]);
  }
}
for (const hand of [-1,1]) {
  begin();
  g.handle(a,hand);
  assert.deepEqual(contacts(2),[],'a new pickup is too low for immediate contact');
  g.handle(a,0);
  assert.deepEqual(contacts(140),[hand],'a short press must produce exactly one tap');

  begin();
  g.handle(a,hand);
  frames(2);
  g.handle(a,0,true);
  freeMotion(90);
  assert.equal(g.bounce,null);

  begin();
  g.handle(a,hand);
  const held=contacts(100);
  assert.ok(held.length>=2 && held.every(h=>h===hand),'holding must sustain the selected hand');
  assert.ok((a.x-g.ball.x)*hand>.25,'the ball must move to the selected side');
  g.handle(a,-hand);
  const switched=contacts(100);
  assert.ok(switched.length>=2 && switched.every(h=>h===-hand),'change hands without an extra tap');
  assert.ok((a.x-g.ball.x)*hand<-.25,'the ball must cross to the other hand');
  assert.equal(g.owner,a);
  const before=motion();
  g.handle(a,0);
  assert.deepEqual(motion(),before,'release must not reset ball motion');
  freeMotion(120);
  assert.equal(g.bounce,null);
  frames(720);
  assert.ok(g.settled && !g.owner);
}

// A new hold after pickup must survive the acceleration phase of ordinary
// walking and sprinting. Use real campus movement on an unobstructed lane.
for (const run of [false,true]) for (const hand of [-1,1]) {
  begin();
  const feet=context.makeCourtFootwork(), start=a.z;
  assert.ok(g.handle(a,hand));
  const taps=contacts(180,()=>{
    a.speed=feet.move(a,1/60,1,0,run,0,flat,false);
  });
  assert.ok(a.z-start>(run?20:8));
  assert.equal(g.owner,a,run?'lost ball on sprint start':'lost ball on walk start');
  assert.ok(taps.length>=4 && taps.every(h=>h===hand));
  assert.ok(!events.some(([kind])=>kind==='loose'));
  g.handle(a,0);
}

// Pending and active presses cannot survive aiming, a change of owner or a reset.
for (const n of [2,45]) {
  begin();
  g.handle(a,1);
  frames(n);
  assert.ok(g.beginAim(a));
  assert.equal(g.bounce,null);
  assert.equal(g.handle(a,1),false);
  assert.deepEqual(contacts(60),[]);
  assert.ok(g.cancel(a));
  freeMotion(120);
  begin();
  g.handle(a,1);
  frames(n);
  begin();
  freeMotion(90);
}
// A key pressed by another player must not affect this player's live ball.
begin();
assert.equal(g.handle(b,1),false);
assert.equal(g.handle(a,2),false);
freeMotion(75);
assert.equal(g.bounce,null);
// Lose possession while a tap is still pending, walk back and pick up the same
// ball without pressing a dribble key. The old request must not resume.
begin();
g.handle(a,1);
frames(2);
a.x+=3;
frames(1);
assert.equal(g.owner,null);
assert.ok(!g.settled);
frames(34);
a.x=g.ball.x; a.z=g.ball.z-.78;
assert.ok(g.reach(a));
assert.equal(g.owner,a);
freeMotion(120);
begin();
g.handle(a,1);
frames(45);
assert.equal(g.owner,a);
put(b);
b.x=g.ball.x; b.z=g.ball.z;
assert.ok(g.reach(b));
assert.equal(g.owner,b);
freeMotion(90);
begin();
g.handle(a,-1);
frames(2);
put(b,0,-9);
assert.ok(g.pass(a,b));
frames(30);
assert.equal(g.owner,b);
freeMotion(90);

// Each roster member can steal from someone else. A failed reach expires before
// the initial pickup protection ends. A successful steal starts fresh protection.
for (const [n,def] of players.entries()) {
  const carrier = players[(n+1)%players.length];
  begin(carrier);
  put(def);
  def.x=g.ball.x; def.z=g.ball.z+.3;
  assert.equal(g.canTouch(def),false);
  assert.equal(g.reach(def),false);
  assert.equal(arm(def)[0],'reach');
  frames(40);
  assert.equal(g.owner,carrier);
  assert.equal(arm(def)[0],'');
  assert.equal(g.protectedFor,0);
  assert.ok(g.canTouch(def));
  assert.ok(g.reach(def));
  assert.equal(g.owner,def);
  assert.equal(events.at(-1)[0],'steal');
  assert.equal(events.at(-1)[2],carrier);
  assert.deepEqual(tally(def),[0,0,1]);
  assert.equal(g.reach(carrier),false);
  frames(40);
  assert.equal(g.owner,def);
}
begin();
frames(40);
put(b,6,-15);
assert.equal(g.reach(b),false);
frames(25);
b.x=g.ball.x; b.z=g.ball.z;
assert.ok(g.canTouch(b));
assert.equal(g.reach(b),false,'missed reach is still cooling down');
frames(12);
const bearing=g.facing(a,g.ball);
const radiusToBall=g.distance(a,g.ball);
const angle=bearing+Math.acos((.9**2+radiusToBall**2-1.37**2)/(1.8*radiusToBall));
b.x=a.x+.9*Math.sin(angle); b.z=a.z+.9*Math.cos(angle);
assert.ok(g.distance(b,g.ball)<1.52);
assert.equal(g.canTouch(b),false,'cannot steal through the carrier');
b.x=g.ball.x; b.z=g.ball.z;
b.y=floor+2;
assert.equal(g.reach(b),false);
frames(40);
assert.equal(g.owner,a);
assert.deepEqual(tally(b),[0,0,0]);

// A stolen ball must erase the old preview. A blocked release counts as an
// attempt, but even a previously perfect prediction cannot award a point.
for (const released of [false,true]) {
  begin();
  frames(40);
  targetShot(a,hoops[2]);
  assert.equal(g.predict().goal,hoops[2]);
  if (released) assert.ok(g.release(a));
  put(d);
  d.x=g.ball.x; d.z=g.ball.z;
  assert.ok(g.reach(d));
  assert.equal(g.owner,d);
  assert.equal(g.predict(),null);
  assert.equal(g.flight,null);
  assert.equal(g.release(a),false);
  assert.deepEqual(tally(d),[0,0,1]);
  frames(150);
  assert.deepEqual(tally(a),[Number(released),0,0]);
  assert.equal(events.some(([k])=>k==='goal'),false);
}

// A normal pass, an active interception, and a missed catch when the receiver moves.
begin();
put(b,0,-9);
put(d,0,15);
assert.equal(g.receiver(a),b);
assert.equal(g.receiver(a,b),null);
assert.equal(g.pass(a,d),false);
assert.equal(g.pass(a,a),false);
assert.ok(g.pass(a,b));
assert.equal(g.canTouch(a),false);
frames(30);
assert.equal(g.owner,b);
assert.equal(events.at(-1)[0],'catch');
assert.deepEqual(tally(b),[0,0,0]);
assert.equal(g.flight,null);
begin();
put(b,0,-9);
put(d,0,-11.5);
assert.ok(g.pass(a,b));
frames(4);
assert.equal(g.reach(d),false);
frames(8);
assert.equal(g.owner,d);
assert.equal(events.at(-1)[0],'intercept');
assert.equal(events.at(-1)[2],a);
assert.deepEqual(tally(d),[0,0,1]);
frames(30);
assert.equal(g.owner,d);
begin();
put(b,0,-9);
assert.ok(g.pass(a,b));
put(b,10,-9);
frames(60);
assert.equal(g.owner,null);
assert.equal(g.flight,null);
assert.equal(events.some(([k])=>k==='catch'),false);

// Aiming and release must use the same ball origin and trajectory.
begin();
assert.equal(g.predict(),null);
assert.equal(g.release(a),false);
assert.equal(g.beginAim(a,NaN),false);
const initialHeading=a.h;
assert.ok(g.beginAim(a));
near(g.aim.heading,initialHeading);
assert.notEqual(g.aim.heading,g.facing(a,g.nearest(a)));
assert.equal(g.aim.power,0);
assert.equal(g.beginAim(a),false);
assert.equal(g.adjust(b,0,0),false);
assert.equal(g.adjust(a,NaN,0),false);
assert.equal(g.adjust(a,0,Infinity),false);
assert.equal(g.adjust(a,0,.5,NaN),false);
assert.ok(g.adjust(a,4,-2,3));
near(g.aim.heading,4-2*Math.PI);
assert.equal(g.aim.side,1);
assert.equal(g.aim.power,0);
assert.equal(g.aim.lift,-1);
const first=g.predict();
assert.equal(first.goal,null);
assert.ok(g.adjust(a,0,3,-2));
assert.equal(g.aim.side,-1);
assert.equal(g.aim.power,1);
const direction=g.facing(a,hoops[2]);
assert.ok(g.adjust(a,direction,0));
assert.ok(g.adjust(a,direction,phys.meter(g.distance(g.ball,hoops[2])).ideal));
const mid=g.predict();
assert.equal(mid.goal,hoops[2]);
assert.notEqual(first.points[0].x,mid.points[0].x);
assert.ok(first.points[0].y<mid.points[0].y);
a.air=.9;
frames(1);
near(g.predict().points[0].y,mid.points[0].y+.9);
assert.equal(g.cancel(b),false);
const raised={...g.ball};
assert.ok(g.cancel(a));
assert.equal(g.predict(),null);
for (const k of ['x','y','z']) near(g.ball[k],raised[k]);
frames(6);
assert.ok(g.ball.y<raised.y && g.ball.vy<0,'cancel must drop the ball');
assert.notEqual(arm(a)[0],'hold');
assert.deepEqual(tally(a),[0,0,0]);
assert.equal(hoops.length,6);
for (const h of hoops) {
  for (const [turn,error] of [[0,0],[.28,0],[-.28,0],[Math.PI,0],[0,-.16],[0,.08]]) {
    begin(a,(h.court-1)*33,15*h.end);
    shoot(a,h,turn,error,h.end<0?30:120);
  }
}

// Catching a ball after it has passed through the net is not a steal.
begin();
targetShot(a,hoops[2]);
assert.ok(g.release(a));
for (let i=0;i<150 && !g.ball.scored;i++) frames(1);
assert.equal(g.ball.scored,true);
put(d,0,-24.44);
assert.equal(g.canTouch(d),false,'the ball is still above reach');
for (let i=0;i<45 && !g.canTouch(d);i++) frames(1);
assert.ok(g.reach(d));
assert.equal(g.owner,d);
assert.deepEqual(tally(d),[0,0,0]);
assert.deepEqual(tally(a),[1,1,0]);

// Ball reset clears active commands but keeps the session score. Starting over clears both.
begin();
targetShot(a,hoops[2]);
assert.ok(g.release(a));
frames(12);
g.reset(g.world(-33,-12));
frames(120);
assert.equal(g.flight,null);
assert.equal(g.owner,null);
assert.equal(g.aim,null);
assert.equal(arm(a)[0],'');
assert.ok(g.settled);
assert.deepEqual(tally(a),[1,0,0]);
assert.equal(events.some(([k])=>k==='goal'),false);
begin();
assert.deepEqual(tally(a),[0,0,0]);
assert.ok(g.beginAim(a));
put(a,55,-15);
frames(1);
assert.equal(events.at(-1)[0],'out');
assert.equal(g.owner,null);
assert.ok(g.inside(g.ball) && g.settled);

// Recovering your own pass is never an interception.
begin();
put(b,0,-13);
frames(40);
assert.ok(g.pass(a,b));
put(b,6,-13);
frames(22);
put(a,0,-13);
g.reach(a);
frames(10);
assert.deepEqual(tally(a),[0,0,0]);
assert.equal(events.some(([k])=>k==='intercept'),false);
console.log(`OK: ${players.length} identities, manual and assisted dribbles, walk/run, hand switch, release, missed inputs, decay, steals, passes, interceptions, free aim, power, six hoops and resets`);
