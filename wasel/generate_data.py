"""
Wasel | واصل — synthetic Arabic customer-message dataset for a logistics company.

Every message is generated from templates written for this project (MSA + Saudi dialect).
The data is SYNTHETIC: it is not real customer data and should be described that way.

Output: wasel_messages.csv with columns
  id, text, category, category_ar, urgency, dialect, is_hard_case, template_id

template_id lets you test on sentence patterns the model never saw in training.
"""
import csv
import random
import sys

SEED = 42
random.seed(SEED)

CATEGORIES = {
    "delay": "تأخير التوصيل",
    "tracking": "تتبع الشحنة",
    "damaged": "شحنة تالفة أو ناقصة",
    "address": "تغيير العنوان أو عنوان خاطئ",
    "return": "استرجاع واسترداد",
    "courier": "تعامل المندوب",
}

CITIES = ["الرياض", "جدة", "الدمام", "بريدة", "عنيزة", "مكة", "المدينة", "أبها", "تبوك",
          "حائل", "الخبر", "الطائف", "جازان", "نجران", "الأحساء", "القصيم"]
ITEMS = ["الجوال", "الطلب", "الشحنة", "الكرتون", "اللابتوب", "الكتب", "العطر", "الملابس",
         "الجهاز", "الطقم", "الساعة", "الشنطة", "الأدوات", "الهدية", "الطابعة", "السماعات"]
DAYS = ["يومين", "ثلاث أيام", "أسبوع", "أسبوعين", "خمسة أيام", "عشرة أيام", "شهر"]


def order_no():
    style = random.random()
    n = random.randint(100000, 999999)
    if style < 0.4:
        return f"رقم الطلب {n}"
    if style < 0.7:
        return f"الشحنة رقم SA{n}"
    if style < 0.85:
        return f"#{n}"
    return ""


OPENERS_DIALECT = ["السلام عليكم", "هلا", "مرحبا", "يا جماعة", "لو سمحتوا", "الله يعافيكم",
                   "صباح الخير", "مساء الخير", "", "", "", "يعطيكم العافية"]
OPENERS_MSA = ["السلام عليكم ورحمة الله", "تحية طيبة وبعد،", "مرحباً،", "إلى خدمة العملاء،",
               "", "", "عزيزي فريق الدعم،"]
CLOSERS_DIALECT = ["", "", "", "الله يعطيكم العافية", "ابي رد سريع", "وش الحل؟", "شكرا",
                   "تكفون ردوا", "بانتظاركم", "ياليت تتابعون"]
CLOSERS_MSA = ["", "", "وشكراً", "أرجو الإفادة", "مع الشكر والتقدير", "أنتظر ردكم",
               "أرجو حل المشكلة في أقرب وقت"]

URGENT_DIALECT = ["ضروري اليوم", "مستعجل جدا", "الموضوع ضروري", "عندي سفر بكرا",
                  "فيه دواء داخل الطلب", "عندي مناسبة الليلة", "هذي ثالث مرة أتواصل",
                  "بقدم بلاغ إذا ما انحلت", "محتاجه ضروري للدوام"]
URGENT_MSA = ["الأمر عاجل", "أحتاجها اليوم بشكل ضروري", "الطلب يحتوي على دواء",
              "سأضطر لتقديم شكوى رسمية", "هذه المرة الثالثة التي أتواصل فيها",
              "لدي موعد سفر غداً"]

