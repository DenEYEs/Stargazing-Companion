"""Rebuild index.html from the pieces in src/.

Usage:  python3 build.py
It takes src/v2.template.html and fills in the placeholders
/*ASTRO*/ /*EVENTS*/ /*SKY*/ /*LIB*/ with the matching files.
"""
import pathlib

root = pathlib.Path(__file__).parent
src = root / "src"
html = (src / "v2.template.html").read_text(encoding="utf-8")
for key, name in [("ASTRO", "astro.js"), ("EVENTS", "events.js"), ("SKY", "sky_render.js")]:
    html = html.replace(f"/*{key}*/", (src / name).read_text(encoding="utf-8"))
html = html.replace("/*LIB*/", (src / "lib" / "astronomy.browser.min.js").read_text(encoding="utf-8"))
(root / "index.html").write_text(html, encoding="utf-8")
print("index.html rebuilt")
