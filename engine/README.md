# Human Body – AI Video Production Engine

نظام لإنتاج فيديوهات تعليمية قصيرة (9:16، 1080×1920، 30 fps، H.264) عن جسم الإنسان بأسلوب Medical 3D.

## المكوّنات
| الجزء | المسار | الوظيفة |
|---|---|---|
| نماذج تشريحية حقيقية | `assets/models/` | BodyParts3D (CC BY-SA 2.1 JP) محوّلة إلى GLB + مسارات تدفق الدم من مراكز الأوعية |
| المشهد ثلاثي الأبعاد | `studio/src/pilot/` | Remotion + Three.js: نبض مبني على دورة قلبية حقيقية (70 نبضة/د)، تدفق دم، كاميرا، إضاءة، ظلال، أشعة سينية للصدر |
| النص | `projects/<id>/script.json` | جمل + كلمات مفتاحية + معلومات علمية مع مصادر |
| الصوت | `tools/voice.py` | Kokoro مجاني، كل جملة تُولَّد وتُخزَّن مرة واحدة؛ الصوت المدفوع مقفل حتى `paidApproved=true` |
| الجودة | `tools/qc.py` + `Qc.tsx` | فحص مناطق الأمان، تغطية القلب، قصّ النصوص، الإطارات الفارغة/المتجمدة، الصيغة |
| الخط | `src/pipeline.mjs` | المراحل مع ذاكرة مؤقتة، وإعادة تصيير مشهد واحد فقط |
| التقرير | `src/report.mjs` | صفحة تحكم عربية RTL |

## التشغيل
```bash
tools/setup.sh                                   # مرة واحدة
node src/pipeline.mjs heart-pilot                # كل المراحل
node src/pipeline.mjs heart-pilot final --scene pump   # إعادة مشهد واحد فقط
```
المراحل: `script → voice → sfx → layout → preview → final → report`. كل مرحلة تُتخطّى إذا لم تتغير مدخلاتها.

## ملاحظات
- المتصفح: يُستخدم Chromium المثبت محليًا (`remotion.config.ts`) مع `swangle` لأن الشبكة تمنع تنزيل متصفح Remotion.
- توقيت الكلمات تقديري داخل الجملة (حدود الجمل دقيقة)، لأن Whisper يحتاج GPU.
- Remotion مجاني للأفراد والفرق حتى 3 أشخاص.

---

## الإصدار 2: محرك عام لأي موضوع (القهوة، القلب، الرئتان، النوم…)

| الطبقة | الملف | قابلة لإعادة الاستخدام |
|---|---|---|
| النماذج | `tools/build_glb.py` + `assets/specs/<name>.json` | أي مجموعة أعضاء من BodyParts3D حسب أرقام FMA، مع قص وتبسيط وتنعيم |
| الجزيئات | `tools/molecules.py` | هندسة ثلاثية الأبعاد حقيقية من SMILES (RDKit)، تُعرض بـ `engine/molecules.tsx` (instanced) |
| الحركة | `studio/src/engine/anim.ts` | keyframes مع bezier ease in/out، وspline من نوع Catmull-Rom (C1)، وضجيج حتمي |
| الكاميرا | `engine/camera.ts` | لقطة = مسار موضع + مسار هدف + fov + roll + اهتزاز خفيف |
| المواد | `engine/materials.ts` | نسيج رطب مع تقريب SSS، وأشعة سينية fresnel، وتوهج، وذرات (مع ذاكرة مؤقتة) |
| ما بعد المعالجة | `engine/post.tsx` | DOF بوكيه، bloom، ACES، vignette، grain، SMAA |
| المشهد | `engine/SceneCanvas.tsx` | Canvas موحّد: ضباب، tone mapping، قص (clipping) للمقاطع التشريحية |
| النصوص | `engine/Captions.tsx`, `engine/Callout.tsx` | ترجمة كلمة بكلمة + ملصقات مثبّتة في 3D داخل مناطق الأمان |
| الصوت | `tools/voice.py` (Kokoro / Piper ألماني) + `tools/bed.py` (موسيقى وSFX مُركّبة) | |
| الإنتاج | `src/produce.mjs` | `voice → bed → stills → preview → final → mux → subs → qc` |

```bash
node src/produce.mjs coffee-brain                 # كل المراحل (مع تخطي ما لم يتغير)
node src/produce.mjs coffee-brain final --scene s6   # إعادة تصيير مشهد واحد فقط
```
- التصيير النهائي يتم مشهداً مشهداً (chunk لكل مشهد) ويُحفظ. إذا انقطع، يكمل من آخر مشهد ناقص.
- يتحقق من عدد الإطارات لكل chunk، ويسجّل كل شيء في `out/render.log`.
- الحركة كلها دالة في الزمن (ثوانٍ)، لذلك المعاينة بـ 30 fps والنهائي بـ 60 fps يتطابقان.