BODIES = {
    "delay": {
        "dialect": [
            "طلبي متأخر صار له {days} وما وصل",
            "قالوا يوصل خلال يومين والحين صار {days}",
            "وين {item}؟ متأخر مره",
            "ليش التوصيل متأخر كذا؟ {order}",
            "{item} للحين ما وصل وموعد التوصيل راح من {days}",
            "كل يوم تقولون اليوم يوصل وما يوصل",
            "متى بيوصل الطلب؟ تأخرتوا مره",
            "الشحنة واقفه في {city} من {days} وما تحركت",
            "تأخير غير طبيعي، {item} لازم يكون عندي من زمان",
            "موعد التسليم انتهى و{item} ما جاني",
        ],
        "msa": [
            "تأخر وصول {item} لمدة {days} عن الموعد المحدد",
            "لم يصل الطلب حتى الآن رغم مرور {days} على موعد التسليم {order}",
            "أود الاستفسار عن سبب التأخير الكبير في توصيل {item}",
            "تجاوزت الشحنة الموعد المتوقع للتسليم بـ{days}",
            "الطلب متوقف في مدينة {city} منذ {days} دون أي تحديث",
            "ما زلت أنتظر وصول الشحنة التي تأخرت كثيراً",
        ],
    },
    "tracking": {
        "dialect": [
            "رقم التتبع ما يشتغل {order}",
            "كيف أتتبع الشحنة؟",
            "التتبع مكتوب فيه تم الشحن بس ما فيه تحديث",
            "ابي اعرف وين وصلت الشحنة {order}",
            "الرابط حق التتبع يطلع خطأ",
            "وش معنى الحالة 'قيد المعالجة'؟",
            "ما وصلتني رسالة فيها رقم التتبع",
            "التتبع يقول الشحنة في {city} وانا ما طلبت منها",
            "ممكن تعطوني رقم التتبع حق {item}",
            "التطبيق ما يعرض حالة الشحنة",
        ],
        "msa": [
            "أرجو تزويدي برقم التتبع الخاص بالطلب {order}",
            "لا تظهر أي معلومات عند إدخال رقم التتبع",
            "أرغب في معرفة الموقع الحالي للشحنة",
            "حالة الشحنة في النظام لم تتغير منذ إنشائها",
            "رابط التتبع المرسل إلي لا يعمل",
            "كيف يمكنني متابعة حالة {item} عبر الموقع؟",
        ],
    },
    "damaged": {
        "dialect": [
            "{item} وصل مكسور",
            "الكرتون جاني مفتوح وناقص منه أغراض",
            "استلمت الطلب و{item} فيه خدوش",
            "الشحنة وصلت مبلوله وخربانه",
            "طلبت ثلاث قطع وجاني ثنتين بس",
            "{item} واصل تالف تماما {order}",
            "الغلاف ممزق و{item} مكسور من جوا",
            "فتحت الشحنة ولقيت {item} مو شغال",
            "جاني غرض ناقص من الطلب",
            "العلبة مضغوطه و{item} انكسر",
        ],
        "msa": [
            "وصلت الشحنة وبها تلف واضح في {item}",
            "استلمت الطلب ناقصاً، حيث لم يصل {item}",
            "كان الغلاف الخارجي ممزقاً ووجدت {item} مكسوراً",
            "تعرض {item} للكسر أثناء الشحن {order}",
            "الطرد وصل مفتوحاً ومحتوياته غير مكتملة",
            "أرفقت صوراً توضح الضرر الذي لحق بالشحنة",
        ],
    },
    "address": {
        "dialect": [
            "ابي أغير العنوان قبل لا توصل الشحنة",
            "كتبت العنوان غلط، ممكن تعدلونه؟ {order}",
            "انتقلت إلى {city} وابي التوصيل يكون هناك",
            "المندوب راح لعنوان غلط",
            "العنوان الوطني تغير، كيف أحدثه؟",
            "ودي اغير موقع التسليم لمكان الدوام",
            "الشحنة راحت لعنوان قديم عندي",
            "الموقع في الخريطة مو صحيح، ابي أصححه",
            "رقم البيت غلط بالطلب",
            "ممكن أخلي الطلب يوصل لبيت أهلي في {city}؟",
        ],
        "msa": [
            "أرغب في تعديل عنوان التوصيل للطلب {order}",
            "تم إدخال العنوان بشكل خاطئ وأرجو تصحيحه",
            "أود تغيير مدينة التسليم إلى {city}",
            "تم إرسال الشحنة إلى عنوان غير صحيح",
            "كيف يمكنني تحديث العنوان الوطني المسجل في الطلب؟",
            "أرجو تحويل الشحنة إلى عنوان آخر قبل خروجها للتوصيل",
        ],
    },
    "return": {
        "dialect": [
            "ابي أرجع {item}",
            "متى يرجع لي المبلغ؟ رجعت الطلب من {days}",
            "كيف أسوي استرجاع؟",
            "طلبت استرداد وللحين ما نزل المبلغ",
            "المقاس ما ضبط ابي أبدله",
            "ودي ألغي الطلب وأسترد فلوسي {order}",
            "سلمت المرتجع للمندوب ومحد رد علي",
            "{item} مو نفس اللي بالصورة ابي ارجعه",
            "وين وصل طلب الاسترجاع حقي؟",
            "ابي فلوسي ترجع للبطاقة مو رصيد",
        ],
        "msa": [
            "أرغب في إرجاع {item} واسترداد المبلغ",
            "لم يتم إيداع مبلغ الاسترداد رغم مرور {days}",
            "ما هي خطوات طلب الاسترجاع؟",
            "أود استبدال {item} بمقاس آخر",
            "قمت بإرجاع الشحنة {order} ولم أتلق أي تأكيد",
            "أرجو إلغاء الطلب واسترداد المبلغ كاملاً",
        ],
    },
    "courier": {
        "dialect": [
            "المندوب كان أسلوبه مره سيء",
            "المندوب ما اتصل وكتب إني ما كنت موجود",
            "المندوب رمى الشحنة عند الباب وراح",
            "المندوب طلب فلوس زيادة",
            "اتصلت على المندوب أكثر من مره وما يرد",
            "المندوب سكر بوجهي",
            "المندوب كتب تم التسليم وأنا ما استلمت شي",
            "المندوب تأخر وجا الساعة ١٢ بالليل",
            "المندوب رفض ينزل الشحنة للدور الأرضي",
            "تعامل المندوب ما يليق بشركتكم",
        ],
        "msa": [
            "كان تعامل مندوب التوصيل غير لائق",
            "لم يتواصل المندوب معي وسجل الشحنة كمحاولة فاشلة",
            "طالب المندوب برسوم إضافية غير مذكورة",
            "سجل المندوب الطلب كمستلم دون أن أستلمه",
            "ترك المندوب الشحنة أمام الباب دون تسليمها شخصياً",
            "أود تقديم ملاحظة على سلوك المندوب",
        ],
    },
}

