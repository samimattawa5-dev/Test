#!/usr/bin/env node
// محرك الإنتاج العام — generic production runner for any body topic (coffee, heart, lungs, sleep ...).
// Usage: node src/produce.mjs <project> [stage ...] [--force] [--scene <id>] [--concurrency N]
// Stages: voice bed stills preview final mux subs qc
// - every stage hashes its inputs; unchanged stages are skipped (no repeated credits / renders)
// - final renders one chunk per script scene; chunks are cached, so after an interruption or a fix
//   only the missing / changed scene is rendered again (--scene s6 forces just that one)
// - all output is logged to projects/<id>/out/render.log
import {spawn, spawnSync} from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const STUDIO = path.join(ROOT, 'studio');
const args = process.argv.slice(2);
const proj = args[0];
if (!proj) {
	console.log('الاستخدام: node src/produce.mjs <project> [voice bed stills preview final mux subs qc] [--force] [--scene id]');
	process.exit(1);
}
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const force = args.includes('--force');
const onlyScene = opt('--scene', null);
const conc = opt('--concurrency', '4');
const ALL = ['voice', 'bed', 'stills', 'preview', 'final', 'repair', 'mux', 'subs', 'qc'];
const wanted = args.slice(1).filter((a) => ALL.includes(a));
const stages = wanted.length ? wanted : ALL;

const P = path.join(ROOT, 'projects', proj);
const S = JSON.parse(fs.readFileSync(path.join(P, 'script.json'), 'utf8'));
const OUT = path.join(P, 'out');
const CH = path.join(P, 'cache', 'chunks');
const PUB = path.join(STUDIO, 'public', S.publicDir ?? proj.split('-')[0]);
for (const d of [OUT, CH, PUB]) fs.mkdirSync(d, {recursive: true});
const LOG = path.join(OUT, 'render.log');
const statePath = path.join(P, 'state.json');
const state = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : {stages: {}, chunks: {}};
state.chunks ??= {};
const save = () => fs.writeFileSync(statePath, JSON.stringify(state, null, 1));
const log = (m) => {
	const line = `[${new Date().toISOString().slice(11, 19)}] ${m}`;
	console.log(line);
	fs.appendFileSync(LOG, line + '\n');
};
const hashOf = (...items) => {
	const h = crypto.createHash('sha1');
	const walk = (p) => {
		if (fs.statSync(p).isDirectory()) for (const f of fs.readdirSync(p).sort()) walk(path.join(p, f));
		else h.update(p).update(fs.readFileSync(p));
	};
	for (const i of items) (typeof i === 'string' && fs.existsSync(i) ? walk(i) : h.update(JSON.stringify(i)));
	return h.digest('hex').slice(0, 16);
};
const run = (cmd, a, cwd = ROOT) => {
	const r = spawnSync(cmd, a, {cwd, encoding: 'utf8', maxBuffer: 1 << 28});
	if (r.status !== 0) {
		fs.appendFileSync(LOG, `ERROR ${cmd} ${a.join(' ')}\n${r.stdout}\n${r.stderr}\n`);
		throw new Error(`${cmd} failed (see render.log): ${(r.stderr || '').split('\n').filter(Boolean).slice(-3).join(' | ')}`);
	}
	return r.stdout;
};
const remotion = (a) => run('npx', ['remotion', ...a, '--log=error', `--concurrency=${conc}`], STUDIO);
const codeHash = () => hashOf(path.join(STUDIO, 'src'), path.join(STUDIO, 'public', 'models'), path.join(STUDIO, 'public', 'fonts'), path.join(STUDIO, 'remotion.config.ts'));
const plan = () => JSON.parse(fs.readFileSync(path.join(PUB, 'plan.json'), 'utf8'));
const FPS = S.fps ?? 30;

const stage = (name, h, fn) => {
	if (!stages.includes(name)) return;
	const prev = state.stages[name];
	if (!force && !onlyScene && prev?.status === 'ok' && prev.hash === h) return log(`⏭  ${name}: لا تغييرات — تخطٍّ`);
	log(`▶  ${name}`);
	const t0 = Date.now();
	try {
		const extra = fn() ?? {};
		state.stages[name] = {status: 'ok', hash: h, seconds: Math.round((Date.now() - t0) / 1000), at: new Date().toISOString(), ...extra};
		log(`✔  ${name} (${state.stages[name].seconds}s)`);
	} catch (e) {
		state.stages[name] = {status: 'failed', error: String(e.message ?? e)};
		log(`✖  ${name}: ${e.message}`);
		save();
		process.exit(1);
	}
	save();
};

