#!/usr/bin/env python3
"""Build a standalone lesson from trusted local JS (no external dependencies)."""
import argparse
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument("lesson");p.add_argument("output");p.add_argument("components",nargs="+")
a=p.parse_args();root=Path(__file__).resolve().parents[1]
template=(root/"assets/templates/interactive-deck.html").read_text(encoding="utf-8")
libs="\n".join((root/"assets/components"/(n+".js")).read_text(encoding="utf-8") for n in a.components)
lesson=Path(a.lesson).read_text(encoding="utf-8")
ink=(root/"assets/components/ink.js").read_text(encoding="utf-8")
mathml=(root/"assets/components/mathml.js").read_text(encoding="utf-8")
css=(root/"assets/components/ink.css").read_text(encoding="utf-8")
shortcuts=(root/"assets/components/shortcuts.js").read_text(encoding="utf-8")
ui=(root/"assets/components/lesson-ui.css").read_text(encoding="utf-8")
if "</script" in (libs+lesson+ink+mathml+shortcuts).lower():raise ValueError("literal closing script tag")
for marker,data in [("/*__LIBRARY__*/",libs),("/*__LESSON__*/",lesson),("/*__MATHML__*/",mathml),("/*__INK__*/",ink),("/*__INK_CSS__*/",css),("/*__SHORTCUTS__*/",shortcuts),("/*__LESSON_UI__*/",ui)]:
 assert template.count(marker)==1
 template=template.replace(marker,data)
out=Path(a.output);out.parent.mkdir(parents=True,exist_ok=True);out.write_text(template,encoding="utf-8")
print(out)
