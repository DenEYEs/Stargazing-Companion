"""Rebuild index.html from the pieces in src/.

Usage:  python3 build.py
It takes src/v2.template.html and fills in the placeholders
/*ASTRO*/ /*EVENTS*/ /*I18N*/ /*SKY*/ /*LIB*/ with the matching files.
It also stamps sw.js with a version taken from index.html, so phones
that installed the app pick up the new version automatically.
"""
import hashlib
import pathlib
import re

root = pathlib.Path(__file__).parent
src = root / "src"
html = (src / "v2.template.html").read_text(encoding="utf-8")
for key, name in [("ASTRO", "astro.js"), ("EVENTS", "events.js"), ("I18N", "i18n.js"), ("SKY", "sky_render.js")]:
    html = html.replace(f"/*{key}*/", (src / name).read_text(encoding="utf-8"))
html = html.replace("/*LIB*/", (src / "lib" / "astronomy.browser.min.js").read_text(encoding="utf-8"))
(root / "index.html").write_text(html, encoding="utf-8")

version = hashlib.sha256(html.encode("utf-8")).hexdigest()[:10]
sw = root / "sw.js"
sw.write_text(re.sub(r"const VERSION = '[^']*';", f"const VERSION = '{version}';", sw.read_text(encoding="utf-8"), count=1), encoding="utf-8")
print(f"index.html rebuilt, sw.js version {version}")
