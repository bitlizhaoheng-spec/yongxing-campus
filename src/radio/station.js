// 校园广播。只有操控角色站到台前时才能控制节目，离开后保留播放。
;(()=>{
 const school=window.__play, $=id=>document.getElementById('radio'+id);
 const panel=$('Panel'),opener=$('Open'),listen=$('Listen'),audio=$('Audio');
 const sound=window.campusSound.connect(audio);
 const icons={
  radio:'M9 9a4.3 4.3 0 0 0 0 6M15 9a4.3 4.3 0 0 1 0 6M6 6a8.5 8.5 0 0 0 0 12M18 6a8.5 8.5 0 0 1 0 12M12 11a1 1 0 1 0 .01 0M12 13v8M9 21h6',
  close:'M6 6l12 12M6 18L18 6',plus:'M5 12h14M12 5v14',
  play:'M6.5 3.8v16.4L20 12Z',pause:'M6 4h4v16H6ZM14 4h4v16h-4Z',
  prev:'M5 5v14M19 5L8 12l11 7Z',next:'M19 5v14M5 5l11 7-11 7Z',
  volume:'M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6M16 15l6-6',
  loop:'M17 2l4 4-4 4M21 6H8a5 5 0 0 0-5 5M7 22l-4-4 4-4M3 18h13a5 5 0 0 0 5-5'
 };
 function icon(key){
  return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[key]+'"/></svg>';
 }
 for(const node of document.querySelectorAll('#radioPanel [data-icon],#radioOpen [data-icon]')){
  node.innerHTML=icon(node.dataset.icon);
 }
 function label(button,key,title){
  button.innerHTML=icon(key);
  button.title=title;button.setAttribute('aria-label',title);
 }
 const visit=document.createElement('button');
 visit.id='radioVisit';visit.innerHTML=icon('radio')+'去广播站';
 visit.onclick=()=>school.visitRadio();
 el('walkInside').before(visit);
 const list=[],bell={title:'校园试铃',file:window.campusSound.bell()};
 let track=bell,url='',loop=false,muted=false,live=false,meterTimer=0;
 let returnTo=null,returnTime=0,wasPlaying=false;
 const canUse=s=>s.active&&!s.photo&&s.air<.1&&Math.abs(s.y-5.875)<.25&&
   !school.inTransit()&&!el('walkingBar').hidden&&el('pupilEditShade').hidden&&
   Math.hypot(s.x-school.radioDesk[0],s.z-school.radioDesk[1])<3.36;
 const position=()=>list.indexOf(track);
 const volume=()=>muted?0:Number($('Gain').value)/100;
 function sync(){
  const s=school.status(),near=canUse(s);
  if(!near&&panel.open)panel.close();
  const hide=!near||panel.open;
  if(opener.hidden!==hide)opener.hidden=hide;
  const hidden=!live||panel.open||near||document.body.matches('.inPractice,.gallery,.split,.coActive,.legacy,.fp');
  if(listen.hidden!==hidden)listen.hidden=hidden;
  if(!audio.paused||live)sound.update(s,volume());
 }
 function show(){
  if(panel.open||!canUse(school.status()))return;
  school.clearInput();panel.showModal();sync();school.paint();
  panel.scrollTop=0;showTime();meter();
  meterTimer=setInterval(meter,75);
 }
 function meter(){sound.meter($('Meter'),live)}
 function close(){panel.close()}
 panel.addEventListener('close',()=>{
  clearInterval(meterTimer);meterTimer=0;sync();opener.blur();if(school.active)school.paint();
 });
 panel.addEventListener('click',e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
 });
 opener.onclick=show;$('Close').onclick=close;
 window.addEventListener('keydown',e=>{
  if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
  if(panel.open){
   e.stopImmediatePropagation();
   if(e.code==='Escape'||e.code==='KeyB'){
    e.preventDefault();if(!e.repeat)close();
   }
  }else if(e.code==='KeyB'&&!e.repeat&&!/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName)&&canUse(school.status())){
   e.preventDefault();e.stopImmediatePropagation();show();
  }
 },true);
 function note(text=''){
  $('Msg').textContent=text;$('Msg').hidden=!text;
 }
 const pad=n=>String(Math.floor(n)).padStart(2,'0');
 const fmt=s=>Number.isFinite(s)?pad(s/60)+':'+pad(s%60):'--:--';
 function progress(range){
  range.style.setProperty('--progress',(range.value/range.max*100)+'%');
 }
 function showTime(){
  const seek=$('Seek'),duration=audio.duration,t=audio.currentTime;
  seek.disabled=!Number.isFinite(duration)||duration<=0;
  seek.value=seek.disabled?0:Math.round(t/duration*1000);
  progress(seek);
  $('Time').textContent=fmt(t);$('Total').textContent=fmt(duration);
 }
 function setLive(playing){
  const changed=live!==playing;
  live=playing;
  panel.classList.toggle('onAir',playing);
  $('State').textContent=playing?'播出中':audio.error?'无法播放':audio.currentTime&&!audio.ended?'已暂停':'待机';
  label($('Play'),playing?'pause':'play',playing?'暂停':'播放');
  window.radioBooth.setLive(playing);
  if(changed){
   if(school.active)school.paint();else if(!window.__detail?.active&&!document.body.classList.contains('inPractice'))draw();
  }
  sync();
 }
 function listening(){
  const quiet=volume()===0;
  label($('Mute'),quiet?'mute':'volume',quiet?'恢复声音':'静音');
  $('Volume').textContent=Math.round(volume()*100)+'%';progress($('Gain'));
  label(listen,quiet?'mute':'volume',quiet?'恢复收听':'仅自己静音');
  const name=document.createElement('span');
  name.textContent=(quiet?'已静音 · ':'广播 · ')+track.title;
  listen.append(name);
  listen.setAttribute('aria-label',listen.title+'，'+track.title);
  sound.update(school.status(),volume());
 }
 function drawList(){
  const box=$('Tracks');box.replaceChildren();
  $('Track').textContent=track.title;$('Track').title=track.title;
  $('Count').textContent=list.length;$('Empty').hidden=list.length>0;
  for(const [i,item] of list.entries()){
   const row=document.createElement('li'),go=document.createElement('button'),remove=document.createElement('button');
   row.setAttribute('aria-current',String(item===track));
   const n=document.createElement('i'),name=document.createElement('span');
   n.textContent=pad(i+1);name.textContent=item.title;go.title=item.title;
   go.append(n,name);go.onclick=()=>{load(item);play()};
   label(remove,'close','移除 '+item.title);
   remove.onclick=()=>{
    list.splice(i,1);
    if(item===returnTo)returnTo=null;
    if(item===track){
     const resume=!audio.paused&&list.length;
     load(list[i%list.length]||bell);if(resume)play();
    }else drawList();
   };
   row.append(go,remove);box.append(row);
  }
  for(const key of ['Prev','Next','Repeat'])$(key).disabled=!list.length;
  if(panel.open)box.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
 }
 function load(item){
  audio.pause();
  if(url)URL.revokeObjectURL(url);
  track=item;
  if(item!==bell)returnTo=null;
  url=URL.createObjectURL(item.file);
  audio.src=url;
  note();showTime();drawList();listening();setLive(false);
 }
 function play(){
  if(audio.error)load(track);
  if(audio.ended)audio.currentTime=0;
  note();sound.unlock();sound.update(school.status(),volume());
  const requested=url;
  audio.play().catch(error=>{
   if(requested!==url||error.name==='AbortError')return;
   note(error.name==='NotAllowedError'?'请再按一次播放。':'这首音频无法播放，请换一首或选择 MP3、WAV 格式。');
   setLive(false);
  });
 }
 function skip(dir){
  if(!list.length)return;
  let i=position();if(i<0)i=dir===1?-1:0;
  load(list[(i+dir+list.length)%list.length]);play();
 }
 $('Files').onchange=e=>{
  const files=Array.from(e.target.files);e.target.value='';
  const first=list.length;
  for(const file of files){
   if(!file.size||!(/^audio\//i.test(file.type)||/\.(mp3|wav|m4a|ogg|flac|opus|aac)$/i.test(file.name)))continue;
   list.push({file,title:file.name.replace(/\.[^.]+$/,'')||file.name});
  }
  if(first===list.length){if(files.length)note('请选择非空的音频文件。');return}
  if(!first||track===bell)load(list[first]);else drawList();
  if(list.length-first<files.length)note('已略过空文件或非音频文件。');
 };
 $('Add').onclick=()=>$('Files').click();
 $('Play').onclick=()=>{if(audio.paused)play();else audio.pause()};
 $('Next').onclick=()=>skip(1);$('Prev').onclick=()=>skip(-1);
 $('Repeat').onclick=()=>{
  loop=!loop;$('Repeat').setAttribute('aria-pressed',String(loop));
  $('Repeat').title=loop?'关闭列表循环':'列表循环';
 };
 $('Bell').onclick=()=>{
  if(track!==bell){
   returnTo=track;returnTime=audio.currentTime;wasPlaying=!audio.paused;
   load(bell);
  }else audio.currentTime=0;
  play();
 };
 $('Seek').oninput=e=>{
  if(Number.isFinite(audio.duration))audio.currentTime=audio.duration*Number(e.target.value)/1000;
  progress(e.target);
 };
 $('Gain').oninput=()=>{muted=false;listening()};
 listen.onclick=$('Mute').onclick=()=>{
  if(Number($('Gain').value)===0){$('Gain').value=55;muted=false}else muted=!muted;
  listening();
 };
 audio.addEventListener('playing',()=>{if(!audio.paused)setLive(true)});
 audio.addEventListener('pause',()=>{if(audio.paused)setLive(false)});
 for(const type of ['timeupdate','durationchange','seeked'])audio.addEventListener(type,showTime);
 audio.addEventListener('error',()=>{note('读取音频失败，请重新选择文件或换一首。');setLive(false)});
 audio.addEventListener('ended',()=>{
  if(track===bell){
   if(returnTo&&list.includes(returnTo)){
    load(returnTo);audio.currentTime=returnTime;if(wasPlaying)play();
   }else if(list.length)load(list[0]);
   else{audio.currentTime=0;setLive(false)}
  }else if(position()+1<list.length||loop)skip(1);
  else{audio.currentTime=0;setLive(false)}
 });
 load(bell);
 if(location.hash==='#radio')school.visitRadio(true);
 sync();setInterval(sync,110);
})();
