#!/usr/bin/env python3
"""Regression for real keyboard focus in a newly built interactive deck.
Requires Playwright + Chromium. Use --inline only if local file navigation is unavailable.
"""
import argparse, subprocess, sys, tempfile, json
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser()
p.add_argument('--inline',action='store_true')
p.add_argument('--chromium')
a=p.parse_args()
checks=0
def check(ok,label):
    global checks
    checks+=1
    if not ok: raise AssertionError(label)
with tempfile.TemporaryDirectory() as tmp:
    tmp=Path(tmp)
    lesson=tmp/'focus.js'
    lesson.write_text("""window.lesson={id:'focus-regression-v28',title:'Focus regression',slides:[{title:'Experiment',question:'Test keyboard routing',controls:[{key:'x',label:'x',min:0,max:10,step:1,value:5}],render:s=>({svg:'',caption:'x='+s.x}),reveal:['One','Two','Three','Four']},{title:'Practice',role:'practice',question:['Find ',{math:['mfrac',['mn','1'],['mn','2']],label:'1/2'}],reveal:['Hint','Answer']}]};""")
    deck=tmp/'focus.html'
    subprocess.run([sys.executable,str(ROOT/'scripts/build_lesson.py'),str(lesson),str(deck),'core'],check=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(**({'executable_path':a.chromium} if a.chromium else {}))
        page=browser.new_page(viewport={'width':1280,'height':720})
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        if a.inline:page.set_content(deck.read_text())
        else:page.goto(deck.as_uri())
        count=lambda:page.locator('.slide:visible .reveal:not(.pending)').count()
        mode=lambda:page.locator('.ml-ink-toggle').get_attribute('data-mode')
        page.locator('#next').click();check(count()==1,'click reveal')
        page.keyboard.press('ArrowRight');check(count()==2,'arrow after button')
        r=page.locator('.slide:visible input[type=range]');r.focus()
        page.keyboard.press('ArrowRight');check(r.input_value()=='6' and count()==2,'native range')
        page.keyboard.press('r');check(mode()=='red','range red')
        page.keyboard.press('p');check(mode()=='pointer','range pointer')
        page.keyboard.press('PageDown');check(count()==3,'range PageDown')
        page.keyboard.press('?');check(page.locator('.ml-key-dialog').evaluate('(d)=>d.open'),'help')
        page.keyboard.press('PageDown');check(count()==3,'modal isolation')
        page.keyboard.press('Escape');check(not page.locator('.ml-key-dialog').evaluate('(d)=>d.open'),'native modal close')
        page.locator('#next').focus();page.keyboard.press('Space');check(count()==4,'native button activation once')
        page.keyboard.press('ArrowRight');check(page.locator('#counter').text_content()=='2 / 2','next page')
        check(page.locator('.slide:visible math').evaluate('(m)=>m.namespaceURI==="http://www.w3.org/1998/Math/MathML"'),'MathML')
        page.keyboard.press('r');page.keyboard.press('Escape');check(mode()=='pointer','escape pointer')
        check(not errors,errors)
        browser.close()
print(json.dumps({'checks':checks,'status':'PASS','inline':a.inline}))
