/* Math Lesson Shortcuts 1.0 — shared focus-aware keyboard router. */
(function(root){
'use strict';
const letters={r:'red',b:'blue',k:'black',e:'eraser',p:'pointer'};
function resolve(e,context={}){
 if(e.defaultPrevented||e.isComposing||e.keyCode===229||context.dialog||context.editable||e.altKey)return null;
 const raw=String(e.key||'');if(['Dead','Process','Unidentified'].includes(raw))return null;
 const key=/^[a-z]$/i.test(raw)?raw.toLowerCase():(/^Key[A-Z]$/.test(e.code||'')?e.code.slice(3).toLowerCase():raw);
 if(e.metaKey||e.ctrlKey)return key==='z'?(e.shiftKey?'redo':'undo'):null;
 if(e.shiftKey&&raw!=='?')return null;
 if(context.select||context.otherInput)return null;
 if(Object.prototype.hasOwnProperty.call(letters,key))return letters[key];
 if(key==='f')return 'fullscreen';if(raw==='?')return 'help';if(raw==='Escape')return 'pointer';
 if(raw==='PageDown')return 'next';if(raw==='PageUp')return 'prev';
 if(context.range||context.select||context.otherInput)return null;
 if(raw==='ArrowRight')return 'next';if(raw==='ArrowLeft')return 'prev';
 if(raw===' '&&!context.activator)return 'next';return null;
}
const bindings=new WeakMap();
function bind(opts){const doc=opts.document||document;if(bindings.has(doc))return bindings.get(doc);
 const host=doc.querySelector('header');const ink=opts.ink;const btn=doc.createElement('button');btn.type='button';btn.className='ml-key-help';btn.textContent='快捷键 ?';btn.setAttribute('aria-keyshortcuts','?');btn.title='查看课件快捷键';
 const dialog=doc.createElement('dialog');dialog.className='ml-key-dialog';dialog.setAttribute('aria-label','课件快捷键');
 const heading=doc.createElement('h2');heading.textContent='录课快捷键';dialog.append(heading);
 const intro=doc.createElement('p');intro.textContent='点击课件后使用键盘；滑块聚焦时用 PageUp / PageDown 翻页，方向键仍调整滑块。';dialog.append(intro);
 const dl=doc.createElement('dl');for(const [k,v] of [['← / →','上一步 / 下一步'],['PageUp / PageDown','上一步 / 下一步（滑块聚焦也可用）'],['Space','下一步（按钮聚焦时激活按钮）'],['R / B / K','红笔 / 蓝笔 / 黑笔'],['E / P / Esc','橡皮 / 鼠标 / 鼠标'],['⌘ 或 Ctrl + Z','撤销批注'],['⌘ 或 Ctrl + Shift + Z','重做批注'],['F','全屏切换'],['?','打开本帮助']]){const dt=doc.createElement('dt'),dd=doc.createElement('dd');dt.textContent=k;dd.textContent=v;dl.append(dt,dd)}dialog.append(dl);
 const close=doc.createElement('button');close.type='button';close.textContent='关闭';close.onclick=()=>dialog.close();dialog.append(close);doc.body.append(dialog);if(host)host.append(btn);
 function help(){if(!dialog.open)dialog.showModal()};btn.onclick=help;
 function handle(e){const t=e.target,closest=s=>!!t?.closest?.(s);const input=closest('input');const type=input?t.closest('input').type:'';const context={dialog:!!doc.querySelector('dialog[open]'),editable:!!t?.isContentEditable||closest('textarea,[contenteditable]:not([contenteditable="false"]),input:not([type]),input[type=text],input[type=search],input[type=password],input[type=email],input[type=url],input[type=tel],input[type=number]'),range:type==='range',select:closest('select'),otherInput:input&&type!=='range',activator:closest('button,a,summary,[role=button],input')};
 const cmd=resolve(e,context);if(!cmd)return;const fn=cmd==='next'?opts.next:cmd==='prev'?opts.prev:cmd==='fullscreen'?opts.fullscreen:cmd==='help'?help:cmd==='undo'||cmd==='redo'?()=>ink?.action(cmd):()=>ink?.setMode(cmd);if(!fn)return;
 e.preventDefault();e.stopPropagation();if(!e.repeat)fn();
 }
 doc.addEventListener('keydown',handle,true);const api={help,handle};bindings.set(doc,api);return api;
}
const api={resolve,bind};if(typeof module==='object'&&module.exports)module.exports=api;else root.MathLessonShortcuts=api;
})(typeof globalThis!=='undefined'?globalThis:this);
