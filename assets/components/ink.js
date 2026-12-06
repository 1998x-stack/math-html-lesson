/* Math Lesson Ink v2.0 — no external dependencies. */
(()=>{
'use strict';
if(window.MathLessonInk)return;
const modes={pointer:'鼠标',red:'红笔',blue:'蓝笔',black:'黑笔',eraser:'橡皮擦'};
const colors={red:'#dc2626',blue:'#2563eb',black:'#18242f'};
const mounted=new WeakMap();
const mount=(opts={})=>{
 const stage=document.querySelector(opts.stage||'#stage');if(!stage)return null;if(mounted.has(stage))return mounted.get(stage);
 const slides=Array.from(stage.querySelectorAll('.slide'));if(!slides.length)return null;
 const host=document.querySelector('header');if(!host)return null;
 const id=String(opts.id||document.title),titles=slides.map((s,i)=>s.dataset.title||String(i+1));
 const identity=JSON.stringify([id,titles]);let hash=2166136261;for(let i=0;i<identity.length;i++)hash=Math.imul(hash^identity.charCodeAt(i),16777619);
 const key='math-lesson-ink:v2:'+id+':'+(hash>>>0).toString(16);
 const MAX_BYTES=4000000,MAX_POINTS=100000,MAX_OPS=2000;let message='',frame=0;
 let mode='pointer',width=3,active=null,current=-1,open=false,storage=null;
 const histories=slides.map(()=>({done:[],redo:[]}));
 function valid(a){return Array.isArray(a)&&a.length<=2000&&a.every(s=>s&& (s.mode==='clear'||(['red','blue','black','eraser'].includes(s.mode)&&[2,3,5,8].includes(s.width)&&Array.isArray(s.points)&&s.points.length>0&&s.points.length<=10000&&s.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<=1&&p[1]>=0&&p[1]<=20))));}
 function snapshot(){return {version:2,id,titles,pages:histories.map(h=>h.done)}}
 function decode(raw,legacy=false){if(typeof raw!=='string'||raw.length>MAX_BYTES)throw Error('批注文件过大');const v=JSON.parse(raw);if(!v||v.id!==id||!(v.version===2&&JSON.stringify(v.titles)===JSON.stringify(titles)||legacy&&v.version===1)||!Array.isArray(v.pages)||v.pages.length!==slides.length||!v.pages.every(valid)||v.pages.reduce((n,p)=>n+p.reduce((m,s)=>m+(s.points?.length||0),0),0)>MAX_POINTS)throw Error('课件不匹配或批注格式无效');return v.pages}
 function restore(pages){pages.forEach((s,i)=>{histories[i].done=s;histories[i].redo=[]})}
 try{const raw=localStorage.getItem(key);if(raw)restore(decode(raw));storage=true}catch{storage=false;message='本地记录不可读取；原记录未自动迁移'}
 const el=(tag,txt)=>{let e=document.createElement(tag);if(txt)e.textContent=txt;return e};
 const toggle=el('button','批注');toggle.type='button';toggle.className='ml-ink-toggle';toggle.setAttribute('aria-expanded','false');host.append(toggle);
 const panel=el('div');panel.className='ml-ink-panel';panel.hidden=true;panel.setAttribute('role','group');panel.setAttribute('aria-label','课件批注工具');
 const bar=el('div');bar.className='ml-ink-bar';const status=el('div');status.className='ml-ink-status';status.setAttribute('aria-live','polite');panel.append(bar,status);document.body.append(panel);
 const buttons={};function button(name,txt,fn){const b=el('button',txt);b.type='button';b.dataset.ink=name;b.onclick=()=>{fn();b.blur()};bar.append(b);buttons[name]=b;return b}
 function setMode(m){if(!Object.hasOwn(modes,m))return;finishActive();mode=m;update();}
 for(const [m,t] of Object.entries(modes))button(m,t,()=>setMode(m));
 const size=el('select');size.setAttribute('aria-label','笔迹粗细');for(const n of [2,3,5,8]){const o=el('option',n+' px');o.value=n;size.append(o)}size.value=3;size.onchange=()=>{finishActive();width=Number(size.value)};bar.append(size);
 button('undo','撤销',()=>action('undo'));button('redo','重做',()=>action('redo'));button('clear','清本页',()=>action('clear'));
 button('export','导出',()=>{finishActive();const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}));a.download='lesson-annotations.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)});
 const file=el('input');file.type='file';file.accept='.json,application/json';file.hidden=true;panel.append(file);button('import','导入',()=>file.click());file.onchange=async()=>{const f=file.files?.[0];file.value='';if(!f)return;try{if(f.size>MAX_BYTES)throw Error('批注文件过大');const raw=await f.text(),pages=decode(raw,true);if(!window.confirm('导入会替换本课件全部批注。是否继续？'))return;finishActive();restore(pages);message='导入成功';save()}catch(e){message='导入失败：'+e.message;update()}};
 button('hide','收起',()=>{open=false;update()});
 toggle.onclick=()=>{open=!open;update();toggle.blur()};
 function persist(){try{const raw=JSON.stringify(snapshot());if(raw.length>MAX_BYTES)throw Error('storage limit');localStorage.setItem(key,raw);storage=true}catch{storage=false}}
 function save(){persist();update()}
 function finishActive(){if(!active)return;const a=active;active=null;try{if(canvases[a.i].hasPointerCapture(a.id))canvases[a.i].releasePointerCapture(a.id)}catch{}persist()}
 function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(current>=0)redraw(current)})}
 function totalPoints(){return histories.reduce((n,h)=>n+h.done.reduce((m,s)=>m+(s.points?.length||0),0)+h.redo.reduce((m,s)=>m+(s.points?.length||0),0),0)}
 const canvases=slides.map((s,i)=>{const inner=s.querySelector('.inner')||s;inner.classList.add('ml-ink-surface');const canvas=el('canvas');canvas.className='ml-ink-canvas';canvas.setAttribute('aria-hidden','true');canvas.dataset.inkPage=String(i);inner.append(canvas);return canvas});
 function redraw(i){const c=canvases[i],r=c.getBoundingClientRect();if(!r.width||!r.height)return;const dpr=Math.min(window.devicePixelRatio||1,3,4096/r.width,4096/r.height,Math.sqrt(8000000/(r.width*r.height)));const w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;const ctx=c.getContext('2d');ctx.clearRect(0,0,w,h);for(const s of histories[i].done){if(s.mode==='clear'){ctx.clearRect(0,0,w,h);continue}const p=s.points;if(!p.length)continue;ctx.globalCompositeOperation=s.mode==='eraser'?'destination-out':'source-over';ctx.strokeStyle=colors[s.mode]||'#000';ctx.lineWidth=(s.mode==='eraser'?s.width*5:s.width)*w/1000;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(p[0][0]*w,p[0][1]*w);for(const v of p.slice(1))ctx.lineTo(v[0]*w,v[1]*w);if(p.length===1)ctx.lineTo(p[0][0]*w+.01,p[0][1]*w+.01);ctx.stroke()}ctx.globalCompositeOperation='source-over'}
 function update(){const i=slides.findIndex(s=>!s.hidden&&!s.classList.contains('hidden')&&getComputedStyle(s).display!=='none');if(i!==current){finishActive();if(current>=0){canvases[current].width=1;canvases[current].height=1}current=i}canvases.forEach((c,j)=>{c.style.pointerEvents=j===current&&mode!=='pointer'?'auto':'none';c.style.cursor=mode==='eraser'?'cell':'crosshair'});panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.textContent=mode==='pointer'?'批注':'批注 · '+modes[mode];for(const m of Object.keys(modes))buttons[m].setAttribute('aria-pressed',String(m===mode));const h=histories[current];buttons.undo.disabled=!h||!h.done.length;buttons.redo.disabled=!h||!h.redo.length;buttons.clear.disabled=!h||!h.done.length;status.textContent='P 鼠标 · R 红笔 · B 蓝笔 · K 黑笔 · E 橡皮 · Ctrl/⌘ Z 撤销 · '+(storage===true?'本机保存':storage===false?'仅本次会话':'存储待检查')+'；换页保留批注。'+(message?' '+message:'');if(current>=0)redraw(current)}
 function action(kind){finishActive();const h=histories[current];if(!h)return;if(kind==='undo'&&h.done.length)h.redo.push(h.done.pop());if(kind==='redo'&&h.redo.length)h.done.push(h.redo.pop());if(kind==='clear'&&h.done.length){if(h.done.length>=MAX_OPS){message='已达历史上限，请先导出备份';update();return}h.done.push({mode:'clear'});h.redo=[]}save()}
 function point(e,c){const r=c.getBoundingClientRect();return [Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),Math.max(0,Math.min(20,r.height/r.width,(e.clientY-r.top)/r.width))]}
 canvases.forEach((c,i)=>{c.addEventListener('pointerdown',e=>{if(mode==='pointer'||i!==current||e.button!==0||active)return;e.preventDefault();e.stopPropagation();const h=histories[i];if(h.done.length>=MAX_OPS||totalPoints()>=MAX_POINTS){message='笔迹已达上限，请先导出备份';update();return;}const s={mode,width,points:[point(e,c)]};h.done.push(s);h.redo=[];active={i,id:e.pointerId,s,budget:Math.min(10000,MAX_POINTS-totalPoints()+1)};try{c.setPointerCapture(e.pointerId)}catch{}redraw(i)});c.addEventListener('pointermove',e=>{if(!active||active.i!==i||active.id!==e.pointerId)return;e.preventDefault();const events=e.getCoalescedEvents?.();for(const v of (events?.length?events:[e]))if(active.s.points.length<active.budget)active.s.points.push(point(v,c));schedule()});const finish=e=>{if(active?.i===i&&active.id===e.pointerId){if(e.type==='pointerup'&&active.s.points.length<active.budget)active.s.points.push(point(e,c));finishActive();update()}};for(const event of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(event,finish);for(const event of ['touchstart','touchend','touchcancel'])c.addEventListener(event,e=>{if(mode!=='pointer')e.stopPropagation()},{passive:true})});
 document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.isComposing||document.querySelector('dialog[open]')||e.target.isContentEditable||e.target.closest?.('input,textarea,select,[contenteditable]:not([contenteditable=false])'))return;const k=e.key.toLowerCase();if((e.metaKey||e.ctrlKey)&&k==='z'&&mode!=='pointer'){e.preventDefault();action(e.shiftKey?'redo':'undo');return}if(e.metaKey||e.ctrlKey||e.altKey)return;const m={p:'pointer',r:'red',b:'blue',k:'black',e:'eraser'}[k];if(m){e.preventDefault();setMode(m)}},true);
 const observer=new MutationObserver(update);for(const s of slides)observer.observe(s,{attributes:true,attributeFilter:['hidden','class','aria-hidden']});const resize=new ResizeObserver(schedule);canvases.forEach(c=>resize.observe(c));window.addEventListener('blur',()=>{finishActive();update()});window.addEventListener('pagehide',finishActive);update();const api={update,setMode,action,get history(){return JSON.parse(JSON.stringify(histories))},snapshot:()=>JSON.parse(JSON.stringify(snapshot()))};mounted.set(stage,api);return api;
};window.MathLessonInk={mount};
})();
