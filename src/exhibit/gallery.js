refs[16]='@@asset:garden-001.jpg@@';
refs[19]='@@asset:garden-002.jpg@@';
refs[20]='@@asset:garden-003.jpg@@';

const items=[
 ['大操场',23,[261,4.1,386,410,13.9,264,49]],
 ['南球门',2,[292,3.07,383,276,6.5,431,39]],
 ['体艺馆',21,[323,7,342,207,11.3,313.8,59]],
 ['校训石壁',17,[342.2,4.15,234.1,359.5,6.4,210.2,47]],
 ['树池',10,[335,4.1,526,307,8.6,505,47]],
 ['花廊',18,[375,3.35,571.86,412,3,580.5,58]],
 ...(room?[['教室',26,room.views[0],room.scene],['外廊',25,room.views[1],room.scene]]:[]),
 ...(stair?[['留言楼梯',13,stair.views[0],stair.scene]]:[]),
 ['书法墙',16,[503.37,4,597.88,500.11,3.35,608.88,48]],
 ['园石',19,[509.49,3.3,607.84,511.57,2.9,598.81,54]],
 ['石径',20,[428.92,3.61,584.29,444.24,2.69,586.86,54]]
];
const wall=document.querySelector('#dCard img'),caption=document.querySelector('#dCard span'), btns=[];

const starIndex=items.length;
const showpiece=makeExhibition();
items.push(['球星展',23,showpiece.view('front')]);
const eye=new T.PerspectiveCamera(46,1,.04,2200);

