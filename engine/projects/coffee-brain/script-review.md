# مراجعة السكربت — «Was passiert in deinem Körper, wenn du Kaffee trinkst?»

النص الألماني مأخوذ حرفياً من طلبك، ولم أغيّر أي كلمة. التوقيتات مقاسة من الصوت المولَّد فعلياً (Piper Thorsten، مجاني)، وليست تقديرات. الصوت محفوظ في `cache/voice/`.

| # | المشهد | البداية–النهاية (ث) | النص |
|---|---|---|---|
| p1 | S1 | 0.25–2.31 | Dein Kaffee macht dich nicht wirklich weniger müde. |
| p2 | S1 | 2.85–6.89 | Er blockiert vorübergehend das Signal, das deinem Gehirn Müdigkeit meldet. |
| p3 | S2→S3 | 7.70–11.89 | Nach dem ersten Schluck gelangt das Koffein über deinen Verdauungstrakt in die Blutbahn. |
| p4 | S4 | 14.30–15.96 | Von dort erreicht es dein Gehirn. |
| p5 | S5 | 17.90–23.06 | Hier sammelt sich im Laufe des Tages ein Stoff namens Adenosin an, der zum Schlafdruck beiträgt. |
| p6 | S6 | 24.60–29.29 | Doch Koffein besetzt bestimmte Adenosinrezeptoren und schwächt dadurch dieses Signal. |
| p7 | S7 | 32.50–34.27 | Du fühlst dich wacher und konzentrierter. |
| p8 | S7 | 35.10–37.17 | Aber dein Schlafbedarf ist nicht verschwunden. |
| p9 | S8 | 38.40–41.41 | Wenn die Wirkung nachlässt, kann die Müdigkeit zurückkehren. |
| p10 | S9 | 43.50–45.37 | Kaffee ersetzt also keinen Schlaf. |
| p11 | S9 | 45.60–48.59 | Er lässt dich die Müdigkeit nur vorübergehend weniger spüren. |

- مدة الكلام: نحو 36 ث. مدة الفيديو: 49.6 ث (المطلوب 45–50).
- السرعة: 104 كلمات في 49.6 ث، أي نحو 2.1 كلمة/ث، وهي إيقاع وثائقي هادئ.
- لم تُصرف أي كريدت: رصيد vidIQ = 0. الصوت المدفوع (ElevenLabs «Otto») مسجَّل كبديل في `script.json`، ومحجوب ببوابة `paidApproved=false`.

## المراجعة حسب ملف Kallaway

أذكر رقم البطاقة كما ورد في الملف. الملف نفسه ينبّه إلى أن كثيراً من هذه القواعد بلا عيّنة مقاسة، لذلك لا أنسب لها أي أرقام مشاهدات.

| البطاقة | القاعدة كما وردت في الملف | الحكم على السكربت |
|---|---|---|
| K135 | «10–15 Words Max» لأول سطرين. الملف نفسه يقول إن الرسم لا يحسم: لكل جملة أم لمجموعهما؟ | الجملة الأولى 8 كلمات ✔. الجملتان معاً 19 كلمة، أي فوق الحد إن احتُسب مجموعهما ⚠. لم أعدّل النص لأنك طلبته حرفياً. اقتراح اختياري: «Kaffee macht dich nicht wacher. Er blockiert nur ein Signal.» |
| K138 | أوقف بعد الجملة الأولى: هل يُفهم الموضوع؟ | ✔ «Kaffee» و«müde» في الجملة الأولى، فالموضوع واضح فوراً. |
| التوقع الذي ينقلب | زرع توقع ثم قلبه منطقياً | ✔ «macht dich nicht wirklich weniger müde» تقلب الاعتقاد الشائع. |
| K085 | مهلة الـ25 ثانية: إعادة إثارة الاهتمام وسط الجسم | ✔ «Doch Koffein besetzt…» تبدأ عند 24.6 ث بأداة قلب، وتبدأ معها ذروة بصرية (S6). |
| K013 | منحنى شدة متعدد القمم | ✔ القمم: الخطاف وعبور العين (0–5 ث)، ثم دخول الدم (13–18)، ثم الرصد عند المستقبل (24–32)، ثم الانقلاب الثاني «Aber…» (35). الموسيقى تتبع المنحنى نفسه في `sound.json`. |
| الجمل القصيرة | جملة قصيرة حاسمة تفصل الجمل الطويلة | ✔ «Von dort erreicht es dein Gehirn.» و«Du fühlst dich wacher…». |
| تسليم سؤال إلى سؤال | | ✔ «Aber dein Schlafbedarf ist nicht verschwunden» تفتح سؤالاً جديداً: ماذا يحدث بعد ذلك؟ |
| K016 | اختبار إعادة التشغيل: آخر سطر يهيّئ الأول | ✔ الخاتمة «…nur vorübergehend weniger spüren» تعود منطقياً إلى «nicht wirklich weniger müde». بصرياً، آخر إطار يطابق أول إطار (نفس الكاميرا والكوب)، فيدور الفيديو بلا قفزة. |
| تعيين الصورة التي تحمل الدليل | | ✔ المقارنة «Normal» مقابل «Mit Koffein» على مستقبلين متجاورين، مع ملصقات. |
| وعد الخطاف | | ✔ الخطاف يعد بتفسير «لماذا لا يزيل التعب»، والخاتمة تفي بالوعد. |

## التحقق العلمي

المصادر في `script.json` → `facts`. تحققتُ منها من المراجع العلمية المعروفة، ولم أفتحها على الإنترنت من هذه البيئة.

- **الامتصاص:** شبه كامل عبر الجهاز الهضمي، ومعظمه في الأمعاء الدقيقة. ذروة التركيز تقريباً بعد 15–120 دقيقة (IOM 2001، NBK223808).
- **آلية العمل:** Koffein مضاد تنافسي لمستقبلات A1 وA2A، و**لا يدمّر الأدينوسين** (Fredholm et al. 1999). لذلك يبتعد الأدينوسين في الفيديو بعد انفصاله الطبيعي، ولا يختفي.
- **الأدينوسين وضغط النوم:** يتراكم أثناء اليقظة (Porkka-Heiskanen 1997؛ Basheer 2004).
- **التلاشي:** نصف العمر يختلف كثيراً بين الأشخاص، لذلك لم أكتب أرقام ساعات. لوحة الزمن تقول «einige Stunden später»، والعودة تدريجية وجزئية، وليست انهياراً مفاجئاً.
- **ملاحظة على الشاشة:** «Vereinfachtes Lehrmodell · nicht maßstabsgetreu» أثناء المشاهد الجزيئية.
