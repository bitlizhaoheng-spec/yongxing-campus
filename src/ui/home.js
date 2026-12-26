;(()=>{
const body=document.body,guide=el('campusGuide'),ind=el('indoors'),school=window.__play;
const inn=window.schoolInterior, eye=new THREE.PerspectiveCamera(69,1,.027,125);
const {sin,cos,hypot,atan2}=Math,limit=(x,a,b)=>Math.max(a,Math.min(b,x));
const active=(b,v)=>b.setAttribute('aria-pressed',String(!!v));
const menu=[...guide.querySelectorAll('[data-map]')];
const tourPins=[['archway','教学楼',398,18,330],['southwing','树德教学楼',620,42,699],['west','体艺馆',174,24,306],['garden','南园',483,6,596.77],['gate1','老校门',271,13,589]];
const pins=tourPins.map(([id,title,x,y,z])=>{
 const node=document.createElement('div');node.className='pin';node.innerHTML='<button>'+title+'</button><i></i>';
 node.firstChild.onclick=()=>el(id).click();el('pinLayer').append(node);return {node,point:new THREE.Vector3(x,y,z)};
});
const stops={archway:10,quad:10,courtWalk:10,garden:13,arbor:6,underWest:14};
const subtitle=guide.querySelector('.brand span'),originalText=subtitle.textContent;
const scenicText={
 classFront:'教室 · 陈设参考校内照片，板书为示意',
 dorm:'南侧宿舍楼 · 楼栋用途与开间依影像推估',
 dormRear:'宿舍背廊 · 晾晒位置与物品为推估',
 trackDay:'田径场 · 课间跑操示意',
 basketDay:'篮球场 · 课间运球练习',
 archway:'勤学楼 · 勤思楼　/　山墙细节参照近年照片',
 quad:'教学内院 · 俯瞰',
 courtWalk:'教学内院 · 依影像估算位置与尺寸',
 laneway:'操场校道 · 2018 年照片参考',
 garden:'南园假山 · 2018 年照片定位，近年照片补细节',arbor:'南园藤廊 · 依近年照片推估',west:'体艺馆 · 按早期照片保留浅色看台',underWest:'西看台下 · 结构依近年照片推估',gate1:'老校门 · 2018 年外观，近年照片补细节'};
el('walkScenic').onclick=()=>school.visit(stops[view.id],false);
el('rearScenic').onclick=()=>el(view.id==='dorm'?'dormRear':'dorm').click();
const sync=()=>{
 let key=Object.keys(presets).find(k=>el(k).classList.contains('on'));
 menu.forEach(n=>active(n,n.dataset.map===key));
 el('walkScenic').hidden=!(key in stops);
 el('rearScenic').hidden=key!=='dorm'&&key!=='dormRear';
 const backText=key==='dorm'?'看晾晒廊':'回宿舍楼前';
 if(el('rearScenic').textContent!==backText)el('rearScenic').textContent=backText;
 const caption=stops[key]===10?'走去二楼外廊':'走到这里';
 if(el('walkScenic').textContent!==caption)el('walkScenic').textContent=caption;
 const text=scenicText[key]||originalText;
 if(subtitle.textContent!==text)subtitle.textContent=text;
 const large=key==='all'||key==='topv';
 guide.classList.toggle('nearview',!!view.lens);
 el('pinLayer').hidden=!large||view.d<390;
 el('skyToggle').textContent=el('daylight').textContent;
 if(!large||!guide.offsetWidth)return;
 const taken=[];
 for(const {node,point} of pins){
  const w=guide.clientWidth,h=guide.clientHeight;
  let q=point.clone().project(cam),x=w*(q.x+1)/2,y=h*(1-q.y)/2;
  node.style.left=x+'px';node.style.top=y+'px';
  node.hidden=x<51||x>w-53||y<(w<580?172:122)||y>h-(w<731?134:92)||taken.some(([a,b])=>Math.abs(a-x)<105&&Math.abs(b-y)<54);
  if(!node.hidden)taken.push([x,y]);
 }
};
const onDraw0=window.onDraw;
window.onDraw=()=>{onDraw0?.();sync()};
menu.forEach(n=>n.onclick=()=>el(n.dataset.map).click());
el('skyToggle').onclick=()=>el('daylight').click();
el('tools').onclick=()=>body.classList.add('legacy');
el('miniHome').onclick=()=>{body.classList.remove('legacy');el('all').click()};
el('photos').onclick=()=>{if(view.id in scenicText && !['classFront','dormRear'].includes(view.id))return el('compare').click();window.__detail.start();window.__detail.show(0)};
const door=document.createElement('button');door.id='entryDoor';door.hidden=true;
el('pupilHud').appendChild(door);
const sign=document.createElement('div');sign.id='whereInSchool';sign.hidden=true;el('pupilHud').appendChild(sign);
const routeTo=id=>school.visit(id);
door.onclick=()=>routeTo(window.onSchoolLevel(school.status().x,school.status().z)?8:9);
const mode=window.indoorMode={active:false,near(t){
 const inside=window.onSchoolLevel(t.x,t.z),walk=t.active&&!t.photo&&!el('walkingBar').hidden;
 const [a,b]=floorLink.local(t.x,t.z);
 const atDoor=Math.hypot(t.x-floorLink.exit[0],t.z-floorLink.exit[1])<4.8;
 const passing=school.inTransit();
 door.hidden=!walk||passing||(!inside&&!atDoor);
 sign.hidden=!inside||!walk;
 if(!sign.hidden){
   const label=(b>5.55?'留言楼梯':a<4.02?'二层教室':'二层外廊')+' · 位置估测';
   if(label!==sign.textContent)sign.textContent=label
 }
 if(!door.hidden)door.textContent=inside?'走回楼下 ↵':'上楼进教室 ↵';
 body.classList.toggle('inSchool',walk&&inside)
}};
el('walkInside').onclick=()=>school.visit(9,false);
el('walkPeople').onclick=()=>school.action('enter');
addEventListener('keydown',e=>{
 if(school.active&&!door.hidden&&e.code==='Enter'&&!e.repeat&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&el('pupilEditShade').hidden){
  e.preventDefault();e.stopImmediatePropagation();door.click()
 }
},true);
const pedestrians=window.campusNPC;
const np=el('crowdSwitch');
let nowVisible=true,frame=0,prev=performance.now(),countdown=0;
np.hidden=!pedestrians;
const updateCrowd=now=>{
 if(document.hidden||!nowVisible||el('radioPanel')?.open||body.classList.contains('inPractice')||body.classList.contains('gallery')||body.classList.contains('inSchool')){
    prev=now;return
 }
 pedestrians?.update(Math.min(.18,(now-prev)/1000));prev=now;
 if(!school.active){if(view.lens||window.roaming)draw()}
 else if(!school.busy()&&!school.status().photo)school.paint();
};
if(pedestrians){
 np.onclick=()=>{nowVisible=!nowVisible;np.textContent=nowVisible?'路人 · 开':'路人 · 关';pedestrians.toggle(nowVisible);draw()};
 setInterval(()=>updateCrowd(performance.now()),85);
}
if(!school.active&&!window.__detail?.active&&!body.classList.contains('inPractice')){
 el('all').click();
 if(['#room','#hall','#stairs'].includes(location.hash))school.visit(location.hash==='#room'?9:location.hash==='#hall'?10:11,true)
}else if(school.active)mode.near(school.status());

})();
