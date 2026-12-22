// node shot.mjs <out-dir> <width> <t1,t2,...> [extra query]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
export async function open(w, extra = '') { const { chromium } = createRequire(import.meta.url)('playwright'); const root = path.dirname(new URL(import.meta.url).pathname);
  const mime = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf' };
  const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const pg = await br.newPage({ viewport: { width: 1500, height: 1130 } });
  pg.on('pageerror', e => console.error('PAGEERROR', e.message)); pg.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|ReadPixels/.test(m.text())) console.error(m.type(), m.text().slice(0, 600)); });
  await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?w=${w}${extra}`); await pg.waitForFunction(() => window.READY, null, { timeout: 60000 }); return { pg, close: async () => { await br.close(); srv.close(); } }; }
export async function grab(pg, t) { const u = await pg.evaluate(t => window.frame(t), t); return Buffer.from(u.slice(u.indexOf(',') + 1), 'base64'); }
if (process.argv[1] === new URL(import.meta.url).pathname) { const [, , dir, w, ts, ex = ''] = process.argv; fs.mkdirSync(dir, { recursive: true }); const { pg, close } = await open(w, ex);
  for (const t of ts.split(',').map(Number)) { const a = Date.now(); fs.writeFileSync(path.join(dir, `t${t.toFixed(2).padStart(5, '0')}.jpg`), await grab(pg, t)); console.log(t, Date.now() - a, 'ms'); } await close(); }