// 1) voice: free TTS per phrase (cached); paid voices need explicit approval in script.json
stage('voice', hashOf(path.join(P, 'script.json')), () => {
	if (S.voice.paidApproved === false && !['kokoro', 'piper'].includes(S.voice.provider)) throw new Error('الصوت المدفوع يحتاج موافقة (paidApproved=true) بعد مراجعة النص');
	const o = run('python3', ['tools/voice.py', P, PUB]);
	return {cached: Number((o.match(/cachedPhrases (\d+)/) ?? [])[1] ?? 0), durationMs: plan().durationMs};
});
// 2) music + sfx bed (synthesized)
stage('bed', hashOf(path.join(P, 'sound.json'), path.join(ROOT, 'tools', 'bed.py')), () => {
	run('python3', ['tools/bed.py', P, path.join(PUB, 'bed.wav')]);
});
// 3) stills: one contact sheet per scene (mid + edges) for visual review
stage('stills', hashOf(codeHash(), plan()), () => {
	const fr = S.scenes.flatMap((s) => [s.from + 0.25, (s.from + s.to) / 2, s.to - 0.25]).map((t) => Math.round(t * FPS));
	run('bash', ['tools/sheet.sh', S.composition, fr.join(','), path.join(OUT, 'stills.jpg'), '0.5']);
});
// 4) preview: low-res, 30 fps, full audio -> motion check before the expensive final
stage('preview', hashOf(codeHash(), plan(), path.join(PUB, 'bed.wav')), () => {
	const f = path.join(OUT, `${proj}-preview.mp4`);
	remotion(['render', S.composition, f, '--scale=0.4', '--props={"fps":30}', '--crf=26', '--pixel-format=yuv420p']);
	return {file: path.basename(f)};
});
// 5) final: chunk per scene at full res / fps, muted (audio is muxed once at the end)
const ranges = () => {
	const total = Math.round((plan().durationMs / 1000) * FPS);
	return S.scenes.map((s, i) => ({id: s.id, from: Math.round(s.from * FPS), to: i === S.scenes.length - 1 ? total - 1 : Math.round(S.scenes[i + 1].from * FPS) - 1}));
};
// SwiftShader renders WebGL in ONE single-threaded GPU process per browser, so Remotion's
// --concurrency does not scale. Instead N independent renders (one browser each) run in parallel.
const renderChunk = (r, f) =>
	new Promise((res, rej) => {
		const a = ['remotion', 'render', S.composition, f, `--frames=${r.from}-${r.to}`, '--muted', '--crf=16', '--pixel-format=yuv420p', '--x264-preset=medium', '--concurrency=1', '--log=error'];
		const p = spawn('npx', a, {cwd: STUDIO});
		let err = '';
		p.stderr.on('data', (d) => (err += d));
		p.on('close', (code) => (code === 0 ? res() : rej(new Error(`chunk ${r.id}: ${err.split('\n').filter(Boolean).slice(-3).join(' | ')}`))));
	});
