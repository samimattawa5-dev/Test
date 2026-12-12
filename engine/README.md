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
