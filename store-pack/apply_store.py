"""Run from the PROJECT folder:  python store-pack\\apply_store.py
1) copies the new launcher icons into the Android project  2) fixes the always-visible "Marked" chip.
Safe to run twice."""
import pathlib, shutil, sys
pack = pathlib.Path(__file__).resolve().parent
res = pathlib.Path("android/app/src/main/res")
if res.exists():
    shutil.copytree(pack / "android-res", res, dirs_exist_ok=True)
    print("icons copied into", res)
else:
    print("android folder not found - run 'npx cap add android' first, then run this again")
css = pathlib.Path("www/style.css")
fix = ".chip[hidden]{display:none}\nth:nth-child(3){white-space:nowrap}\n"
s = css.read_text(encoding="utf-8")
if ".chip[hidden]" in s:
    print("style.css already fixed")
else:
    with open(css, "a", encoding="utf-8", newline="") as f:
        f.write(("" if s.endswith("\n") else "\n") + fix)
    print("style.css fixed (Marked chip now hidden until you mark a question)")
