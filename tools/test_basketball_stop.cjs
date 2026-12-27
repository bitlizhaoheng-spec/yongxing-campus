// node tools/test_basketball_stop.cjs
// Drive the real movement, aiming and shot modules without a renderer or keyboard.
'use strict';
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const ctx = vm.createContext({});
for (const file of ['footwork.js','physics.js','game.js']) {
  const path = join(__dirname,'../src/basketball',file);
  vm.runInContext(readFileSync(path,'utf8'),ctx,{filename:file});
}
const phys = ctx.makeBasketballPhysics();
const top = 7.35, threshold = .08;
const court = {floor:()=>.72, move:(x,z,dx,dz)=>[x+dx,z+dz]};
const directions = [[1,0],[-1,0],[0,1],[0,-1]];
const near = (x,y,tol=1e-7) => assert.ok(Math.abs(x-y)<=tol,`${x} differs from ${y} by more than ${tol}`);
const delta = (a,b,f,r) => (b.z-a.z)*f-(b.x-a.x)*r;

function setup(hz,f,r) {
  const feet = ctx.makeCourtFootwork(), dt = 1/hz;
  const p = {x:399,z:507,y:.72,h:0,air:0,vy:0,speed:0,phase:0,i:0};
  function step(front=0,right=0,aiming=false,opposed=false,ground=court,yaw=0) {
    p.speed=feet.move(p,dt,front,right,true,yaw,ground,aiming,opposed);
    assert.ok([p.x,p.z,p.y,p.phase,p.h,p.speed].every(Number.isFinite));
    assert.ok(p.speed>=0 && p.speed<=1);
    near(p.y,.72);
  }
  for (let i=0;i<hz;i++) step(f,r);
  const prev={...p};
  step(f,r);
  near(delta(prev,p,f,r)*hz,top,.01);
  near(delta(prev,p,r,-f)*hz,0);
  near(p.speed,1,.01);
  assert.ok(p.phase>0 && Number.isFinite(p.basketTravel));
  near(Math.cos(p.basketTravel),f);
  near(Math.sin(p.basketTravel),-r);
  return {p,feet,step,dt};
}

function stop(hz,f,r,mode) {
  const {p,feet,step,dt}=setup(hz,f,r);
  const start={...p};
  let time=0,fullStop=0;
  for (let frame=1;frame<=hz*.4;frame++) {
    const prev={...p};
    const flip=mode==='tap' && frame===1;
    step(flip?-f:0,flip?-r:0,mode==='aim',mode==='opposed');
    assert.ok(delta(prev,p,f,r)>=-1e-8,`${mode} made the player walk backwards`);
    near(delta(start,p,r,-f),0);
    if (p.speed<=threshold && !time) {
      time=frame*dt;
      assert.equal(feet.status,'stopped');
    }
    if (p.speed===0 && !fullStop) fullStop=frame*dt;
    if (time) assert.ok(p.speed<=threshold,'unexpected reacceleration');
  }
  const distance=delta(start,p,f,r);
  assert.ok(time>0 && distance>0);
  near(p.speed,0);
  const expected=(mode==='tap'||mode==='opposed') ? .06 : .14;
  assert.ok(fullStop>=expected-1e-8 && fullStop<expected+dt+1e-8);
  near(distance,top*expected/2,1e-5);
  near(time,expected*(1-threshold),dt+1e-8);
  return {time,distance};
}

function reverse(hz,f,r) {
  const {p,step,dt}=setup(hz,f,r);
  const start={...p};
  let movedBack=false;
  for (let frame=1;frame<=hz*.5;frame++) {
    const prev={...p};
    step(-f,-r);
    const displacement=delta(prev,p,f,r);
    if (frame*dt<.1-1e-8) assert.ok(displacement>=-1e-8,'early reversal');
    if (displacement<-1e-8) movedBack=true;
  }
  assert.ok(movedBack && delta(start,p,f,r)<0,'holding reverse must eventually change direction');
  assert.ok(p.speed>.9);
}

function airborne(hz,f,r) {
  const {p,step}=setup(hz,f,r);
  const start={...p};
  p.vy=4; // On takeoff the vertical speed changes one tick before the height.
  for (let i=0;i<hz/4;i++) {
    if (i<hz/12) step();
    else if (i<hz/6) step(-f,-r);
    else step(0,0,true,true);
    near(p.speed,1,.01);
    p.air=.8;
  }
  near(delta(start,p,f,r),top/4,.02);
  near(delta(start,p,r,-f),0);
  p.air=p.vy=0;
  for (let i=0;i<hz/4;i++) step();
  assert.ok(p.speed<=threshold,'must be able to brake again after landing');
}

