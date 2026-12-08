"""Run from the project folder:  python diag.py   (read-only, changes nothing)"""
from collections import Counter
from datasets import load_dataset

REPO = "eQOURSE/jee-main-questions"
why, ex = Counter(), {}

def reason(r):
    text = (r.get("question") or "").strip()
    opts = [str(r.get(f"option_{i}") or "").strip() for i in range(1, 5)]
    num = r.get("question_type") == "numerical"
    shown = [text] if num else [text] + opts
    if not text: return "empty question text"
    if r.get("question_images"): return "has question_images"
    if any("[IMAGE]" in s for s in shown): return "[IMAGE] marker in text/options"
    if num:
        try:
            float(r.get("numerical_answer"))
        except (TypeError, ValueError):
            return "numerical answer not a number: " + repr(r.get("numerical_answer"))[:25]
        return None
    if r.get("correct_option") not in (1, 2, 3, 4): return "bad correct_option: " + repr(r.get("correct_option"))
    if not all(opts): return "empty option(s)"
    return None

for subject in ("physics", "chemistry", "mathematics"):
    for split in load_dataset(REPO, subject).values():
        for r in split:
            w = reason(r)
            if w:
                key = w if not w.startswith("numerical answer") else "numerical answer not a number"
                why[key] += 1
                ex.setdefault(key, (r.get("question_id"), r.get("question_type"), w))
for k, n in why.most_common():
    print(f"{n:5}  {k}   e.g. {ex[k]}")
print("total skipped:", sum(why.values()))
