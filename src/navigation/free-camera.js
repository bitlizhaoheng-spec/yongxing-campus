let walkPose,walkDrag,walkTick=0,walkFrame=0,keys=new Set();
function renderWalk(){
 const h=walkPose,cs=Math.cos(h.b);
 pc.fov=66;pc.near=.16;pc.aspect=canvas.clientWidth/canvas.clientHeight;pc.updateProjectionMatrix();
 pc.position.set(h.x,h.y,h.z);pc.lookAt(h.x-S(h.a)*cs,h.y+S(h.b),h.z-C(h.a)*cs);
 actualRender(pc)
}
function leaveWalk(){
 window.roaming=false;walkDrag=null;keys.clear();cancelAnimationFrame(walkFrame);walkFrame=0;
 document.body.classList.remove('fp');el('walk').textContent='自由漫游';el('walk').classList.remove('on');pc.near=1.3
}
function startWalk(){
 const id=document.querySelector('#menu button.on').id;
 const coords={
    classFront:[...window.floorLink.world(0,-3.49),1.3439,-.055],
    dorm:[...move(459,646,-49,-22,14),-2.144,.177],
    dormRear:[...move(459,646,10,43,14),.043,.22],
    trackDay:[...move(296,336,73.7,-53,14),-3.386,-.02],
    basketDay:[...move(399,507,9,-1,14),.216,.035],
    laneway:[338.19,473.8,-.426,.137],boards:[303,483,-1.82,.148],courtWalk:[416.75,333.94,-1.647,.162],quad:[427,335,-1.798,.09],stone:[293,562,-.925,.05],garden:[487,579,-3.369,-.075],arbor:[385.1,574.2,-1.79769,0],underWest:[202.77,337.078,-1.98214,.116],dome:[605,605,-.2,.16],gate1:[236.26588,614.98806,-.925,.21],archway:[344,317,-1.798,.19],library:[378,275,-.99,.2],oldcourt:[360,497,-1.81,.12],west:[312,340,1.326,.07],cliff:[341,244,-.60,.11],gate2:[834,662,1.344,.14],aerial:[570,618,-1.8,.07],southwing:[638,620,2.915,.15],northwing:[650,646,-.38,.16],right:[584,622,-1.82,.09]};
 const [x,z,a,b]=coords[id]||coords.archway;
 walkPose={x,z,a,b,y:id==="classFront"?9.59:id==="underWest"?3.3:3.95};window.roaming=true;document.body.classList.add('fp');el('walk').textContent='退出漫游';el('walk').classList.add('on');canvas.tabIndex=0;canvas.focus({preventScroll:true});draw()
}
function walkAdvance(yaw,amount){
 let p=walkPose;p.x=Math.max(40,Math.min(869,p.x-S(yaw)*amount));p.z=Math.max(80,Math.min(869,p.z-C(yaw)*amount));
}
function stepWalk(ts){
 walkFrame=0;if(!window.roaming||!keys.size)return;
 let dt=Math.max(.003,Math.min((ts-walkTick)/1000,.12));walkTick=ts;let v=(keys.has('shift')?40:12)*dt;
 const val=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
 walkAdvance(walkPose.a,(val('w','s')+val('arrowup','arrowdown'))*v);
 walkAdvance(walkPose.a-Math.PI/2,(val('d','a')+val('arrowright','arrowleft'))*v);
 walkPose.y=Math.max(3.3,Math.min(190,walkPose.y+val('e','q')*v));draw();walkFrame=requestAnimationFrame(stepWalk)
}
el('walk').onclick=()=>{if(window.roaming){leaveWalk();draw()}else startWalk()};
el('menu').addEventListener('click',e=>{if(window.roaming&&e.target.id in presets)leaveWalk()},true);
window.addEventListener('keydown',e=>{
 if(!window.roaming||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key.toLowerCase();if(k==='escape'){leaveWalk();draw();return}
 if(!['w','a','s','d','q','e','shift','arrowup','arrowdown','arrowleft','arrowright'].includes(k))return;
 e.preventDefault();keys.add(k);if(!walkFrame){walkTick=performance.now()-12;walkFrame=requestAnimationFrame(stepWalk)}
});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>{keys.clear();walkDrag=null;drag=null});
for(let event of ['pointerdown','pointermove','pointerup','pointercancel','wheel']){
 canvas.addEventListener(event,e=>{
 if(!window.roaming)return;
 e.stopImmediatePropagation();
 if(event==='pointerdown'){walkDrag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
 else if(event==='pointermove'&&walkDrag){walkPose.a-=(e.clientX-walkDrag[0])*.0045;walkPose.b=Math.max(-1.53,Math.min(1.53,walkPose.b-(e.clientY-walkDrag[1])*.0045));walkDrag=[e.clientX,e.clientY];draw()}
 else if(event==='wheel'){e.preventDefault();walkAdvance(walkPose.a,-Math.sign(e.deltaY)*2.8);draw()}
 else if(event!=='pointermove')walkDrag=null
 },{capture:true,passive:false})
}

el('gate1').click();


;
