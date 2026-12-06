/* Math Lesson Ink v1.0 — no external dependencies. */
(()=>{
'use strict';
if(window.MathLessonInk)return;
const modes={pointer:'鼠标',red:'红笔',blue:'蓝笔',black:'黑笔',eraser:'橡皮擦'};
const colors={red:'#dc2626',blue:'#2563eb',black:'#18242f'};
const mount=(opts={})=>{
 const stage=document.querySelector(opts.stage||'#stage');if(!stage)return null;
 const slides=Array.from(stage.querySelectorAll('.slide'));if(!slides.length)return null;
 const host=document.querySelector('header');if(!host)return null;
 const key='math-lesson-ink:v1:'+String(opts.id||document.title)+':'+slides.length;
 let mode='pointer',width=3,active=null,current=-1,open=false,storage=true;
 const histories=slides.map(()=>({done:[],redo:[]}));
 function valid(a){return Array.isArray(a)&&a.length<=2000&&a.every(s=>s&& (s.mode==='clear'||(['red','blue','black','eraser'].includes(s.mode)&&[2,3,5,8].includes(s.width)&&Array.isArray(s.points)&&s.points.length<=10000&&s.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<=1&&p[1]>=0&&p[1]<=20))));}
 try{const raw=localStorage.getItem(key);if(raw){const v=JSON.parse(raw);if(v.version===1&&Array.isArray(v.pages)&&v.pages.length===slides.length&&v.pages.every(valid))v.pages.forEach((s,i)=>histories[i].done=s)}}catch{storage=false}
 const el=(tag,txt)=>{let e=document.createElement(tag);if(txt)e.textContent=txt;return e};
 const toggle=el('button','批注');toggle.type='button';toggle.className='ml-ink-toggle';toggle.setAttribute('aria-expanded','false');host.append(toggle);
 const panel=el('div');panel.className='ml-ink-panel';panel.hidden=true;panel.setAttribute('role','group');panel.setAttribute('aria-label','课件批注工具');
 const bar=el('div');bar.className='ml-ink-bar';const status=el('div');status.className='ml-ink-status';status.setAttribute('aria-live','polite');panel.append(bar,status);document.body.append(panel);
 const buttons={};function button(name,txt,fn){const b=el('button',txt);b.type='button';b.dataset.ink=name;b.onclick=()=>{fn();b.blur()};bar.append(b);buttons[name]=b;return b}
 function setMode(m){mode=m;update();}
 for(const [m,t] of Object.entries(modes))button(m,t,()=>setMode(m));
 const size=el('select');size.setAttribute('aria-label','笔迹粗细');for(const n of [2,3,5,8]){const o=el('option',n+' px');o.value=n;size.append(o)}size.value=3;size.onchange=()=>{width=Number(size.value)};bar.append(size);
 button('undo','撤销',()=>action('undo'));button('redo','重做',()=>action('redo'));button('clear','清本页',()=>action('clear'));
 button('export','导出',()=>{const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,id:opts.id||document.title,pages:histories.map(h=>h.done)},null,2)],{type:'application/json'}));a.download='lesson-annotations.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)});
 button('hide','收起',()=>{open=false;update()});
 toggle.onclick=()=>{open=!open;update();toggle.blur()};
 function save(){try{localStorage.setItem(key,JSON.stringify({version:1,pages:histories.map(h=>h.done)}));storage=true}catch{storage=false}update()}
 const canvases=slides.map((s,i)=>{const inner=s.querySelector('.inner')||s;inner.classList.add('ml-ink-surface');const canvas=el('canvas');canvas.className='ml-ink-canvas';canvas.setAttribute('aria-hidden','true');canvas.dataset.inkPage=String(i);inner.append(canvas);return canvas});
 function redraw(i){const c=canvases[i],r=c.getBoundingClientRect();if(!r.width||!r.height)return;const dpr=Math.min(window.devicePixelRatio||1,3);const w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;const ctx=c.getContext('2d');ctx.clearRect(0,0,w,h);for(const s of histories[i].done){if(s.mode==='clear'){ctx.clearRect(0,0,w,h);continue}const p=s.points;if(!p.length)continue;ctx.globalCompositeOperation=s.mode==='eraser'?'destination-out':'source-over';ctx.strokeStyle=colors[s.mode]||'#000';ctx.lineWidth=(s.mode==='eraser'?s.width*5:s.width)*w/1000;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(p[0][0]*w,p[0][1]*w);for(const v of p.slice(1))ctx.lineTo(v[0]*w,v[1]*w);if(p.length===1)ctx.lineTo(p[0][0]*w+.01,p[0][1]*w+.01);ctx.stroke()}ctx.globalCompositeOperation='source-over'}
 function update(){const i=slides.findIndex(s=>!s.hidden&&!s.classList.contains('hidden')&&getComputedStyle(s).display!=='none');if(i!==current){if(active){active=null;save()}current=i}canvases.forEach((c,j)=>{c.style.pointerEvents=j===current&&mode!=='pointer'?'auto':'none';c.style.cursor=mode==='eraser'?'cell':'crosshair'});panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.textContent=mode==='pointer'?'批注':'批注 · '+modes[mode];for(const m of Object.keys(modes))buttons[m].setAttribute('aria-pressed',String(m===mode));const h=histories[current];buttons.undo.disabled=!h||!h.done.length;buttons.redo.disabled=!h||!h.redo.length;buttons.clear.disabled=!h||!h.done.length;status.textContent='P 鼠标 · R 红笔 · B 蓝笔 · K 黑笔 · E 橡皮 · Ctrl/⌘ Z 撤销 · '+(storage?'本机保存':'仅本次会话')+'；换页保留批注。';if(current>=0)redraw(current)}
 function action(kind){const h=histories[current];if(!h)return;if(kind==='undo'&&h.done.length)h.redo.push(h.done.pop());if(kind==='redo'&&h.redo.length)h.done.push(h.redo.pop());if(kind==='clear'&&h.done.length){h.done.push({mode:'clear'});h.redo=[]}save()}
 function point(e,c){const r=c.getBoundingClientRect();return [Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),Math.max(0,Math.min(r.height/r.width,(e.clientY-r.top)/r.width))]}
 canvases.forEach((c,i)=>{c.addEventListener('pointerdown',e=>{if(mode==='pointer'||i!==current||e.button!==0||active)return;e.preventDefault();e.stopPropagation();const h=histories[i];if(h.done.length>=2000)return;const s={mode,width,points:[point(e,c)]};h.done.push(s);h.redo=[];active={i,id:e.pointerId,s};try{c.setPointerCapture(e.pointerId)}catch{}redraw(i)});c.addEventListener('pointermove',e=>{if(!active||active.i!==i||active.id!==e.pointerId)return;e.preventDefault();for(const v of (e.getCoalescedEvents?.()||[e]))if(active.s.points.length<10000)active.s.points.push(point(v,c));redraw(i)});const finish=e=>{if(active?.i===i&&active.id===e.pointerId){active=null;save()}};for(const event of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(event,finish);for(const event of ['touchstart','touchend','touchcancel'])c.addEventListener(event,e=>{if(mode!=='pointer')e.stopPropagation()},{passive:true})});
 document.addEventListener('keydown',e=>{if(e.defaultPrevented||document.querySelector('dialog[open]')||e.target.closest?.('input,textarea,select,[contenteditable=true]'))return;const k=e.key.toLowerCase();if((e.metaKey||e.ctrlKey)&&k==='z'&&mode!=='pointer'){e.preventDefault();action(e.shiftKey?'redo':'undo');return}if(e.metaKey||e.ctrlKey||e.altKey)return;const m={p:'pointer',r:'red',b:'blue',k:'black',e:'eraser'}[k];if(m){e.preventDefault();setMode(m)}},true);
 const observer=new MutationObserver(update);for(const s of slides)observer.observe(s,{attributes:true,attributeFilter:['hidden','class','aria-hidden']});const resize=new ResizeObserver(()=>{if(current>=0)redraw(current)});canvases.forEach(c=>resize.observe(c));update();return {update,setMode,action,history:histories};
};window.MathLessonInk={mount};
})();