// sporadic blank WebGL frames (software GL under load) are detected and only those frames re-rendered
const blankFrames = (f, from) => {
	const allow = (S.qcAllow ?? []).map(([a, b]) => [Math.round(a * FPS) - from, Math.round(b * FPS) - from]);
	const r = JSON.parse(run('python3', ['tools/qc.py', 'video', f, String(FPS), '[]', 'noaudio']));
	return r.picture.issues.filter((i) => i.type === 'empty_or_black' && !allow.some(([a, b]) => i.frame >= a && i.frame <= b)).map((i) => i.frame);
};
const patchChunk = async (r, f, bad) => {
	const groups = [];
	for (const b of bad.sort((x, y) => x - y)) {
		const g = groups[groups.length - 1];
		if (g && b <= g[1] + 2) g[1] = b;
		else groups.push([b, b]);
	}
	const parts = [];
	for (const [a, b] of groups) {
		const pf = f.replace('.mp4', `.patch${a}.mp4`);
		await renderChunk({id: `${r.id}-patch`, from: r.from + a, to: r.from + b}, pf);
		parts.push({a, b, pf});
	}
	const inputs = ['-i', f, ...parts.flatMap((p) => ['-i', p.pf])];
	const segs = [];
	let cur = 0;
	parts.forEach((p, k) => {
		if (p.a > cur) segs.push(`[0:v]trim=start_frame=${cur}:end_frame=${p.a},setpts=PTS-STARTPTS[s${segs.length}]`);
		segs.push(`[${k + 1}:v]setpts=PTS-STARTPTS[s${segs.length}]`);
		cur = p.b + 1;
	});
	const total = r.to - r.from + 1;
	if (cur < total) segs.push(`[0:v]trim=start_frame=${cur},setpts=PTS-STARTPTS[s${segs.length}]`);
	const fc = segs.join(';') + ';' + segs.map((_, i) => `[s${i}]`).join('') + `concat=n=${segs.length}:v=1:a=0[v]`;
	const tmp = f.replace('.mp4', '.patched.mp4');
	run('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc, '-map', '[v]', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', String(FPS), tmp]);
	fs.renameSync(tmp, f);
	for (const p of parts) fs.rmSync(p.pf);
};
const stageAsync = async (name, h, fn) => {
	if (!stages.includes(name)) return;
	const prev = state.stages[name];
	if (!force && !onlyScene && prev?.status === 'ok' && prev.hash === h) return log(`⏭  ${name}: لا تغييرات — تخطٍّ`);
	log(`▶  ${name}`);
	const t0 = Date.now();
	try {
		const extra = (await fn()) ?? {};
		state.stages[name] = {status: 'ok', hash: h, seconds: Math.round((Date.now() - t0) / 1000), at: new Date().toISOString(), ...extra};
		log(`✔  ${name} (${state.stages[name].seconds}s)`);
	} catch (e) {
		state.stages[name] = {status: 'failed', error: String(e.message ?? e)};
		log(`✖  ${name}: ${e.message}`);
		save();
		process.exit(1);
	}
	save();
};
await stageAsync('final', hashOf(codeHash(), plan()), async () => {
	const code = codeHash();
	const pl = hashOf(plan());
	const todo = [];
	for (const r of ranges()) {
		const key = hashOf(code, pl, r);
		const f = path.join(CH, `${r.id}.mp4`);
		const cached = state.chunks[r.id]?.key === key && fs.existsSync(f);
		if (onlyScene ? !onlyScene.split(',').includes(r.id) && fs.existsSync(f) : cached && !force) {
			log(`   ⏭  ${r.id} (${r.from}-${r.to}) محفوظ مسبقاً`);
			continue;
		}
		todo.push({r, f, key});
	}
	const workers = Number(opt('--workers', '4'));
	let i = 0;
	const worker = async () => {
		while (i < todo.length) {
			const {r, f, key} = todo[i++];
			const t0 = Date.now();
			log(`   ▶ ${r.id}: frames ${r.from}-${r.to}`);
			await renderChunk(r, f);
			const n = Number(run('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', f]).replace(/[^0-9]/g, ''));
			const want = r.to - r.from + 1;
			if (n !== want) throw new Error(`chunk ${r.id}: ${n}/${want} frames (missing frames)`);
			for (let attempt = 0; attempt < 2; attempt++) {
				const bad = blankFrames(f, r.from);
				if (!bad.length) break;
				log(`   ⚠ ${r.id}: ${bad.length} blank frame(s) ${bad.slice(0, 8).join(',')} → re-render only these`);
				await patchChunk(r, f, bad);
			}
			state.chunks[r.id] = {key, frames: n, seconds: Math.round((Date.now() - t0) / 1000), at: new Date().toISOString()};
			save();
			log(`   ✔ ${r.id}: ${n} frames, ${state.chunks[r.id].seconds}s (${(state.chunks[r.id].seconds / n).toFixed(2)} s/frame/worker)`);
		}
	};
	await Promise.all(Array.from({length: workers}, worker));
	return {rendered: todo.length, workers};
});

// 5b) repair: verify every chunk for blank frames and patch only those frames (cheap, idempotent)
await stageAsync('repair', hashOf(Object.values(state.chunks).map((c) => c.key + c.at)), async () => {
	let fixed = 0;
	for (const r of ranges()) {
		const f = path.join(CH, `${r.id}.mp4`);
		if (!fs.existsSync(f)) throw new Error(`chunk ${r.id} missing`);
		for (let attempt = 0; attempt < 2; attempt++) {
			const bad = blankFrames(f, r.from);
			if (!bad.length) break;
			log(`   ⚠ ${r.id}: blank frames ${bad.join(',')} → re-render only these`);
			await patchChunk(r, f, bad);
			fixed += bad.length;
			state.chunks[r.id].patched = (state.chunks[r.id].patched ?? 0) + bad.length;
		}
		state.chunks[r.id].verified = true;
		save();
	}
	return {fixed};
});

