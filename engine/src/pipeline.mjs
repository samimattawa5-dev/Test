#!/usr/bin/env node
// خط إنتاج فيديوهات جسم الإنسان — Human Body video pipeline.
// Usage: node src/pipeline.mjs <project> [stage ...] [--force] [--scene <id>]
// Stages (in order): script voice sfx layout preview final report
// Each stage stores a hash of its inputs in projects/<id>/state.json and is skipped
// when nothing changed, so expensive work (voice, renders) is never repeated.
import {execFileSync} from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const STUDIO = path.join(ROOT, 'studio');
const args = process.argv.slice(2);
const proj = args[0];
if (!proj) {
	console.log('الاستخدام: node src/pipeline.mjs <اسم-المشروع> [المراحل...] [--force] [--scene id]');
	process.exit(1);
}
const force = args.includes('--force');
const sceneArg = args.includes('--scene') ? args[args.indexOf('--scene') + 1] : null;
const ALL = ['script', 'voice', 'sfx', 'layout', 'preview', 'final', 'report'];
const wanted = args.slice(1).filter((a) => ALL.includes(a));
const stages = wanted.length ? wanted : ALL;

const P = path.join(ROOT, 'projects', proj);
const OUT = path.join(P, 'out');
const PUB = path.join(STUDIO, 'public', 'pilot');
fs.mkdirSync(OUT, {recursive: true});
const statePath = path.join(P, 'state.json');
const state = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : {stages: {}, scenes: {}};
const save = () => fs.writeFileSync(statePath, JSON.stringify(state, null, 1));
const log = (m) => console.log(`[${new Date().toLocaleTimeString('en-GB')}] ${m}`);

const hashFiles = (...items) => {
	const h = crypto.createHash('sha1');
	const walk = (p) => {
		if (!fs.existsSync(p)) return;
		if (fs.statSync(p).isDirectory()) for (const f of fs.readdirSync(p).sort()) walk(path.join(p, f));
		else h.update(p).update(fs.readFileSync(p));
	};
	for (const i of items) typeof i === 'string' && fs.existsSync(i) ? walk(i) : h.update(JSON.stringify(i));
	return h.digest('hex').slice(0, 16);
};
const run = (cmd, a, cwd = ROOT) => execFileSync(cmd, a, {cwd, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26}).toString();
const remotion = (a) => run('npx', ['remotion', ...a, '--log=error'], STUDIO);
const codeHash = () => hashFiles(path.join(STUDIO, 'src'), path.join(STUDIO, 'public', 'models'), path.join(STUDIO, 'public', 'fonts'), path.join(STUDIO, 'remotion.config.ts'));

const stage = (name, inputsHash, fn) => {
	if (!stages.includes(name)) return;
	const prev = state.stages[name];
	if (!force && prev?.status === 'ok' && prev.hash === inputsHash) {
		log(`⏭  ${name}: لا تغييرات — تم التخطي (من الذاكرة المؤقتة)`);
		return;
	}
	log(`▶  ${name}: بدء`);
	const t0 = Date.now();
	try {
		const extra = fn() || {};
		state.stages[name] = {status: 'ok', hash: inputsHash, at: new Date().toISOString(), seconds: Math.round((Date.now() - t0) / 1000), ...extra};
		log(`✔  ${name}: تم (${state.stages[name].seconds} ث)`);
	} catch (e) {
		state.stages[name] = {status: 'failed', hash: inputsHash, at: new Date().toISOString(), error: String(e.stderr || e.message).slice(0, 2000)};
		save();
		log(`✖  ${name}: فشل — ${state.stages[name].error.split('\n')[0]}`);
		process.exit(2);
	}
	save();
};

const script = JSON.parse(fs.readFileSync(path.join(P, 'script.json'), 'utf8'));

