"""Optional browser smoke. Requires pip install playwright and playwright install chromium."""
import argparse,json
from pathlib import Path
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument("html");p.add_argument("--out",default="qa");a=p.parse_args()
out=Path(a.out);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as w:
 b=w.chromium.launch();page=b.new_page(viewport={"width":1280,"height":720});errors=[]
 page.on("pageerror",lambda e:errors.append(str(e)))
 page.set_content(Path(a.html).read_text(encoding="utf-8"))
 assert page.locator(".slide:visible").count()==1
 page.screenshot(path=str(out/"first.png"))
 if page.locator("#next").count(): page.locator("#next").click()
 assert page.locator(".slide:visible").count()==1
 b.close()
(out/"smoke.json").write_text(json.dumps({"errors":errors,"scope":"first page and next step only"}))
assert not errors
