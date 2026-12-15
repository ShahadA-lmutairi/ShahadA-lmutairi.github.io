"""خطوات معالجة النص العربي. كل خطوة في دالة لحالها عشان يسهل شرحها وقياس أثرها."""
import csv
import re
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data"

# كلمات كثيرة التكرار وما تميز مادة عن مادة
STOPWORDS = set("""
في من على عن الى إلى أن ان إن او أو و ثم ما لا لم هل كم كيف متى هو هي هذا هذه ذلك التي الذي
كل اي أي اذا إذا كان يكون تكون قد مع بعد قبل عند عدد هذي وش ايش ليش لو لي انا أنا لازم يقدر
يقدرون اقدر أقدر عشان بدون دون غير ولا وما اللي فيه له لها يتم يجب يجوز
""".split())


def normalize(text):
    """توحيد أشكال الحروف: أ إ آ -> ا ، ى -> ي ، ة -> ه ، وحذف التشكيل والتطويل."""
    text = re.sub(r"[ً-ْٰـ]", "", text)
    text = re.sub(r"[أإآ]", "ا", text)
    return text.replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي")


def tokenize(text):
    """تقسيم الجملة إلى كلمات عربية فقط."""
    return re.findall(r"[ء-يً-ْ]+", text)


PREFIXES = ("وال", "بال", "كال", "فال", "لل", "ال")
SUFFIXES = ("اتها", "اته", "اتي", "تها", "تين", "ها", "هم", "ان", "ات", "ون", "ين", "يه", "ته", "تي", "ه", "ي")


def light_stem(word):
    """تجذيع خفيف: يحذف بادئة ولاحقة وحدة بشرط يبقى ثلاثة حروف على الأقل."""
    for p in PREFIXES:
        if word.startswith(p) and len(word) - len(p) >= 3:
            word = word[len(p):]
            break
    for s in SUFFIXES:
        if word.endswith(s) and len(word) - len(s) >= 3:
            word = word[:-len(s)]
            break
    return word


def load_lexicon():
    """قاموس اللهجة: كلمة سعودية -> كلمات الفصحى المستخدمة في النظام."""
    with open(DATA / "dialect_lexicon.csv", encoding="utf-8-sig") as f:
        return {light_stem(normalize(r["dialect"])): r["msa"] for r in csv.DictReader(f)}


LEXICON = load_lexicon()
NORM_STOP = {normalize(w) for w in STOPWORDS}


def process(text, normal=True, stem=True, dialect=True):
    """السلسلة كاملة. نقدر نطفي أي خطوة عشان نقيس أثرها."""
    words = tokenize(text)
    if not normal:
        return [w for w in words if w not in STOPWORDS]
    words = [w for w in (normalize(w) for w in words) if w not in NORM_STOP]
    out = []
    for w in words:
        s = light_stem(w)
        if dialect and s in LEXICON:      # كلمة لهجة معروفة: نستبدلها بمقابلها الفصيح
            out += process(LEXICON[s], normal, stem, dialect=False)
        else:
            out.append(s if stem else w)
    return out
