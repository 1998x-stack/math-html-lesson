"""Lightweight static gate; not a substitute for mathematical or browser review."""
import re,sys
from pathlib import Path
s=Path(sys.argv[1]).read_text(encoding="utf-8")
assert re.search(r'<html\b',s,re.I), "missing HTML"
assert re.search(r'<section\b[^>]*class=["\'][^"\']*\bslide\b',s), "no slides"
assert not re.search(r'<(?:script|link)\b[^>]*(?:src|href)=["\']https?://',s,re.I), "remote executable dependency"
print("Static smoke passed; inspect mathematics and visual layout separately.")