function controls(hz) {
  const {p,feet,step,dt}=setup(hz,1,0);
  // A collision must remove the blocked velocity. Releasing after impact should
  // not slide the player through the obstacle or penalise the next shot.
  const wall={...court,move:(x,z)=>[x,z]};
  const before={...p};
  step(1,0,false,false,wall);
  near(p.speed,0);
  step();
  near(p.z,before.z);
  for (let i=0;i<hz/3;i++) step(1,1,false,false,court,Math.PI/4);
  near(p.speed,1);
  near(Math.cos(p.basketTravel),1);
  const next={...p,speed:0,x:409};
  near(feet.move(next,dt,0,0,true,0,court,false),0);
  near(next.x,409);
  near(next.z,p.z);
  for (let i=0;i<hz/3;i++) step(1,0);
  feet.reset();
  assert.equal(feet.status,'set');
  step();
  near(p.speed,0);
}

function outrunBall(hz,f,r) {
  const {p,feet,dt,step}=setup(hz,f,r);
  feet.reset();
  p.speed=0; p.h=0;
  const events=[];
  const game=ctx.makeCourtGame(phys,[p],kind=>events.push(kind));
  game.start(p);
  assert.ok(game.reach(p));
  for(let i=0;i<Math.round(.42*hz);i++) game.tick(dt);
  assert.ok(game.dribble(p,1));
  let lost=false;
  for (let i=0;i<hz;i++) {
    const before={...game.ball};
    step(f,r);
    game.tick(dt);
    const ball=game.ball;
    // No wall or rim is in the path. Only the ground can change momentum.
    if (before.vy<0 && ball.vy>0) {
      near(ball.vx,.86*before.vx);
      near(ball.vz,.86*before.vz);
    } else {
      near(ball.vx,before.vx);
      near(ball.vz,before.vz);
      near(ball.x,before.x+before.vx*dt);
      near(ball.z,before.z+before.vz*dt);
    }
    const distance=game.distance(p,ball);
    if(!lost && distance<=1.85) assert.equal(game.owner,p);
    if(distance>1.85) lost=true;
    if(lost) assert.equal(game.owner,null);
  }
  assert.ok(lost && game.distance(p,game.ball)>4);
  assert.equal(events.filter(k=>k==='loose').length,1);
  assert.equal(game.bounce,null);
  assert.equal(game.protectedFor,0);
  assert.equal(game.beginAim(p),false);
  assert.equal(game.dribble(p,1),false);
  assert.equal(game.reach(p),false);
  assert.equal(game.settled,false,'losing possession must not freeze a moving ball');
  for(let i=0;i<hz*12;i++) game.tick(dt);
  assert.equal(game.owner,null);
  assert.ok(game.settled);
}

function thresholdAndCache() {
  const {p}=setup(60,0,1);
  const g=ctx.makeCourtGame(phys,[p]);
  g.start(p);
  assert.ok(g.reach(p) && g.beginAim(p,.2) && g.adjust(p,.2,.4,.1));
  const fast=g.predict(), origin={...g.ball};
  p.speed=threshold;
  const stable=phys.shotAim(p,g.ball,g.aim);
  near(stable.side,0);
  near(stable.lift,0);
  const still=g.predict();
  assert.notEqual(fast,still,'a change in speed alone invalidates the cached preview');
  for (const k of ['x','y','z']) near(g.ball[k],origin[k]);
  p.speed=.5;
  const partial=phys.shotAim(p,g.ball,g.aim);
  const half=Math.hypot(partial.side,partial.lift);
  p.speed=1;
  const maximum=phys.shotAim(p,g.ball,g.aim);
  assert.ok(half>0 && half<Math.hypot(maximum.side,maximum.lift));
  for (let i=0;i<10;i++) g.predict();
  near(g.aim.side,.1);
  near(g.aim.lift,-.2);
  near(g.aim.heading,.2);
  near(g.aim.power,.4);
}