// ---------- 1. script: facts + hook/structure lint ----------
stage('script', hashFiles(path.join(P, 'script.json')), () => {
	const problems = [];
	const warnings = [];
	const words = script.phrases.flatMap((p) => p.text.split(/\s+/));
	const target = script.targetSeconds ?? 10;
	const wps = words.length / target;
	if (wps > 3.2) problems.push(`النص طويل: ${words.length} كلمة لـ ${target} ث`);
	if (wps < 2.0) warnings.push(`النص قصير نسبيًا: ${words.length} كلمة`);
	const hook = script.phrases[0].text;
	if (hook.split(/\s+/).length > 14) problems.push('الهوك أطول من 14 كلمة');
	if (/^(hi|hey|hello|today|in this video|welcome|so,)/i.test(hook)) problems.push('الهوك يبدأ بمقدمة غير ضرورية');
	if (!/\d|hundred|thousand|million|billion|never|actually|but/i.test(hook)) warnings.push('الهوك لا يحتوي رقمًا أو تناقضًا يثير الفضول');
	const facts = Object.fromEntries(script.facts.map((f) => [f.id, f]));
	for (const p of script.phrases) {
		for (const k of p.keywords) if (!p.text.toLowerCase().includes(k.toLowerCase())) problems.push(`الكلمة المفتاحية "${k}" غير موجودة في ${p.id}`);
		for (const f of p.facts) {
			if (!facts[f]) problems.push(`المعلومة ${f} غير معرّفة`);
			else if (facts[f].status !== 'verified' || !facts[f].sources?.length) problems.push(`المعلومة ${f} غير موثّقة بمصدر`);
		}
	}
	// Flesch–Kincaid grade (short-form target: easy to follow, grade <= 8)
	const syl = (w) => Math.max(1, (w.toLowerCase().match(/[aeiouy]+/g) || []).length);
	const sentences = script.phrases.length;
	const grade = 0.39 * (words.length / sentences) + 11.8 * (words.reduce((a, w) => a + syl(w), 0) / words.length) - 15.59;
	if (grade > 8) warnings.push(`مستوى القراءة ${grade.toFixed(1)} أعلى من 8`);
	const pay = script.phrases.at(-1).text.toLowerCase();
	if (!/refill|rest|so |that's|which is why|because/.test(pay)) warnings.push('الجملة الأخيرة قد لا تغلق وعد الهوك');
	if (problems.length) throw new Error(problems.join(' | '));
	return {words: words.length, wordsPerSecond: +wps.toFixed(2), readingGrade: +grade.toFixed(1), warnings};
});

// ---------- 2. voice (free Kokoro; paid voices only after approval) ----------
stage('voice', hashFiles(path.join(P, 'script.json')), () => {
	if (script.voice.provider !== 'kokoro' && !script.voice.paidApproved) throw new Error('الصوت المدفوع يحتاج موافقة على النص النهائي (paidApproved=true)');
	fs.mkdirSync(PUB, {recursive: true});
	const o = run('python3', ['tools/voice.py', P, PUB]);
	const plan = JSON.parse(fs.readFileSync(path.join(PUB, 'plan.json'), 'utf8'));
	if (plan.durationMs > (script.targetSeconds ?? 10) * 1000) throw new Error(`الصوت أطول من المدة: ${plan.durationMs} ms`);
	return {cachedPhrases: (o.match(/cached/g) || []).length, synthesized: (o.match(/synth/g) || []).length, durationMs: plan.durationMs};
});

// ---------- 3. heart sounds / ambience ----------
stage('sfx', hashFiles(path.join(ROOT, 'tools', 'sfx.py'), String(script.targetSeconds ?? 10)), () => {
	run('python3', ['tools/sfx.py', path.join(PUB, 'heart.wav'), String(script.targetSeconds ?? 10)]);
});

const plan = () => JSON.parse(fs.readFileSync(path.join(PUB, 'plan.json'), 'utf8'));
const FPS = 30;
const TOTAL = (script.targetSeconds ?? 10) * FPS;
// Scenes = one camera move per narration phrase (see studio/src/pilot/camera.ts).
const scenes = () => {
	const ph = plan().phrases;
	return ph.map((p, i) => {
		const from = i === 0 ? 0 : Math.round(((p.startMs - 150) / 1000) * FPS);
		const to = i === ph.length - 1 ? TOTAL - 1 : Math.round(((ph[i + 1].startMs - 150) / 1000) * FPS) - 1;
		return {id: p.id, from, to};
	});
};

// ---------- 4. layout QC on sampled frames ----------
stage('layout', codeHash() + hashFiles(path.join(PUB, 'plan.json')), () => {
	const dir = path.join(P, 'cache', 'qc-frames');
	fs.rmSync(dir, {recursive: true, force: true});
	const frames = [];
	for (let f = 0; f < TOTAL; f += 5) frames.push(f);
	remotion(['render', 'HeartPilot', dir, `--frames=${frames.join(',')}`, '--image-format=jpeg', '--props={"qc":true}']);
	const rep = JSON.parse(run('python3', ['tools/qc.py', 'layout', path.join(dir, '*.jpeg')]));
	const bad = Object.entries(rep).filter(([, v]) => !v.ok);
	const sc = scenes();
	const failing = [...new Set(bad.map(([k]) => {
		const f = Number(k.match(/(\d+)/)[1]);
		return sc.find((s) => f >= s.from && f <= s.to)?.id;
	}))];
	fs.writeFileSync(path.join(OUT, 'qc-layout.json'), JSON.stringify(rep, null, 1));
	if (bad.length) throw new Error(`مشاكل تخطيط في ${bad.length} إطار، المشاهد: ${failing.join(', ')}`);
	return {framesChecked: frames.length};
});

// ---------- 5. low-res preview ----------
stage('preview', codeHash() + hashFiles(path.join(PUB)), () => {
	const f = path.join(OUT, 'preview-540.mp4');
	remotion(['render', 'HeartPilot', f, '--scale=0.5', '--crf=23', '--is-production=false']);
	const q = JSON.parse(run('python3', ['tools/qc.py', 'video', f]));
	if (!q.picture.ok) throw new Error('مشاكل في المعاينة: ' + JSON.stringify(q.picture.issues.slice(0, 5)));
	return {file: path.relative(ROOT, f)};
});

// ---------- 6. final render: per-scene chunks (cached), then mux audio ----------
stage('final', codeHash() + hashFiles(path.join(PUB)) + (sceneArg ?? ''), () => {
	const dir = path.join(P, 'cache', 'scenes');
	fs.mkdirSync(dir, {recursive: true});
	const ch = codeHash() + hashFiles(path.join(PUB, 'plan.json'));
	const list = [];
	let rendered = 0;
	for (const s of scenes()) {
		const key = crypto.createHash('sha1').update(`${ch}:${s.from}-${s.to}`).digest('hex').slice(0, 12);
		const f = path.join(dir, `${s.id}-${key}.mp4`);
		const redo = sceneArg === s.id || !fs.existsSync(f);
		if (redo) {
			log(`   🎬 مشهد ${s.id} (${s.from}–${s.to})`);
			remotion(['render', 'HeartPilot', f, `--frames=${s.from}-${s.to}`, '--muted', '--crf=16', '--pixel-format=yuv420p', '--is-production=false']);
			rendered++;
		} else log(`   ♻️  مشهد ${s.id}: من الذاكرة المؤقتة`);
		state.scenes[s.id] = {file: path.relative(ROOT, f), from: s.from, to: s.to};
		list.push(`file '${f}'`);
	}
	const lst = path.join(dir, 'list.txt');
	fs.writeFileSync(lst, list.join('\n'));
	const out = path.join(OUT, `${proj}.mp4`);
	// H.264 High, yuv420p (TV range), AAC 48 kHz, faststart for social platforms
	run('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-i', path.join(PUB, 'vo.wav'), '-i', path.join(PUB, 'heart.wav'),
		'-filter_complex', '[1:a]volume=1.0[v];[2:a]volume=0.55[h];[v][h]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]',
		'-map', '0:v', '-map', '[a]', '-vf', 'scale=out_range=tv,format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', '-crf', '17', '-preset', 'slow',
		'-r', '30', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', String(TOTAL / FPS), '-movflags', '+faststart', out]);
	const q = JSON.parse(run('python3', ['tools/qc.py', 'video', out]));
	fs.writeFileSync(path.join(OUT, 'qc-video.json'), JSON.stringify(q, null, 1));
	if (!q.format.ok) throw new Error('صيغة الملف غير صحيحة: ' + JSON.stringify(q.format));
	if (!q.picture.ok) throw new Error('مشاكل في الصورة: ' + JSON.stringify(q.picture.issues.slice(0, 5)));
	return {file: path.relative(ROOT, out), scenesRendered: rendered, ...q.format};
});

// ---------- 7. Arabic report ----------
stage('report', hashFiles(statePath, path.join(P, 'script.json')) + Date.now(), () => {
	run('node', ['src/report.mjs', proj]);
	return {file: `projects/${proj}/out/report.html`};
});
log('انتهى.');
