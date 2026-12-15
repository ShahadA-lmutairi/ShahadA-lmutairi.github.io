"""محرك البحث BM25 مكتوب من الصفر، ومعه قرار: أجاوب أو أقول ما أعرف."""
import math
from collections import Counter

from arabic_nlp import DATA, process

K1, B = 1.4, 0.6      # ثوابت BM25 المعتادة تقريبًا
TITLE_WEIGHT = 3      # عنوان المادة أهم من نصها
MIN_COVERAGE = 0.45   # أقل نسبة من معنى السؤال لازم تكون موجودة في المادة


def load_articles():
    rows = []
    for line in open(DATA / "articles.txt", encoding="utf-8"):
        num, title, source, text = line.rstrip("\n").split("|", 3)
        rows.append({"num": int(num), "title": title, "source": source, "text": text})
    return rows


class Murshid:
    def __init__(self, **steps):
        self.steps = steps
        self.articles = load_articles()
        doc_steps = {**steps, "dialect": False}   # النظام فصيح، فما يحتاج قاموس اللهجة
        self.docs = [
            Counter(process(a["title"], **doc_steps) * TITLE_WEIGHT + process(a["text"], **doc_steps))
            for a in self.articles
        ]
        self.lengths = [sum(d.values()) for d in self.docs]
        self.avg = sum(self.lengths) / len(self.lengths)
        df = Counter(w for d in self.docs for w in d)
        n = len(self.docs)
        self.idf = {w: math.log(1 + (n - c + 0.5) / (c + 0.5)) for w, c in df.items()}
        self.max_idf = math.log(1 + (n + 0.5) / 0.5)

    def search(self, question, k=3):
        query = list(dict.fromkeys(process(question, **self.steps)))
        total = sum(self.idf.get(w, self.max_idf) for w in query) or 1
        results = []
        for a, d, length in zip(self.articles, self.docs, self.lengths):
            score = covered = 0
            for w in query:
                if w in d:
                    tf = d[w]
                    score += self.idf[w] * tf * (K1 + 1) / (tf + K1 * (1 - B + B * length / self.avg))
                    covered += self.idf[w]
            results.append({"article": a, "score": score, "coverage": covered / total})
        results.sort(key=lambda r: -r["score"])
        return results[:k]

    def answer(self, question):
        """يرجع أفضل مادة، أو None إذا السؤال خارج النظام."""
        best = self.search(question, 1)[0]
        return best if best["score"] > 0 and best["coverage"] >= MIN_COVERAGE else None


if __name__ == "__main__":
    import sys
    r = Murshid().answer(" ".join(sys.argv[1:]))
    print(f"المادة {r['article']['num']}: {r['article']['title']}\n{r['article']['text']}" if r else "ما لقيت جواب في المواد اللي عندي.")
