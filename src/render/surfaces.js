// RGB medians and six bands of local contrast. Reference files are never GPU inputs.
const campusProfile=/*material-profile*/{};
const campusGrain=(()=>{
 const n=256,buf=new Uint8Array(n*n*4);
 let state=180831;
 const sample=()=>((state=state*16807%2147483647)/2147483647)-.5;
 function channel(ch,key){
   const bands=campusProfile[key].slice(3),out=new Float32Array(n*n);
   const norm=Math.hypot(...bands);
   // Periodic multiscale noise, weighted by the measured contrast at each scale.
   bands.forEach((power,b)=>{
     const period=1<<b,size=n/period;
     const grid=Float32Array.from({length:size*size},sample);
     const at=(x,y)=>grid[(y%size)*size+(x%size)];
     const ease=x=>x*x*(3-2*x);
     for(let j=0;j<n;j++)for(let i=0;i<n;i++){
       const x=Math.floor(i/period),y=Math.floor(j/period);
       const u=ease(i/period-x),v=ease(j/period-y);
       const a=at(x,y)*(1-u)+at(x+1,y)*u;
       const d=at(x,y+1)*(1-u)+at(x+1,y+1)*u;
       out[j*n+i]+=((1-v)*a+v*d)*power/norm;
     }
   });
   for(let i=0;i<n*n;i++)buf[4*i+ch]=Math.min(255,Math.max(0,128+out[i]*168));
 }
 ['road','wall','leaf','stone'].forEach((name,ch)=>channel(ch,name));
 const tex=new T.DataTexture(buf,n,n,T.RGBAFormat);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
 tex.generateMipmaps=true;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 tex.needsUpdate=true;return tex;
})();
// Use relative colour, not the original exposure. The engine lights each surface.
function sampleTint(key,amount){
 const [r,g,b]=campusProfile[key],m=.299*r+.587*g+.114*b;
 return new T.Vector3(...[r,g,b].map(v=>1+amount*(v/m-1)));
}

const lightRows={value:new T.Vector4(0,0,0,0)},tripNight={value:0},canopyTime={value:0};