let index=0,dist=1,ct=new T.Vector3(),a=0,b=0,lens=50,dual=false,pressed=null,dusk=false;
const sunset=new T.TextureLoader().load(refs[1],()=>{if(window.__detail?.active&&dusk)paintDetail()});
sunset.colorSpace=T.SRGBColorSpace;sunset.offset.set(.018,.543);sunset.repeat.set(.517,.296);
function light(state){
 if(state===dusk)return;
 dusk=state;
 if(state){
  sun.position.copy(sun.target.position).add(new T.Vector3(-285,259,692));sun.intensity=3;sun.color.set(0xffbc81);
  hemi.intensity=1.49;hemi.color.set(0xf6e9f3);hemi.groundColor.set(0xbdb0b3);scene.fog.color.set(0xe9c2a4);
  renderer.shadowMap.needsUpdate=true;
 }else{hemi.color.set(0xe4efff);hemi.groundColor.set(0xb8b9b9);scene.fog.color.set(0xd7dfdf);setLight(sunIndex)}
 el('dLight').textContent=state?'晚霞':presetsSun[sunIndex][0];
}
function paintDetail(){
 if(!detail.active)return;
 let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 let interior=items[index][3],aspect=w/h;
 eye.aspect=aspect;eye.fov=clamp(2*Math.atan(Math.tan(lens*rad/2)*Math.max(1,Math.min(1.33/aspect,interior?1.32:1.93)))/rad,16,104);
 const showScale=index===starIndex?Math.max(1,1.64/aspect):1;
 if(index===starIndex)eye.fov=lens;
 const d=dist*showScale;
 eye.position.set(ct.x+d*S(a)*C(b),ct.y+d*S(b),ct.z+d*C(a)*C(b));
 if(!interior)eye.position.y=Math.max(1.6,eye.position.y);
 eye.lookAt(ct);eye.updateProjectionMatrix();
 if(interior){renderer.render(interior,eye)}
 else{scene.fog.density=dusk?.0021:.00166;scene.background=dusk?sunset:skymap;renderer.render(scene,eye)}
}
function compareDetail(state){
 dual=state;el('dCard').hidden=!state;document.body.classList.toggle('showRef',state);
 el('dRef').classList.toggle('picked',state);el('dRef').textContent=state?'收起原照':'对照原照';
 if(dual){wall.src=refs[items[index][1]];caption.textContent='实景照片  /  '+items[index][0]}
 resize()
}
function show(i){
 const [name,num,v,indoor]=items[i];index=i;
 const [x,y,z,u,vv,r,angle]=v;
 ct.set(u,vv,r);
 a=Math.atan2(x-u,z-r);dist=Math.hypot(x-u,y-vv,z-r);b=Math.asin((y-vv)/dist);lens=angle;
 btns.forEach((e,j)=>e.classList.toggle('picked',i===j));
 el('dLight').hidden=!!indoor;el('dHelp').textContent=(indoor?'室内示意 · 楼栋未定位':[5,9,10,11].includes(i)?name+' · 位置估测':'老一中 · '+name)+'　/　拖动旋转，滚轮缩放，点同一地点复位';
 showpiece.sync(i===starIndex);if(!indoor)light(i===1||i===0);
 if(i===starIndex){
  sun.position.copy(sun.target.position).add(new T.Vector3(479,550,575));
  sun.color.set(0xffedd6);sun.intensity=2.25;
  renderer.shadowMap.needsUpdate=true;
 }else if(!indoor&&!dusk)setLight(sunIndex);
 compareDetail(dual)
}
function close(skip=false){
 detail.active=false;pressed=null;showpiece.sync(false);light(false);
 document.body.classList.remove('gallery','showRef');
 if(!skip)el('all').click();
 resize()
}
function start(){
 if(window.roaming)leaveWalk();
 if(document.body.classList.contains('split'))el('compare').click();
 if(document.body.classList.contains('coPicking'))el('coOpen').click();
 if(document.body.classList.contains('coActive'))el('coOpen').click();
 if(window.__play?.active)action('exit');detail.active=true;
 document.body.classList.add('gallery');show(index)
}
const detail=window.__detail={active:false,show,close,paint:paintDetail,start,showpiece};
for(const [i,it] of items.entries()){const b=document.createElement('button');b.textContent=it[0];b.onclick=()=>show(i);btns.push(b);el('dTrack').appendChild(b)}
el('dTrack').prepend(btns[starIndex]);
const displayCss=document.createElement('style');document.head.appendChild(displayCss);
displayCss.textContent='#showcase{display:flex;pointer-events:auto;position:absolute;top:81px;left:50%;transform:translateX(-50%);align-items:center;gap:3px;background:var(--ivory);border-radius:13px;box-shadow:var(--shadow);padding:4px}\n#details #showcase button,#starPick{font:600 13px "Microsoft YaHei UI",sans-serif;padding:8px 13px;min-height:34px}\n#starPick{cursor:pointer;border:0;border-radius:8px;color:#163e34;background:#e2ebe5;max-width:143px}\n#details #dPlay{background:#e3fc69;color:#173f33}\n#details #dPlay:hover{background:#d8f44f}\n#details #dTrack button{padding:9px 11px}\n@media(max-width:980px){#dTrack{display:grid;grid-template-columns:repeat(5,1fr)}#details #dDock{width:min(95vw,560px)}#details #dTrack button{font-size:12px;padding:6px 5px}#showcase{top:66px}}\n@media(max-width:680px){#details #showcase button,#starPick{font-size:12px;padding:6px 9px}#starPick{max-width:116px}#details #dControls button{padding:8px 6px}#dTrack button{min-height:28px}#details #dHelp{font-size:10px}#showcase{top:62px;width:max-content}}\n@media(max-height:490px){#showcase{left:12px;transform:none;top:64px}#details #dHelp{display:none}#dDock{bottom:4px}#details #dTrack button{font-size:11px;padding:4px 5px;min-height:24px}#details #dTrack{display:flex}#details #dDock{width:97vw}}\n\n#pupilHud #toPitchExhibit{margin-left:auto;min-height:45px;font-size:13px}\n#pupilTop #pupilAreas{margin-left:auto}\n@media(max-width:940px){#pupilHud #toPitchExhibit{min-height:39px;font-size:12px;padding:0 8px}#pupilHud #pupilTitle{display:none}}\n@media(max-width:690px) and (min-height:520px){#pupilHud #pupilTitle{display:flex;font-size:13px}}\n@media(max-width:362px),(max-height:520px){#pupilHud #pupilTitle{display:none!important}}\n';
const starReturn=document.createElement('button');
starReturn.id='toPitchExhibit';starReturn.textContent='球星展';starReturn.className='paper';
starReturn.onclick=()=>{action('exit');index=starIndex;start()};
el('pupilTop').insertBefore(starReturn,el('pupilExit'));
open.textContent='实景与球星';
open.onclick=start;el('dPlay').onclick=()=>action('enter');el('dAll').onclick=()=>close();
el('dRef').onclick=()=>compareDetail(!dual);el('dLight').onclick=()=>{light(!dusk);paintDetail()};
for(const type of ['pointerdown','pointermove','pointerup','pointercancel','wheel']){
 canvas.addEventListener(type,e=>{
  if(!detail.active)return;
  e.stopImmediatePropagation();e.preventDefault();
  if(type==='pointerdown'){canvas.setPointerCapture(e.pointerId);pressed=[e.pointerId,e.clientX,e.clientY,e.button];return}
  if(type==='wheel')lens=clamp(lens*Math.exp(.00085*e.deltaY),16,83);
  else if(pressed?.[0]===e.pointerId&&type==='pointermove'){
   const x=e.clientX-pressed[1],y=e.clientY-pressed[2];
   if(pressed[3]||e.shiftKey){const t=dist*.001;ct.x-=t*x*C(a);ct.y+=t*y;ct.z+=t*x*S(a)}
   else if(items[index][3]){
    const p=eye.position.clone();a-=x*.0038;b=clamp(b-y*.0038,-1.44,1.44);ct.set(p.x-dist*S(a)*C(b),p.y-dist*S(b),p.z-dist*C(a)*C(b))
   }else{a-=x*.004;b=clamp(b+y*.003,-.43,1.47)}
   pressed[1]=e.clientX;pressed[2]=e.clientY
  }else{if(type!=='pointermove')pressed=null;return}
  paintDetail();
 },{capture:true,passive:false})
}
window.addEventListener('keydown',e=>{if(!detail.active)return;if(e.key==='Escape')close();if(e.key==='ArrowRight'||e.key==='ArrowLeft')show((index+items.length+(e.key==='ArrowRight'?1:-1))%items.length)});
if(!api.active&&location.hash==='#gallery')start();
})();


})();
