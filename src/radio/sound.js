// 设备试铃是单个金属电铃的敲击声。只生成本地非音乐音效，歌单由玩家选择。
;(()=>{
function bell(){
 const hz=22050,n=hz*4,data=new ArrayBuffer(44+n*2),v=new DataView(data);
 const mark=(p,s)=>Array.from(s).forEach((c,i)=>v.setUint8(p+i,c.charCodeAt(0)));
 const write=(p,x)=>v.setUint32(p,x,true);
 const short=(p,x)=>v.setUint16(p,x,true);
 mark(0,'RIFF');write(4,n*2+36);mark(8,'WAVEfmt ');write(16,16);
 short(20,1);short(22,1);write(24,hz);write(28,hz*2); // PCM，单声道
 short(32,2);short(34,16);mark(36,'data');write(40,n*2);
 const pcm=new Float32Array(n);
 // 非谐振分量和渐弱尾音，模拟弹簧锤反复敲击同一片金属。
 for(let j=0;j<23;j++){
  const hit=Math.round(hz*(.09*j+.003*Math.sin(j*1.8)));
  for(let i=0;i<hz*1.65;i++){
   const t=i/hz,w=2*Math.PI*t;
   const a=Math.sin(858*w)+.27*Math.sin(873*w);
   const b=.74*Math.sin(1873*w)+.36*Math.sin(2961*w)+.1*Math.sin(4823*w);
   pcm[hit+i]+=(a*Math.exp(-4.6*t)+b*Math.exp(-9*t))*Math.min(1,t*1300);
  }
 }
 for(let i=0;i<n;i++)v.setInt16(44+2*i,8500*Math.tanh(pcm[i]*.47),true);
 return new Blob([data],{type:'audio/wav'});
}
// Web Audio 在第一次按播放时启用。低通滤波模拟进楼后的隔墙声。
function connect(media){
 const Context=window.AudioContext||window.webkitAudioContext;
 const speakers=[-12,12].map(z=>move(296,336,-82.75,z,14));
 let ctx,out,filter,pan,analyser,spectrum,failed=false;
 function unlock(){
  if(!ctx&&Context&&!failed){
   try{
    ctx=new Context();
    out=ctx.createGain();filter=ctx.createBiquadFilter();analyser=ctx.createAnalyser();
    out.gain.value=0;filter.type='lowpass';filter.Q.value=-4;
    analyser.fftSize=512;analyser.smoothingTimeConstant=.72;
    spectrum=new Uint8Array(analyser.frequencyBinCount);
    pan=ctx.createStereoPanner?.();
    ctx.createMediaElementSource(media).connect(analyser).connect(filter).connect(out);
    if(pan)out.connect(pan).connect(ctx.destination);else out.connect(ctx.destination);
    media.volume=1;
   }catch(e){ctx?.close().catch(()=>{});ctx=null;analyser=null;failed=true}
  }
  if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});
 }
 function update(state,volume){
  let scale=.53,cut=17500,balance=0;
  if(state.active){
   const d=Math.min(...speakers.map(([x,z])=>Math.hypot(state.x-x,state.z-z,state.y+2.5-11.7)))/1.75;
   for(const [x,z] of speakers){
    const dx=x-state.x,dz=z-state.z;
    balance+=.32*(dz*Math.sin(state.yaw)-dx*Math.cos(state.yaw))/Math.hypot(dx,dz,10);
   }
   scale=1/Math.sqrt(1+(d/50)**2);
   cut=17500/(1+d/210);
   if(window.onSchoolLevel?.(state.x,state.z)){scale*=.4;cut=1100;balance*=.35}
  }
  const gain=Math.min(1,Math.max(0,scale*volume));
  if(ctx){
   out.gain.setTargetAtTime(gain,ctx.currentTime,.045);
   filter.frequency.setTargetAtTime(cut,ctx.currentTime,.11);
   if(pan)pan.pan.setTargetAtTime(balance,ctx.currentTime,.07);
  }else media.volume=gain;
 }
 function meter(canvas,playing){
  const g=canvas.getContext('2d');
  g.clearRect(0,0,144,52);
  if(analyser&&playing)analyser.getByteFrequencyData(spectrum);
  for(let i=0;i<16;i++){
   let level=0;
   if(playing&&analyser){
    for(let j=Math.floor(Math.pow(1.4,i));j<=Math.pow(1.4,i+1);j++)level=Math.max(level,spectrum[j]||0);
   }
   for(let k=0;k<8;k++){
    g.fillStyle=k===0||k*31<level?(k>5?'#ffbe68':'#def57b'):'#ffffff15';
    g.fillRect(i*9,46-k*6,6,4);
   }
  }
 }
 return {unlock,update,meter};
}
window.campusSound={bell,connect};
})();
