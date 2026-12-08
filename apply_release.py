"""Run from the project folder:  python apply_release.py
Renames the app and prepares it for the Play Store. Safe to run twice."""
import json, pathlib, re

NAME = "jeeCracker"                  # name shown in the app and on the phone
APP_ID = "com.subhajit.jeecracker"   # permanent once published: change it here BEFORE running if you want another
CREDIT = "Questions: eQOURSE/jee-main-questions (CC BY 4.0)"

def edit(path, fn, what):
    p = pathlib.Path(path)
    if not p.exists():
        print("MISSING ", path); return
    s = p.read_text(encoding="utf-8")
    t = fn(s)
    if t == s:
        print("unchanged", path, "-", what)
    else:
        p.write_text(t, encoding="utf-8", newline="")
        print("updated  ", path, "-", what)

def cfg(s):
    d = json.loads(s); d["appId"] = APP_ID; d["appName"] = NAME
    return json.dumps(d, separators=(",", ":"))
edit("capacitor.config.json", cfg, "appId + appName")

edit("package.json", lambda s: re.sub(r'("name"\s*:\s*)"[^"]*"', r'\1"%s"' % NAME.lower(), s, count=1), "package name")
edit("www/index.html", lambda s: s.replace("<title>JEE CBT</title>", "<title>%s</title>" % NAME), "page title")
edit("README.md", lambda s: s.replace("# JEE CBT", "# " + NAME, 1), "heading")

def app(s):
    s = s.replace("<h1>JEE CBT</h1>", "<h1>%s</h1>" % NAME)
    anchor = ".map(hrow).join('')}`:''}"
    if "class=\"credit\"" not in s and s.count(anchor) == 1:
        s = s.replace(anchor, anchor + '<p class="credit">%s</p>' % CREDIT)
    return s
edit("www/app.js", app, "app name on home screen + dataset credit")

def css(s):
    return s if ".credit{" in s else s.rstrip("\r\n") + "\n.credit{text-align:center;color:var(--mute);font-size:11px;margin:24px 0 0}\n"
edit("www/style.css", css, "credit line style")

print("""
Now rebuild the Android project with the new app id (do this once, before publishing):
  Remove-Item -Recurse -Force android
  npx cap add android
  npx cap sync android
  npx cap open android""")
