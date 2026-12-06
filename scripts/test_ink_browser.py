#!/usr/bin/env python3
"""Reproducible browser regression for freshly built repository recording example.
Requires Python Playwright and a Chromium browser. Default uses a real local file.
--inline exercises the DOM with a storage shim, not real browser persistence.
"""
import argparse, json, os, subprocess, sys, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser()
p.add_argument('--inline',action='store_true')
p.add_argument('--chromium',default=os.environ.get('CHROMIUM_PATH'))
args=p.parse_args()
checks=0
def check(ok,label):
    global checks
    checks+=1
    if not ok: raise AssertionError(label)
with tempfile.TemporaryDirectory() as tmp:
    deck=Path(tmp)/'recording.html'
    subprocess.run([sys.executable,str(ROOT/'scripts/build_lesson.py'),str(ROOT/'examples/recording-mathml.js'),str(deck),'core','basic'],check=True)
    src=deck.read_text()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(**({'executable_path':args.chromium} if args.chromium else {}))
        for w,h in [(1280,720),(1920,1080),(1024,768),(390,844),(844,390)]:
            ctx=browser.new_context(viewport={'width':w,'height':h},accept_downloads=True)
            page=ctx.new_page()
            errors=[];requests=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('request',lambda r:requests.append(r.url) if r.url.startswith(('http:','https:')) else None)
            if args.inline:
                page.set_content(src.replace('<head>','<head><script>Object.defineProperty(window,"localStorage",{value:{getItem:()=>null,setItem:()=>{throw Error("denied")}}})</script>',1))
            else: page.goto(deck.as_uri())
            api=lambda:page.evaluate('MathLessonInk.mount().snapshot()')
            c=page.locator('.slide:visible canvas')
            check(page.locator('.ml-ink-canvas').count()==2,'2 canvases')
            check(page.evaluate('MathLessonInk.mount()===MathLessonInk.mount()'),'idempotent')
            check(page.locator('.ml-ink-toggle').count()==1,'one toolbar')
            check(page.locator('math').count()>0,'MathML')
            page.keyboard.press('r')
            b=c.bounding_box();x=b['x']+b['width']*.2;y=b['y']+b['height']*.2
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+25,y+10,steps=4);page.mouse.up()
            check(len(api()['pages'][0])==1,'stroke')
            ink=lambda:c.evaluate('(c)=>c.getContext("2d").getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)')
            check(ink(),'pixel ink')
            page.keyboard.press('Control+z');check(not ink(),'undo')
            page.keyboard.press('Control+Shift+z');check(ink(),'redo')
            page.evaluate('MathLessonInk.mount().action("clear")');check(not ink(),'clear')
            page.evaluate('MathLessonInk.mount().action("undo")');check(ink(),'undo clear')
            page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+15,y+5);page.keyboard.press('p')
            points=api()['pages'][0][-1]['points'];page.mouse.move(x+40,y+15);page.mouse.up()
            check(api()['pages'][0][-1]['points']==points,'interrupted stroke finalized')
            check(c.evaluate('(c)=>getComputedStyle(c).pointerEvents')=='none','pointer pass')
            page.locator('#overviewBtn').click();page.locator('#overview button').nth(1).click()
            check(api()['pages'][1]==[],'page isolation')
            check(page.locator('.ml-ink-canvas').first.evaluate('(c)=>c.width===1&&c.height===1'),'hidden bitmap freed')
            page.locator('#overviewBtn').click();page.locator('#overview button').first.click()
            check(ink(),'restored pixels')
            snap=api()
            page.locator('.ml-ink-toggle').click()
            with page.expect_download() as d:page.locator('[data-ink=export]').click()
            data=json.loads(Path(d.value.path()).read_text());check(data==snap,'export')
            page.on('dialog',lambda d:d.accept())
            page.evaluate('MathLessonInk.mount().action("clear")')
            page.locator('input[type=file]').set_input_files({'name':'ink.json','mimeType':'application/json','buffer':json.dumps(data).encode()})
            page.wait_for_function('document.querySelector(".ml-ink-status").textContent.includes("导入成功")')
            check(api()==snap,'import roundtrip')
            page.locator('input[type=file]').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':json.dumps(dict(data,id="wrong")).encode()})
            page.wait_for_function('document.querySelector(".ml-ink-status").textContent.includes("导入失败")')
            check(api()==snap,'invalid import atomic')
            if args.inline:check('仅本次会话' in page.locator('.ml-ink-status').text_content(),'storage denial')
            else:
                page.reload()
                check(api()==snap,'real file reload')
            check(not errors,errors);check(not requests,requests)
            ctx.close()
        browser.close()
print(json.dumps({'checks':checks,'mode':'inline denial' if args.inline else 'file reload','status':'PASS'}))
