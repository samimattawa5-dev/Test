# إعدادات الرندر — coffee-brain

## الإخراج
| البند | القيمة |
|---|---|
| الدقة | 1080×1920 (9:16) |
| معدل الإطارات | 60 fps (2976 إطاراً) |
| المدة | 49.6 ث |
| الفيديو | H.264 High، yuv420p، CRF 19، ‎maxrate 14M‎، preset slow، ‎+faststart‎ |
| الصوت | AAC 192k، 48 kHz |
| اللاوْدنِس | النسخة مع الراوي: −14 LUFS؛ نسخة بلا راوٍ: −16 LUFS. الطريقة: loudnorm بمرحلتين (قياس ثم تطبيق خطي)، والذروة الحقيقية ≤ −1.5 dBTP |
| المزج | الراوي 1.0 + الموسيقى والمؤثرات 0.34 (`script.json → settings.mix.bed`) |

## المحرّك
- Remotion 4.0.549، ‏@remotion/three، ‏React Three Fiber 9، ‏three 0.187، ‏postprocessing 6.39.
- لا يوجد GPU: الرندر يتم بـ SwiftShader (`Config.setChromiumOpenGlRenderer("swangle")`).
- معالجة ما بعد الرندر (`studio/src/engine/post.tsx`)، بالترتيب:
  1. RenderPass (HalfFloat).
  2. Sanitize (يزيل قيم NaN/Inf ويقصّ القيم فوق 64).
  3. DOF، والتركيز على مسافة الكاميرا إلى الهدف.
  4. Bloom (mipmap).
  5. ACES.
  6. Vignette.
  7. Grain.
  8. SMAA.
- إعدادات Chunks:
  - كل مشهد من السكربت يُرندر في chunk مستقل (`cache/chunks/<id>.mp4`، ‏CRF 16).
  - 4 عمليات Remotion منفصلة، لكل منها متصفح خاص و`--concurrency=1`، لأن GPU البرمجي يعمل على نواة واحدة.

## الأوامر
```bash
cd engine
node src/produce.mjs coffee-brain                                  # كل المراحل (تتخطى ما لم يتغير)
node src/produce.mjs coffee-brain final --scene s2,s4 --workers 2   # إعادة مشاهد بعينها فقط
node src/produce.mjs coffee-brain repair mux subs qc               # إصلاح الإطارات الفارغة + تجميع + فحص
tools/sheet.sh CoffeeBrain 0,600,1500 /tmp/sheet.jpg 0.5           # لقطات سريعة للمراجعة
```

## الاستئناف والتحقق
- الحالة محفوظة في `state.json`: لكل chunk مفتاح hash للكود والخطة والمدى، فلا يُعاد إلا ما تغيّر.
- كل chunk يُفحص بعدد إطاراته وبكشف الإطارات السوداء:
  - الإطار الفاسد فقط يُعاد رندره ويُلصق مكانه (‎`repair`‎).
- السجل في `out/render.log`.

## الزمن المقاس (60 fps، أربع عمليات)
- الرندر الكامل: 1418 ث، أي نحو 24 دقيقة.
- سرعة الإطار: 1.4–1.8 ث لكل عملية.
- إعادة رندر مشهدين: نحو 6 دقائق.