// 6) mux: concat chunks, mix voice + bed, loudness -14 LUFS; also a version without voice-over
// two-pass EBU R128 loudness: measure the mixed audio first, then normalise linearly (single-pass loudnorm undershoots)
const loud2 = (inputs, pre, I) => {
	// measure → static gain + look-ahead limiter (−1.7 dBTP) → re-measure and correct (limiter eats loudness on transients)
	const measure = (chain) => {
		const m = spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...inputs, '-filter_complex', `${pre}${chain}ebur128[a]`, '-map', '[a]', '-f', 'null', '-'], {encoding: 'utf8'});
		return Number([...m.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()[1]);
	};
	const lim = 'alimiter=limit=0.82:level=0:attack=4:release=60:asc=1';
	let gain = I - measure('');
	for (let k = 0; k < 3; k++) {
		const got = measure(`volume=${gain.toFixed(2)}dB,${lim},`);
		if (Math.abs(got - I) < 0.3) break;
		gain += I - got;
	}
	return `volume=${gain.toFixed(2)}dB,${lim}`;
};
stage('mux', hashOf(state.chunks, path.join(PUB, 'vo.wav'), path.join(PUB, 'bed.wav'), S.mix ?? {}), () => {
	const list = path.join(CH, 'list.txt');
	fs.writeFileSync(list, ranges().map((r) => `file '${path.join(CH, r.id + '.mp4')}'`).join('\n'));
	const dur = (plan().durationMs / 1000).toFixed(3);
	const bedGain = S.mix?.bed ?? 0.34;
	const v = ['-vf', 'scale=out_range=tv,format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', '-crf', '19', '-preset', 'slow', '-maxrate', '14M', '-bufsize', '28M', '-r', String(FPS), '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '192k', '-t', dur];
	const mixPre = `[1:a]volume=1.0[v];[2:a]volume=${bedGain}[b];[v][b]amix=inputs=2:normalize=0,`;
	run('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-i', path.join(PUB, 'vo.wav'), '-i', path.join(PUB, 'bed.wav'), '-filter_complex', `${mixPre}${loud2(['-i', path.join(PUB, 'vo.wav'), '-i', path.join(PUB, 'bed.wav')], mixPre.replaceAll('[1:a]', '[0:a]').replaceAll('[2:a]', '[1:a]'), -14)},aresample=48000[a]`, '-map', '0:v', '-map', '[a]', ...v, path.join(OUT, `${proj}.mp4`)]);
	run('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-i', path.join(PUB, 'bed.wav'), '-filter_complex', `[1:a]${loud2(['-i', path.join(PUB, 'bed.wav')], '[0:a]', -16)},aresample=48000[a]`, '-map', '0:v', '-map', '[a]', ...v, path.join(OUT, `${proj}-ohne-sprecher.mp4`)]);
});
// 7) subtitles: SRT + WebVTT per phrase (max 2 lines x 42 chars) and word-timed JSON
stage('subs', hashOf(plan()), () => {
	const p = plan();
	const ts = (ms, sep) => {
		const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60, x = Math.round(ms % 1000);
		return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}${sep}${String(x).padStart(3, '0')}`;
	};
	const wrap = (t) => {
		if (t.length <= 42) return t;
		const w = t.split(' ');
		let best = 1, bd = 1e9;
		for (let i = 1; i < w.length; i++) {
			const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length);
			if (d < bd) (bd = d), (best = i);
		}
		return w.slice(0, best).join(' ') + '\n' + w.slice(best).join(' ');
	};
	const cues = p.phrases.map((ph) => ({a: ph.startMs, b: ph.endMs, text: wrap(ph.text)}));
	fs.writeFileSync(path.join(OUT, `${proj}.de.srt`), cues.map((c, i) => `${i + 1}\n${ts(c.a, ',')} --> ${ts(c.b, ',')}\n${c.text}\n`).join('\n'));
	fs.writeFileSync(path.join(OUT, `${proj}.de.vtt`), 'WEBVTT\n\n' + cues.map((c) => `${ts(c.a, '.')} --> ${ts(c.b, '.')}\n${c.text}\n`).join('\n'));
	fs.writeFileSync(path.join(OUT, `${proj}.words.json`), JSON.stringify(p.captions, null, 1));
});
// 8) qc: format, frame count, black/frozen/jump frames (intentional transitions whitelisted)
stage('qc', hashOf(fs.existsSync(path.join(OUT, `${proj}.mp4`)) ? fs.statSync(path.join(OUT, `${proj}.mp4`)).mtimeMs : 0), () => {
	const allow = JSON.stringify(S.qcAllow ?? []);
	const r = JSON.parse(run('python3', ['tools/qc.py', 'video', path.join(OUT, `${proj}.mp4`), String(FPS), allow]));
	const r2 = JSON.parse(run('python3', ['tools/qc.py', 'video', path.join(OUT, `${proj}-ohne-sprecher.mp4`), String(FPS), allow]));
	const lufs = run('bash', ['-c', `ffmpeg -nostats -i '${path.join(OUT, proj + '.mp4')}' -af ebur128 -f null - 2>&1 | grep -E '^\\s+I:' | tail -1`]).trim();
	fs.writeFileSync(path.join(OUT, 'qc-video.json'), JSON.stringify({final: r, noVoice: r2, loudness: lufs}, null, 1));
	log(`   QC: format ${r.format.ok ? 'ok' : 'FAIL'}, frames ${r.format.frames}, picture issues ${r.picture.issues.length}, ${lufs}`);
	if (!r.format.ok) throw new Error('format check failed');
	return {issues: r.picture.issues.length};
});
log('انتهى');
