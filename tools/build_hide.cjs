// Run node tools/build_hide.cjs after editing src/hide/source or campus geometry.
'use strict';
const fs = require('node:fs'), path = require('node:path');
const dest = path.join(__dirname,'../dist/hide');
const src = path.resolve(__dirname,'../src');
const read = name => fs.readFileSync(path.join(src,name),'utf8').replace(/\r\n/g,'\n');
const own = name => fs.readFileSync(path.join(src,'hide/source',name),'utf8').replace(/\r\n/g,'\n');
const save = (file, data) => fs.writeFileSync(path.join(dest,file),data);
fs.mkdirSync(dest,{recursive:true});
function rewrite(body, key, value){
 if(!body.includes(key)) throw Error('Campus source changed: '+key);
 return body.replace(key,()=>value);
}
const vendor = read('vendor/three-header.html').replace('<script>','')+read('vendor/three.min.js');
const campus = read('order.txt').trim().split('\n').filter(s=>s.startsWith('campus/'));
let world = campus.map(read).join('\n').split('const gardenViews=')[0];
world=world.replace(/const src=\{16:[\s\S]*?function surface\(/,
  "function material(k){return new T.MeshStandardMaterial({color:k===20?0xd9d6ca:0x898376,roughness:1})}\n function surface(");
world = world.slice(world.indexOf('const rad=Math.PI'));
world = rewrite(world,'for(let v of [-34.5,34.5]){',
  'for(let v of [-34.5,34.5]){ if(v>0){\n'+
  'for(let k=-12;k<=12;k++) if(Math.abs(k)!==4)p(4*k,v,.18,.18,2.1,steel,.62);\n'+
  'for(let h of [1.18,2.55])for(let [x,w] of [[-34,28],[0,24],[34,28]])p(x,v,w,.16,.16,steel,h);continue;}\n');
// Keep the nearby campus. Avoid allocating the entire neighboring school's vertex arrays.
world = rewrite(world,'a,col){let k=paint(col)', 'a,col){if(g===ball||g===cube||g===cyl||g.attributes.position.count<550){const pad=Math.max(w,d,h,1)*1.6; if(x!==0 && (x<241-pad||x>618+pad||z<340-pad||z>737+pad))return;}let k=paint(col)');
world += '\n'+read('render/overview.js').split('renderer.shadowMap.needsUpdate=true;')[0];
if(world.includes('@@asset:')) throw Error('Unexpected texture reference');
// Use the exact vertex positions for the room simulation. A canvas stub only
// skips painted signs: no material with a texture is used for collision.
const lib = {};
new Function('module','exports',vendor)({exports:lib},lib);
const stub = new Proxy({}, {get:(obj,key)=>obj[key]??(()=>stub)});
const doc = {createElement:()=>({getContext:()=>stub})};
const scene = new lib.Scene();
new Function('T','scene','document',world)(lib,scene,doc);
const solids=[];
for(const mesh of scene.children){
 if(!mesh.isMesh || mesh.userData.groundPaint || !mesh.material.vertexColors || mesh.material.map ||
    /枝梢|细叶/.test(mesh.name) || mesh.geometry.index)continue;
 const src=mesh.geometry.attributes.position.array;
 const out=[];
 for(let i=0;i<src.length;i+=9){
  if(Math.max(src[i],src[i+3],src[i+6])<323 || Math.min(src[i],src[i+3],src[i+6])>526 ||
     Math.max(src[i+2],src[i+5],src[i+8])<451 || Math.min(src[i+2],src[i+5],src[i+8])>625)continue;
  const a=src[i+1],b=src[i+4],c=src[i+7],lo=Math.min(a,b,c),hi=Math.max(a,b,c);
  if(lo>7.5||hi<-.05)continue;
  if(hi-lo<.003){if(hi>2||mesh.userData.obstacleOnly)continue}
  else {
    if(hi<.6 || hi-lo<.12 || mesh.userData.floorOnly)continue;
    const x=src[i+3]-src[i],z=src[i+5]-src[i+2],u=src[i+6]-src[i],v=src[i+8]-src[i+2];
    if((x*v-z*u)**2>.0016*Math.max(x*x+z*z,u*u+v*v,(u-x)**2+(v-z)**2))continue;
  }
  for(let j=0;j<9;j++)out.push(src[i+j]);
 }
 if(out.length)solids.push([mesh.userData,Buffer.from(new Float32Array(out).buffer).toString('base64')]);
}
const collisions = read('navigation/collisions.js');
const ground = collisions+'\nconst solids='+JSON.stringify(solids)+';\n'+
 'module.exports=makeGround({children:solids.map(([userData,s])=>{const b=Buffer.from(s,"base64");return {isMesh:true,userData,material:{vertexColors:true},geometry:{attributes:{position:{array:new Float32Array(b.buffer,b.byteOffset,b.length/4)}}}}})});';
save('ground.cjs',ground);
console.log('Collision geometry',solids.length,ground.length);
if(process.argv.includes('--ground-only'))process.exit(0);
const engine=own('arena.js')+'\n'+own('game.js');
save('engine.cjs',"'use strict';\nconst ground=require('./ground.cjs');\n"+engine+"\nconst arena=hideArena(ground);module.exports={createGame,arena};");
const pupils=read('actors/student-surface.js')+'\n'+read('actors/pupils.js')+'\n})();\n';
const page=own('shell.html').replace('/*styles*/',()=>own('style.css'))
 .replace('/*vendor*/',()=>vendor)
 .replace('/*code*/',()=>[
 "'use strict'; const T=THREE, scene=new T.Scene();",world,pupils,collisions,
 'const ground=makeGround(scene);',engine,'const arena=hideArena(ground);',
 own('models.js'),own('view.js'),own('client-main.js')
 ].join('\n'));
if(page.includes('@@asset:'))throw Error('Unresolved asset');
save('index.html',page);
{
 const folder=path.join(src,'hide');
 fs.mkdirSync(folder,{recursive:true});
 // The iframe has no server URL. Embed it in the same private trial as the
 // campus, so an invitation needs only the existing page and its WebSocket.
 const data=Buffer.from(page,'utf8').toString('base64');
 fs.writeFileSync(path.join(folder,'embedded.js'),
   "\nfunction campusHideDocument(){const raw=atob('"+data+"');return new TextDecoder().decode(Uint8Array.from(raw,c=>c.charCodeAt(0)))}\n");
 for(const file of ['ground.cjs','engine.cjs'])fs.copyFileSync(path.join(dest,file),path.join(folder,file));
}
console.log('Ready:', Buffer.byteLength(page),'bytes,',campus.length,'campus fragments.');