function shot(hz,f,r,brake) {
  const {p,step,dt}=setup(hz,f,r);
  const hoop=phys.hoops[3];
  // Give every run the same position relative to a basket directly ahead (+Z).
  p.x=hoop.x; p.z=hoop.z-10; p.h=0;
  const events=[];
  const g=ctx.makeCourtGame(phys,[p],kind=>events.push(kind));
  g.start(p);
  const point=()=>{
    const heading=g.facing(p,hoop);
    assert.ok(g.adjust(p,heading,0));
    const power=phys.meter(g.distance(g.ball,hoop)).ideal;
    assert.ok(g.adjust(p,heading,power));
    near(g.aim.heading,heading);
    near(g.aim.power,power);
  };
  assert.ok(g.reach(p) && g.beginAim(p,g.facing(p,hoop)));
  point();
  assert.equal(g.aim.hoop,hoop);
  const drift=phys.shotAim(p,g.ball,g.aim);
  assert.ok([drift.side,drift.lift].every(Number.isFinite));
  assert.ok(f ? f*drift.lift>0 : r*drift.side>0,'the shot should drift in the direction of travel');
  assert.ok(Math.abs(f?drift.lift:drift.side)>Math.abs(f?drift.side:drift.lift));
  const moving=g.predict();
  if (brake) {
    const initial=g.aim.heading, power=g.aim.power;
    for (let i=0;i<hz/4;i++) {
      const reverse=i===0 && brake==='tap';
      step(reverse?-f:0,reverse?-r:0,true);
      g.tick(dt);
    }
    assert.ok(p.speed<=threshold);
    near(g.aim.heading,initial);
    near(g.aim.power,power);
    assert.notEqual(g.predict(),moving,'the moving preview must be replaced after stopping');
    if (r && brake==='release') {
      assert.ok(Math.abs(g.facing(p,hoop)-initial)>.04);
      assert.equal(g.predict().goal,null,'sideways travel must not silently turn the player toward the rim');
    }
    // Moving the release point also changes the correct heading and power.
    // Re-aim deliberately, so still and moving throws get the same manual precision.
    point();
  }
  const aim=phys.shotAim(p,g.ball,g.aim);
  const {power,heading}=g.aim;
  near(g.aim.side,0);
  near(g.aim.lift,2*power-1);
  const preview=g.predict();
  if (brake) {
    near(aim.side,0);
    near(aim.lift,0);
    assert.equal(preview.goal,hoop);
  }
  const launch=phys.launch(g.ball,hoop,aim.side,aim.lift,power,heading);
  const expected=phys.predict(g.ball,hoop,aim.side,aim.lift,power,heading);
  assert.equal(preview.goal,expected.goal);
  assert.equal(preview.points.length,expected.points.length);
  for (let i=0;i<preview.points.length;i++)
    for (const axis of ['x','y','z']) near(preview.points[i][axis],expected.points[i][axis]);
  assert.ok(g.release(p));
  for (const key of ['x','y','z','vx','vy','vz']) near(g.ball[key],launch[key]);
  for (let i=0;i<5*hz;i++) g.tick(dt);
  assert.equal(g.statsFor(p).attempts,1);
  assert.equal(g.statsFor(p).made,Number(!!preview.goal));
  assert.equal(events.filter(x=>x==='goal').length,Number(!!preview.goal));
  return !!preview.goal;
}

function crouch(hz){
  const {p,feet,dt}=setup(hz,0,1);
  const move=(r,down)=>{p.speed=feet.move(p,dt,0,r,true,0,court,true,false,down)};
  for(let i=0;i<hz/4;i++)move(1,true);
  near(p.basketLow,1);
  near(p.speed*top,2.95*.52);
  move(-1,true);
  for(let i=0;i<hz/10;i++)move(0,true);
  near(p.speed,0);
  assert.equal(feet.status,'stopped');
  const game=ctx.makeCourtGame(phys,[p]);
  game.start(p);assert.ok(game.reach(p));
  near(game.ball.y,phys.floor+phys.radius);
  for(let i=0;i<Math.round(hz*.355);i++) game.tick(dt);
  near(game.ball.y,phys.floor+phys.radius+1.08,.005);
  assert.equal(game.windowFor(p).high,true);
  const heading=game.facing(p,game.nearest(p));
  assert.ok(game.beginAim(p,heading)&&game.adjust(p,heading,.5));
  near(game.ball.y,p.y+.012+2.26);
  const low=game.predict();
  for(let i=0;i<hz/4;i++){move(0,false);game.tick(dt)}
  near(p.basketLow,0);
  near(game.ball.y,p.y+.012+2.86);
  assert.notEqual(game.predict(),low);
  for(let i=0;i<hz/4;i++)move(0,true);
  p.vy=3;move(0,true);near(p.basketLow,0);
  p.vy=0;move(0,true);assert.ok(p.basketLow>0);
  feet.reset();near(p.basketLow,0);
}
const baseline=new Map();
thresholdAndCache();
for (const hz of [60,120]) {
  crouch(hz);
  controls(hz);
  let movingGoals=0, stoppedGoals=0, tapGoals=0;
  for (const [f,r] of directions) {
    const results={};
    for (const mode of ['release','tap','opposed','aim']) {
      const key=[f,r,mode].join('/');
      const result=results[mode]=stop(hz,f,r,mode);
      if (hz===60) baseline.set(key,result);
      else {
        near(result.time,baseline.get(key).time,1/60+1e-7);
        near(result.distance,baseline.get(key).distance,.05);
      }
    }
    for (const mode of ['tap','opposed']) {
      assert.ok(results[mode].time<results.release.time);
      assert.ok(results[mode].distance<results.release.distance);
    }
    if (f===1) console.log(hz+' Hz',Object.fromEntries(Object.entries(results).map(([mode,m])=>
      [mode,Math.round(m.time*1000)+' ms, '+m.distance.toFixed(3)+' units'])));
    reverse(hz,f,r);
    airborne(hz,f,r);
    outrunBall(hz,f,r);
    movingGoals+=Number(shot(hz,f,r,false));
    stoppedGoals+=Number(shot(hz,f,r,'release'));
    tapGoals+=Number(shot(hz,f,r,'tap'));
  }
  assert.equal(stoppedGoals,4);
  assert.equal(tapGoals,4);
  assert.ok(stoppedGoals>movingGoals,'stopping must improve a manually aimed shot');
  console.log(`${hz} Hz: moving ${movingGoals}/4, re-aimed after release ${stoppedGoals}/4, re-aimed after tap ${tapGoals}/4, previews matched live shots`);
}
console.log('OK: release, reverse tap, opposite keys, sustained reversal, airborne inertia, loose balls and directional accuracy');
