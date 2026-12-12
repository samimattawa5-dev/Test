// تقرير التحكم بالعربية (RTL) لكل مشروع: حالة المراحل، فحص الجودة، النص والمصادر، المعاينة.
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const proj = process.argv[2];
const P = path.join(ROOT, 'projects', proj);
const rd = (f, d = null) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : d);
const state = rd(path.join(P, 'state.json'), {stages: {}, scenes: {}});
const script = rd(path.join(P, 'script.json'));
const qv = rd(path.join(P, 'out', 'qc-video.json'));
const ql = rd(path.join(P, 'out', 'qc-layout.json'), {});
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
const names = {script: 'النص والتحقق', voice: 'التعليق الصوتي', sfx: 'المؤثرات', layout: 'فحص التخطيط', preview: 'المعاينة', final: 'التصدير النهائي', report: 'التقرير'};
const rows = Object.keys(names).map((k) => {
	const s = state.stages[k];
	const st = !s ? 'لم تبدأ' : s.status === 'ok' ? 'تمت' : 'فشلت';
	const cls = !s ? 'n' : s.status === 'ok' ? 'ok' : 'bad';
	const info = s?.error ?? [s?.seconds != null ? `${s.seconds} ث` : '', s?.warnings?.length ? 'تنبيهات: ' + s.warnings.join('، ') : ''].filter(Boolean).join(' · ');
	return `<tr><td>${names[k]}</td><td><span class="${cls}">${st}</span></td><td>${esc(info)}</td></tr>`;
}).join('');
const layoutBad = Object.entries(ql).filter(([, v]) => !v.ok).length;
const f = qv?.format;
const checks = [
	['الدقة 1080×1920', f?.size === '1080x1920'],
	['30 إطارًا/ث', f && Math.abs(f.fps - 30) < 0.01],
	['ترميز H.264', f?.codec === 'h264'],
	['yuv420p متوافق مع المنصات', f?.pix_fmt === 'yuv420p'],
	['يوجد صوت', f?.audio],
	[`لا إطارات فارغة أو متجمدة أو قفزات`, qv?.picture?.ok],
	[`التخطيط: ${Object.keys(ql).length} إطار، ${layoutBad} خطأ`, Object.keys(ql).length > 0 && layoutBad === 0],
].map(([t, ok]) => `<li class="${ok ? 'ok' : 'bad'}">${ok ? '✔' : '✖'} ${esc(t)}</li>`).join('');
const facts = script.facts.map((x) => `<li><b>${esc(x.id)}</b> ${esc(x.claim)}<br>${x.sources.map((s) => `<a href="${esc(s)}">${esc(new URL(s).hostname)}</a>`).join(' · ')}</li>`).join('');
const lines = script.phrases.map((p) => `<li><b>${esc(p.id)}</b> — ${esc(p.text)} <small>(${p.keywords.map(esc).join('، ')})</small></li>`).join('');
const scenes = Object.entries(state.scenes).map(([k, v]) => `<li>${esc(k)}: الإطارات ${v.from}–${v.to}</li>`).join('');
const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>تقرير ${esc(proj)}</title><style>
body{margin:0;font:16px/1.6 system-ui,Tahoma,sans-serif;background:#0d0709;color:#f6e9e6}main{max-width:1100px;margin:auto;padding:24px 16px}
h1{font-size:34px;margin:0 0 4px}h2{font-size:22px;margin:28px 0 8px}.g{display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:24px}
@media(max-width:760px){.g{grid-template-columns:minmax(0,1fr)}}video{width:100%;border-radius:16px;background:#000}
table{width:100%;border-collapse:collapse}td{padding:8px;border-top:1px solid #3a2226;vertical-align:top}
.ok{color:#5fe08a}.bad{color:#ff5468}.n{color:#a99}ul{padding-inline-start:20px}a{color:#ff8a98}small{color:#c9adab}code{direction:ltr;unicode-bidi:isolate}
</style></head><body><main>
<h1>${esc(script.title)}</h1><p>المشروع <code>${esc(proj)}</code> · آخر تحديث ${new Date().toLocaleString('ar')}</p>
<div class="g"><div><video controls playsinline src="${fs.existsSync(path.join(P, 'out', proj + '.mp4')) ? proj + '.mp4' : 'preview-540.mp4'}"></video></div>
<div><h2>فحص الجودة</h2><ul>${checks}</ul><h2>المراحل</h2><table>${rows}</table></div></div>
<h2>النص (الإنجليزية)</h2><ul>${lines}</ul><h2>المعلومات العلمية ومصادرها</h2><ul>${facts}</ul>
<h2>المشاهد</h2><ul>${scenes}</ul>
<h2>الأوامر</h2><ul><li>تشغيل كامل: <code>node src/pipeline.mjs ${esc(proj)}</code></li><li>إعادة مشهد واحد: <code>node src/pipeline.mjs ${esc(proj)} final --scene pump</code></li><li>إعادة كل شيء: أضف <code>--force</code></li></ul>
<p><small>النماذج: BodyParts3D © DBCLS, CC BY-SA 2.1 JP · الصوت التجريبي: Kokoro (مجاني)</small></p>
</main></body></html>`;
fs.writeFileSync(path.join(P, 'out', 'report.html'), html);
console.log('report ok');
