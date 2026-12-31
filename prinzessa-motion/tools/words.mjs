// node tools/words.mjs <cut> <from-beat> <to-beat> [step]: words that touch the edge of the picture, and beats without a face
import { open } from '../shot.mjs';
const [, , cut, a, z, st = .2] = process.argv, { pg, close } = await open(320, `&fast&cut=${cut}`), R = [];
for (let b = +a; b < +z; b += +st) R.push([b, await pg.evaluate(b => window.places(b), b + 1e-4)]);
const M = {}; let last = '';
for (const [b, r] of R) for (const [w, e] of Object.entries(r.W)) { const k = `${String(r.i + 1).padStart(2)} ${w}`, q = M[k] ||= { all: 0, bad: [], best: 9 }; const m = Math.max(-e[0], e[1], -e[2], e[3]); q.all++; q.best = Math.min(q.best, m); if (m > .985) q.bad.push(`${b.toFixed(1)}(${[e[0], e[1], e[2], e[3]].map(x => x.toFixed(2)).join(' ')})`); }
for (const [k, q] of Object.entries(M)) console.log(k.padEnd(14), `ok ${q.all - q.bad.length}/${q.all}`, q.bad.length ? 'edge: ' + q.bad.slice(0, 9).join(' ') : '');
const F = R.map(([b, r]) => [b, r.i + 1, Math.max(0, ...r.F.filter(f => Math.abs(f[0]) < .9 && Math.abs(f[1]) < .92).map(f => f[2]))]); let S = {}; for (const [b, i, h] of F) (S[i] ||= []).push(h); console.log('head size by scene (share of picture height):', Object.entries(S).map(([i, L]) => `${i}: ${Math.min(...L).toFixed(2)}-${Math.max(...L).toFixed(2)}`).join('  ')); await close();
