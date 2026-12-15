"""يبني صفحة تجربة وحدة (index.html) من نفس البيانات ونفس الخطوات، وتشتغل بدون إنترنت."""
import json

from arabic_nlp import DATA, LEXICON, NORM_STOP, PREFIXES, SUFFIXES
from search import B, K1, MIN_COVERAGE, TITLE_WEIGHT, load_articles

payload = dict(articles=load_articles(), lexicon=LEXICON, stop=sorted(NORM_STOP), prefixes=PREFIXES,
               suffixes=SUFFIXES, K1=K1, B=B, MIN=MIN_COVERAGE, TW=TITLE_WEIGHT)
tpl = (DATA.parent / "src" / "demo_template.html").read_text(encoding="utf-8")
data = json.dumps(payload, ensure_ascii=False).replace("</", "<\\/")
(DATA.parent / "index.html").write_text(tpl.replace("/*DATA*/null", data), encoding="utf-8")
print("تم بناء index.html")