# Hard cases: negation, sarcasm, mixed signals — the label is the MAIN request.
HARD_CASES = {
    "delay": [
        ("dialect", "مشكورين والله وصلت الشحنة بعد {days} بس 👏"),
        ("dialect", "التتبع شغال تمام بس الطلب ما وصل من {days}"),
        ("dialect", "المندوب محترم بس المشكلة إن الطلب متأخر {days}"),
        ("msa", "لا أريد إلغاء الطلب، أريد فقط معرفة سبب تأخره {days}"),
    ],
    "tracking": [
        ("dialect", "مو مستعجل على الطلب، بس ابي اعرف وين صار"),
        ("dialect", "ما ابي أرجعه ولا شي، بس رقم التتبع ما يفتح"),
        ("msa", "الشحنة لم تتأخر بعد، لكن لا أستطيع تتبعها"),
    ],
    "damaged": [
        ("dialect", "شكرا على السرعة، وصل بيوم واحد… مكسور 🙂"),
        ("dialect", "ما ابي استرجاع، ابيكم تعرفون إن {item} وصل مكسور"),
        ("msa", "التوصيل كان سريعاً لكن {item} وصل متضرراً"),
    ],
    "address": [
        ("dialect", "الطلب ما تأخر، بس ابي يروح لعنوان ثاني في {city}"),
        ("dialect", "المندوب ما عليه لوم، أنا اللي كتبت العنوان غلط"),
        ("msa", "لا مشكلة في التتبع، أحتاج فقط إلى تعديل العنوان"),
    ],
    "return": [
        ("dialect", "{item} وصل سليم بس ما عجبني وابي أرجعه"),
        ("dialect", "المندوب كان ممتاز، بس ابي أسوي استرجاع"),
        ("msa", "وصلت الشحنة في وقتها، لكنني أرغب في إرجاعها"),
    ],
    "courier": [
        ("dialect", "الشحنة وصلت سليمة بس المندوب كان قليل أدب"),
        ("dialect", "ياحلو المندوب، كتب تم التسليم وأنا ماشفته 🙃"),
        ("msa", "لم يتأخر الطلب، لكن أسلوب المندوب كان سيئاً"),
    ],
}


def fill(t):
    return (t.replace("{item}", random.choice(ITEMS))
             .replace("{city}", random.choice(CITIES))
             .replace("{days}", random.choice(DAYS))
             .replace("{order}", order_no())
             .strip())


def compose(body, dialect, urgent):
    if dialect == "dialect":
        opener, closer, urg = random.choice(OPENERS_DIALECT), random.choice(CLOSERS_DIALECT), random.choice(URGENT_DIALECT)
    else:
        opener, closer, urg = random.choice(OPENERS_MSA), random.choice(CLOSERS_MSA), random.choice(URGENT_MSA)
    parts = [opener, fill(body)]
    if urgent:
        # urgency cue goes before or after the body
        if random.random() < 0.5:
            parts.insert(1, urg + "،")
        else:
            parts.append(urg)
    parts.append(closer)
    text = " ".join(p for p in parts if p)
    # light noise: missing punctuation / repeated letters, as real customers type
    if dialect == "dialect" and random.random() < 0.15:
        text = text.replace("مره", "مرررره")
    if random.random() < 0.1:
        text = text.replace("،", "")
    return " ".join(text.split())


def main(per_class=250, out="wasel_messages.csv"):
    rows, seen = [], set()
    for cat in CATEGORIES:
        n_hard = int(per_class * 0.12)
        made = 0
        tries = 0
        while made < per_class and tries < per_class * 50:
            tries += 1
            hard = made < n_hard
            if hard:
                k = random.randrange(len(HARD_CASES[cat]))
                dialect, body = HARD_CASES[cat][k]
                tid = f"{cat}_hard_{k}"
            else:
                dialect = "dialect" if random.random() < 0.65 else "msa"
                k = random.randrange(len(BODIES[cat][dialect]))
                body = BODIES[cat][dialect][k]
                tid = f"{cat}_{dialect}_{k}"
            urgent = random.random() < 0.3
            text = compose(body, dialect, urgent)
            if text in seen:
                continue
            seen.add(text)
            rows.append({"text": text, "category": cat,
                         "urgency": "urgent" if urgent else "normal",
                         "dialect": dialect, "is_hard_case": int(hard), "template_id": tid})
            made += 1
    random.shuffle(rows)
    with open(out, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=["id", "text", "category", "category_ar", "urgency", "dialect", "is_hard_case", "template_id"])
        w.writeheader()
        for i, r in enumerate(rows, 1):
            w.writerow({"id": i, "category_ar": CATEGORIES[r["category"]], **r})
    print(f"wrote {len(rows)} rows to {out}")


if __name__ == "__main__":
    main(out=sys.argv[1] if len(sys.argv) > 1 else "wasel_messages.csv")
