"""يقارن الفصحى باللهجة، ويبين أثر كل خطوة NLP لحالها."""
import csv

from arabic_nlp import DATA
from search import Murshid

SETUPS = {
    "1. كلمات خام": dict(normal=False, stem=False, dialect=False),
    "2. + توحيد الحروف": dict(normal=True, stem=False, dialect=False),
    "3. + تجذيع": dict(normal=True, stem=True, dialect=False),
    "4. + قاموس اللهجة": dict(normal=True, stem=True, dialect=True),
}


def load_questions():
    """أسئلة شهد إذا تعبّى الملف، وإلا الأمثلة التجريبية."""
    mine = []
    for r in csv.DictReader(open(DATA / "my_questions.csv", encoding="utf-8-sig")):
        for variety, col in (("msa", "السؤال بالفصحى"), ("dialect", "نفس السؤال بلهجتي")):
            if (r[col] or "").strip():
                mine.append(dict(variety=variety, question=r[col].strip(), article=r["رقم المادة"], written_by="shahad"))
    return mine or list(csv.DictReader(open(DATA / "questions.csv", encoding="utf-8-sig")))


def main():
    qs = load_questions()
    examples = sum(q["written_by"] == "example" for q in qs)
    print(f"عدد الأسئلة: {len(qs)}  (منها {examples} مثال تجريبي)\n")
    print(f"{'النسخة':<22}{'فصحى أول':>10}{'لهجة أول':>10}{'فصحى أفضل3':>12}{'لهجة أفضل3':>12}")
    for name, steps in SETUPS.items():
        m, row = Murshid(**steps), []
        for k in (1, 3):
            for v in ("msa", "dialect"):
                part = [q for q in qs if q["variety"] == v and q["article"] != "0"]
                hit = sum(int(q["article"]) in [r["article"]["num"] for r in m.search(q["question"], k) if r["score"] > 0] for q in part)
                row.append(f"{hit}/{len(part)}")
        print(f"{name:<22}{row[0]:>10}{row[1]:>10}{row[2]:>12}{row[3]:>12}")

    m = Murshid()
    outside = [q for q in qs if q["article"] == "0"]
    print(f"\nأسئلة خارج النظام وقال عنها ما أعرف: {sum(m.answer(q['question']) is None for q in outside)}/{len(outside)}")
    inside = [q for q in qs if q["article"] != "0"]
    print(f"أسئلة داخل النظام وسكت عنها بالغلط: {sum(m.answer(q['question']) is None for q in inside)}/{len(inside)}")

    with open(DATA.parent / "errors.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["variety", "question", "correct_article", "system_article", "coverage", "error_type"])
        for q in qs:
            r = m.answer(q["question"])
            got = r["article"]["num"] if r else 0
            if got != int(q["article"]):
                w.writerow([q["variety"], q["question"], q["article"], got, round(r["coverage"], 2) if r else "", ""])
                print("خطأ:", q["question"], "| الصحيح", q["article"], "| النظام", got)


if __name__ == "__main__":
    main()
