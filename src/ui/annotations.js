;(()=>{
'use strict';
const key='yx-campus-notes-v1', add=(parent,tag,id,text)=>{
 const node=document.createElement(tag);if(id)node.id=id;if(text)node.textContent=text;parent.append(node);return node;
};
const body=document.body,btn=(parent,id,text,fn)=>{const b=add(parent,'button',id,text);b.type='button';b.onclick=fn;return b;};
add(body,'style',null,[
'#coOpen,#coBox,#coTip{position:fixed;right:12px;z-index:24;background:#fbfdf8f7;color:#174339;box-shadow:0 4px 18px #122b3026;border-radius:11px;font:13px/1.48 "Microsoft YaHei",sans-serif}',
'#coOpen{top:110px;width:104px;height:37px;padding:4px}#coOpen.on,#coBox .primary{color:white;background:#175349}',
'#coBox{top:154px;width:min(318px,95vw);max-height:calc(100dvh - 164px);overflow:auto;overscroll-behavior:contain;padding:12px}#coBox [hidden],#coBox[hidden],#coTip[hidden]{display:none!important}',
'#coBox button{padding:7px 9px;font-size:13px;background:#e4efe9;border-radius:7px}#coBox button:hover{box-shadow:inset 0 0 0 2px #26836b66}#coBox input,#coBox textarea{font:inherit;background:white;border:1px solid #b5cdc3;border-radius:6px;color:#15312d;padding:7px;min-width:0;width:100%;resize:vertical}',
'#coBox .row{display:flex;align-items:center;gap:6px;margin:6px 0}#coBox .row>button{flex-shrink:0}#coBox .grow{flex:1}#coList{max-height:31vh;overflow:auto;overscroll-behavior:contain}#coList .row{border-top:1px solid #dbe3df;margin:0;padding:5px 0}#coList .jump{background:none;flex:1;min-width:0;text-align:left;overflow-wrap:anywhere}#coList .jump span{display:block;font-size:11px;color:#527666}#coList .remove{color:#8a3928;background:#f9eee8}',
'#coStatus{color:#536d63;font-size:12px;margin-top:6px;overflow-wrap:anywhere}#coTip{top:154px;padding:8px 12px;max-width:min(295px,80vw);pointer-events:none}body.fp #walkHelp{top:156px}body.coPicking #view{cursor:crosshair}body.coActive.fp #walkHelp{display:none}',
'#coPins{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:6}#coPins button{position:absolute;transform:translate(-50%,-100%);background:#18685c;color:#fff;padding:3px 8px;min-width:25px;font-size:13px;border-radius:14px 14px 14px 1px;border:2px solid white;box-shadow:0 2px 5px #10291f77;pointer-events:auto}#coPins button.hot{background:#c4421b;z-index:2}#coPins button[hidden]{display:none}.coPicking #coPins button{pointer-events:none}',
'@media(max-width:610px),(max-height:520px){#coOpen{top:48px;right:1vw;width:96px;height:33px;font-size:12px}#coBox,#coTip{top:87px;right:1vw}#coBox{max-height:calc(100dvh - 98px)}#coBox input,#coBox textarea{font-size:16px}body.fp #walkHelp{top:87px}#coTip{max-width:93vw}}',
'@media(min-width:611px) and (max-height:520px){#coOpen{top:18px;right:240px}#coBox,#coTip{top:62px;right:240px}}'
].join('\n'));
const id=()=>Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('');
let owner=id(), notes=[],deleted=[],active=false,picking=false,draft=null,selected='',local=true;
const camera=()=>window.roaming||view.lens?pc:cam;
const open=btn(body,'coOpen','协作标注',()=>toggle(!active)),box=add(body,'section','coBox'),tip=add(body,'div','coTip'),pins=add(body,'div','coPins');
box.setAttribute('aria-label','协作标注');tip.hidden=box.hidden=pins.hidden=true;
function row(parent){const r=add(parent,'div');r.className='row';return r}
const h=row(box),count=add(h,'strong');count.className='grow';
const start=btn(h,'coStart','开始标记',()=>{picking=true;draft=null;refresh()});start.className='primary';
const name=add(box,'input','coName');name.placeholder='你的署名（最多 16 字）';name.maxLength=16;name.setAttribute('aria-label','署名');
const editor=add(box,'div','coEditor'),message=add(editor,'textarea','coText');message.placeholder='写下这个位置需要修改的地方';message.maxLength=180;message.rows=3;message.style.marginTop='7px';
const act=row(editor);btn(act,'coSave','保存标注',save).className='primary';btn(act,'coCancel','取消',()=>{draft=null;message.value='';refresh()});
const tools=row(box);btn(tools,'coImport','导入合并',()=>file.click());btn(tools,'coExport','导出 JSON',download);
const file=add(box,'input','coFile');file.type='file';file.accept='.json,application/json';file.hidden=true;
const status=add(box,'div','coStatus'),list=add(box,'div','coList');status.setAttribute('role','status');
const finite=n=>Number.isFinite(n)&&Math.abs(n)<1e6;
const uid=s=>typeof s==='string'&&/^[0-9a-f]{32}$/.test(s);
function clean(n){
 if(!n||!uid(n.owner)||!uid(n.id))throw Error('标注编号无效');
 if(n.deleted===true)return {owner:n.owner,id:n.id,deleted:true};
 if(typeof n.name!=='string'||!n.name.trim()||n.name.length>16||typeof n.text!=='string'||!n.text.trim()||n.text.length>180||!Number.isSafeInteger(n.time)||n.time<0||n.time>8640000000000000)throw Error('标注内容无效');
 if(!Array.isArray(n.point)||n.point.length!==3||!n.point.every(finite)||typeof n.place!=='string'||!Object.hasOwn(presets,n.place))throw Error('位置无效');
 const v=n.view,w=n.walk;
 if(!v||![v.x,v.z,v.a,v.t,v.d].every(finite)||v.d<1||v.d>10000||!Number.isInteger(v.lens)||v.lens<0||v.lens>7||(w&&![w.x,w.z,w.y,w.a,w.b].every(finite)))throw Error('视角无效');
 return {owner:n.owner,id:n.id,name:n.name,text:n.text,time:n.time,point:n.point,place:n.place,view:{x:v.x,z:v.z,a:v.a,t:v.t,d:v.d,lens:v.lens},walk:w?{x:w.x,z:w.z,a:w.a,b:w.b,y:w.y}:null};
}
const token=n=>n.owner+n.id;
function merge(data,restore=false){
 if(data?.format!==key||!Array.isArray(data.records)||data.records.length>2000)throw Error('请选择本模型导出的 JSON 文件（最多 2000 条）');
 const incoming=data.records.map(clean),all=new Map([...notes,...deleted].map(n=>[token(n),n]));
 for(const r of incoming)if(!all.has(token(r))||r.deleted)all.set(token(r),r);
 if(all.size>2000)throw Error('合并后超出 2000 条');
 notes=[...all.values()].filter(r=>!r.deleted).sort((a,b)=>b.time-a.time);deleted=[...all.values()].filter(r=>r.deleted);
 if(restore&&uid(data.device)){owner=data.device;name.value=String(data.alias||'').slice(0,16)}
}
const pack=()=>({format:key,records:[...notes,...deleted]});
function store(){try{localStorage.setItem(key,JSON.stringify({...pack(),device:owner,alias:name.value}));local=true}catch{local=false}}
try{const prev=localStorage.getItem(key);if(prev)merge(JSON.parse(prev),true)}catch{local=false}
name.onchange=store;
function say(t){status.textContent=t+(local?'':' 当前浏览器未能保存，请及时导出。')}
function toggle(on){
 if(active&&picking){picking=false;refresh();return}
 active=on;refresh();
}
function refresh(info=''){
 body.classList.toggle('coPicking',picking);body.classList.toggle('coActive',active);
 open.classList.toggle('on',active);open.textContent=picking?'取消标记':active?'收起标注':'协作标注';
 box.hidden=!active||picking;tip.hidden=!picking;pins.hidden=!active;
 tip.textContent='点选模型上的位置，按 Esc 取消';count.textContent='协作标注 · '+notes.length;
 editor.hidden=!draft;start.hidden=!!draft;tools.hidden=!!draft;list.hidden=!!draft;
 say(info||(draft?'确认署名和内容后保存。':'本地保存。互发 JSON 后导入合并，重复导入会去重。'));
 list.replaceChildren();pins.replaceChildren();
 notes.forEach((n,i)=>{
  const r=row(list),b=btn(r,null,(i+1)+' · '+n.text,()=>jump(n));b.className='jump';
  add(b,'span',null,n.name+' · '+el(n.place).textContent+' · '+new Date(n.time).toLocaleDateString('zh-CN'));
  if(n.owner===owner)btn(r,null,'删除',()=>{
   if(!confirm('删除这条标注？再次导出后，可将删除同步给对方。'))return;
   notes=notes.filter(x=>x!==n);deleted.push({id:n.id,owner,deleted:true});store();refresh('已删除。导出后发给对方即可同步。')
  }).className='remove';
  pin(n,i+1);
 });
 if(draft)pin(draft,'+');
 position();
}
function pin(n,number){
 const b=btn(pins,null,String(number),()=>{if(draft)return;selected=n.id;refresh(n.name+' · '+n.text);list.children[notes.indexOf(n)]?.scrollIntoView({block:'nearest'})});
 b.title=n.text?n.name+' · '+n.text:'新标注';b.classList.toggle('hot',n===draft||n.id===selected);b.xyz=new T.Vector3(...n.point)
}
function position(){
 if(!active||!pins.childElementCount)return;
 const r=canvas.getBoundingClientRect(),c=camera();
 for(const b of pins.children){
  const p=b.xyz.clone().project(c);
  b.hidden=!(Math.abs(p.x)<=1&&Math.abs(p.y)<=1&&Math.abs(p.z)<=1);
  if(!b.hidden){b.style.left=r.left+(p.x+1)*r.width/2+'px';b.style.top=r.top+(1-p.y)*r.height/2+'px'}
 }
}
const after=scene.onAfterRender;scene.onAfterRender=function(...args){if(after)after.apply(this,args);position()};
function jump(n){
 if(window.roaming)leaveWalk();
 el(n.place).click();view={...n.view};
 if(n.walk){startWalk();walkPose={...n.walk}}
 selected=n.id;draw();refresh(n.name+' · '+n.text);
 const b=pins.children[notes.indexOf(n)];if(!b||b.hidden){say('已回到记录视角。屏幕比例不同，可调整缩放。');return}
 const a=b.getBoundingClientRect(),r=box.getBoundingClientRect();
 if(a.right>r.left&&a.top<r.bottom&&a.bottom>r.top){
  box.hidden=true;open.textContent='标注列表';tip.textContent=n.name+' · '+n.text;tip.hidden=false;
  setTimeout(()=>{if(box.hidden&&!picking)tip.hidden=true},2300)
 }
}
open.onclick=()=>{if(active&&box.hidden&&!picking)refresh();else toggle(!active)};
window.addEventListener('pointerdown',e=>{
 if(!picking||!canvas.contains(e.target)||e.button!==0)return;
 e.preventDefault();e.stopImmediatePropagation();drag=walkDrag=null;
 const r=canvas.getBoundingClientRect(),ray=new T.Raycaster(),c=camera();
 ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),c);
 const candidates=[];scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&o.material?.opacity!==0)candidates.push(o)});
 const hit=ray.intersectObjects(candidates,false).find(h=>Math.abs(h.point.clone().project(c).z)<=1);
 if(!hit){tip.textContent='没有点中模型，请换一个位置。';return}
 draft={point:hit.point.toArray(),place:document.querySelector('#menu button.on').id,view:{...view,lens:view.lens||0},walk:window.roaming?{...walkPose}:null};
 picking=false;refresh();box.scrollTop=0;(name.value.trim()?message:name).focus();
},true);
box.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&e.ctrlKey&&draft)save()});
window.addEventListener('keydown',e=>{if(picking&&e.key==='Escape'){e.stopImmediatePropagation();picking=false;refresh()}},true);
function save(){
 if(!draft)return;
 if(!name.value.trim()||!message.value.trim()){say('请填写署名和标注内容。');return}
 if(notes.length+deleted.length>=2000){say('记录已满，请先导出。');return}
 const n={...draft,id:id(),owner,name:name.value.trim(),text:message.value.trim(),time:Date.now()};
 notes.unshift(n);selected=n.id;draft=null;message.value='';store();refresh('已保存。通过导出 JSON 与对方交换。');list.scrollTop=0;
}
function download(){
 const url=URL.createObjectURL(new Blob([JSON.stringify(pack(),null,2)],{type:'application/json'})),a=add(body,'a');a.href=url;a.download='永兴校园标注-'+new Date().toISOString().replace(/\D/g,'').slice(0,14)+'.json';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
file.onchange=async()=>{
 const f=file.files[0];file.value='';if(!f)return;
 try{if(f.size>5e6)throw Error('文件超过 5 MB');const data=JSON.parse(await f.text());merge(data);store();refresh('已合并去重，现有 '+notes.length+' 条标注。')}
 catch(e){say(e instanceof SyntaxError?'JSON 格式错误，原标注已保留。':e.message)}
};
})();


