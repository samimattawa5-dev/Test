// node render.mjs <frames-dir> <width> <first> <last> [workers] [extra query]  -- frames are independent, so ranges can be re-rendered; RESUME=1 only renders missing ones
import fs from 'node:fs'; import path from 'node:path'; import { open, grab } from './shot.mjs';
const [, , dir, w, a, b, n = 4, ex = ''] = process.argv; fs.mkdirSync(dir, { recursive: true }); const F = []; for (let f = +a; f <= +b; f++) if (!process.env.RESUME || !fs.existsSync(path.join(dir, `f${String(f).padStart(4, '0')}.jpg`))) F.push(f); let done = 0; const t0 = Date.now();
const S = Math.ceil(F.length / n); await Promise.all(Array.from({ length: +n }, async (_, k) => { const { pg, close } = await open(w, ex); for (const f of F.slice(k * S, (k + 1) * S)) { fs.writeFileSync(path.join(dir, `f${String(f).padStart(4, '0')}.jpg`), await grab(pg, f / 30)); done++; } await close(); }));
console.log(done, 'frames', ((Date.now() - t0) / 1000).toFixed(1), 's'); process.exit(0);
