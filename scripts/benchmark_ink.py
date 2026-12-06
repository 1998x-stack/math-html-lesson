#!/usr/bin/env python3
"""Count actual full-canvas clearRect calls for an identical synthetic pointer burst.
Pass two independently generated HTML decks for the same lesson, before and after.
Not a real FPS or sustained-latency benchmark.
"""
import argparse,json
from pathlib import Path
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser()
p.add_argument('baseline',type=Path)
p.add_argument('candidate',type=Path)
p.add_argument('--chromium')
a=p.parse_args()
js="""async()=>{const c=[...document.querySelectorAll('.ml-ink-canvas')].find(c=>c.getBoundingClientRect().width>0);if(!c)throw Error('visible ink canvas required');const r=c.getBoundingClientRect(),ctx=c.getContext('2d');let calls=0;const orig=ctx.clearRect.bind(ctx);ctx.clearRect=(...a)=>{calls++;orig(...a)};document.dispatchEvent(new KeyboardEvent('keydown',{key:'r',bubbles:true}));calls=0;const dispatch=(t,j)=>{const e=new PointerEvent(t,{pointerId:99,button:0,clientX:r.x+40+j%150,clientY:r.y+40+j%90,bubbles:true});Object.defineProperty(e,'getCoalescedEvents',{value:()=>[e]});c.dispatchEvent(e)};dispatch('pointerdown',0);const start=performance.now();for(let j=1;j<=500;j++)dispatch('pointermove',j);const immediate=calls;await new Promise(requestAnimationFrame);const afterFrame=calls;dispatch('pointerup',501);await new Promise(requestAnimationFrame);return {events:500,immediate,afterFrame,totalRedraws:calls,ms:performance.now()-start,pixels:c.width*c.height}}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(**({'executable_path':a.chromium} if a.chromium else {}))
    result={}
    for key,path in [('baseline',a.baseline),('candidate',a.candidate)]:
        page=browser.new_page(viewport={'width':1280,'height':720})
        page.set_content(path.read_text())
        page.wait_for_timeout(100)
        result[key]=page.evaluate(js)
        page.close()
    browser.close()
print(json.dumps(result,indent=2))
