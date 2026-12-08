"""pip install datasets   then:  python scripts/import_dataset.py"""
import json, math, pathlib, re

REPO = "eQOURSE/jee-main-questions"
OUT = pathlib.Path("www/papers")

def convert(r):
    """Return an app question, or None if the row cannot be trusted."""
    text = (r.get("question") or "").strip()
    opts = [str(r.get(f"option_{i}") or "").strip() for i in range(1, 5)]
    num = r.get("question_type") == "numerical"
    shown = [text] if num else [text] + opts
    # Image file names repeat across papers, so figure questions are skipped.
    # has_image is also set on rows whose figure is only in the solution, so use question_images.
    if not text or r.get("question_images") or any("[IMAGE]" in s for s in shown):
        return None
    q = {"id": r.get("question_id"), "subject": r.get("subject"), "text": text}
    if num:
        try:
            value = float(r.get("numerical_answer"))
        except (TypeError, ValueError):
            return None
        return {**q, "type": "num", "answer": value} if math.isfinite(value) else None
    if r.get("correct_option") not in (1, 2, 3, 4) or not all(opts):
        return None
    return {**q, "type": "mcq", "options": opts, "answer": r["correct_option"] - 1}

def order(q):
    found = re.search(r"Q(\d+)$", q["id"] or "")
    return int(found.group(1)) if found else 0

def main():
    from datasets import load_dataset
    papers, skipped = {}, 0
    for subject in ("physics", "chemistry", "mathematics"):
        for split in load_dataset(REPO, subject).values():
            for row in split:
                q = convert(row)
                if q:
                    papers.setdefault((subject, row["source_paper"]), []).append(q)
                else:
                    skipped += 1
    index, nth = [], {}
    for n, ((subject, source), qs) in enumerate(sorted(papers.items()), 1):
        qs.sort(key=order)
        nth[subject] = nth.get(subject, 0) + 1
        title = f"Mock Paper {nth[subject]} – {subject.title()}"
        meta = {"title": title, "minutes": math.ceil(len(qs) * 2.4)}
        name = f"p{n:03}.json"
        (OUT / name).write_text(json.dumps({**meta, "questions": qs}, ensure_ascii=False), encoding="utf-8")
        index.append({**meta, "file": name, "count": len(qs), "subjects": sorted({q["subject"] for q in qs if q.get("subject")}), "marks": 4 * len(qs), "group": subject.title()})
    # Keep hand-made papers (demo, sample...) and replace only previously generated pNNN.json ones.
    old = json.loads((OUT / "index.json").read_text(encoding="utf-8")) if (OUT / "index.json").exists() else []
    index = [e for e in old if not re.fullmatch(r"p\d{3}\.json", e["file"])] + index
    (OUT / "index.json").write_text(json.dumps(index, ensure_ascii=False), encoding="utf-8")
    print(f"{len(index)} papers, {sum(map(len, papers.values()))} questions, {skipped} skipped")

if __name__ == "__main__":
    main()
