// Run from any directory with node tools/test_basketball_physics.cjs
'use strict';
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const source=readFileSync(path.join(__dirname,'../src/basketball/physics.js'),'utf8');
const phys=Function(source+'\nreturn makeBasketballPhysics()')();
const {hoops,radius,floor,launch,predict,step}=phys;
const a=14*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
const near=(x,y,tol=1e-7)=>assert.ok(Math.abs(x-y)<tol,`${x} != ${y}`);
const at=(h,d,y=3.82,u=0)=>({x:h.x+c*u+s*d*h.end,y,z:h.z+s*u-c*d*h.end});
const still=pos=>({...pos,vx:0,vy:0,vz:0});
function live(b,hz){
  const hits=[];
  let goals=0,goal=null;
  for(let i=0;i<hz*16;i++){
    const e=step(b,1/hz);
    if(e.hit)hits.push(e.hit);
    if(e.goal){goals++;goal=e.goal}
    if(e.rest){
      assert.ok(goals<=1);
      near(b.y,floor+radius);near(b.vx,0);near(b.vy,0);near(b.vz,0);
      assert.ok(hits.includes('floor'));
      return {goal,hits};
    }
  }
  assert.fail('ball never came to rest');
}
assert.equal(hoops.length,6);
near(radius,.208);near(floor,.72);
let shots=0;
for(const [i,h] of hoops.entries()){
  assert.equal(h.id,i);
  assert.equal(h.court,Math.floor(i/2));
  assert.equal(h.end,i%2?1:-1);
  near((h.x-399)*c+(h.z-507)*s,(h.court-1)*33);
  near((h.z-507)*c-(h.x-399)*s,h.end*24.44);
  near(h.y,6.49);
  for(const d of [3,8,14,24])for(const u of [-6,0,6]){
    const start=at(h,d,3.82,u);
    const direct=predict(start,h,0,0);
    assert.equal(direct.goal,h);
    assert.equal(direct.hit,'');
    assert.ok(direct.points.length>=40&&direct.points.length<=80);
    assert.deepEqual(direct.points[0],start);
    const last=direct.points.at(-1);
    assert.ok(last.y<=h.y&&Math.hypot(last.x-h.x,last.z-h.z)<.23);
    const b=launch(start,h,0,0);
    assert.equal(live(b,60).goal,h);
    shots++;
  }
  const start=at(h,8),before={...start};
  const right=launch(start,h,1,0),long=launch(start,h,0,1),centre=launch(start,h);
  const dx=h.x-start.x,dz=h.z-start.z;
  assert.ok(-dz*right.vx+dx*right.vz>0);
  assert.ok(long.vx*dx+long.vz*dz>centre.vx*dx+centre.vz*dz);
  // A clean miss, a falling short shot, a rim-out and a banked basket.
  for(const [side,lift,first,goal] of [[1,0,'board',null],[0,-1,'floor',null],[.21,0,'rim',null],[0,.25,'board',h]]){
    const prediction=predict(start,h,side,lift);
    assert.equal(prediction.goal,goal);
    assert.equal(prediction.hit,first);
    for(const hz of [60,93,144]){
      const flight=live(launch(start,h,side,lift),hz);
      assert.equal(flight.goal,prediction.goal);
      assert.equal(flight.hits[0],first);
      shots++;
    }
  }
  assert.deepEqual(start,before);
  const up=still(at(h,0,h.y-.5));
  up.vy=6;
  assert.equal(live(up,60).goal,null,'reverse entry must not score');
  // Fire across the board face at high speed to check edge orientation and tunnelling.
  const front=still(at(h,.4,7.45,1.65));
  front.vx=-s*h.end*84;front.vz=c*h.end*84;
  assert.equal(step(front,1/60).hit,'board');
  assert.ok((-s*front.vx+c*front.vz)*h.end<0);
  const outside=still(at(h,.4,7.45,2.1));
  outside.vx=-s*h.end*84;outside.vz=c*h.end*84;
  assert.equal(step(outside,1/60).hit,'');
}
const ball=still(at(hoops[0],9,floor+radius));
assert.deepEqual(step(ball,1/60),{rest:true,goal:null,hit:''});
ball.vx=3;
for(let i=0;i<120;i++)step(ball,1/60);
assert.equal(ball.vx,0);near(ball.y,floor+radius);
console.log(`OK: ${shots} simulated shots, six baskets, board edges, rim, reverse entry, rolling and rest`);
