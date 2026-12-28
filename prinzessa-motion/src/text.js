// Word-by-word title line: each word whips in from the right with a horizontal shutter blur, the line re-centres.
import { clamp, outCubic, smooth } from './util.js';
const COL = { w: ['#fffdf6', '#cdc6b8'], r: ['#ff3038', '#b80f1b'], y: ['#ffd24a', '#e39b14'], g: ['#7dff9a', '#1fae4a'], p: ['#ff9ad6', '#ff2f9a'], b: ['#a8ecff', '#2fa4f4'] };
export function drawText(g, W, H, s, beat, BEAT) {
  const px = H * .118, lh = H * .128, y0 = H * .142; g.font = `${px}px Anton`; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  const lines = [[]]; for (const w of s.text || []) { if (w === '/') { lines.push([]); continue; } lines[lines.length - 1].push(w); }
  const fade = s.last ? 1 : s.end ? 1 - clamp((beat - s.end + .12) / .12) : 1 - clamp((beat - (s.b - .32)) / .26), sp = px * .235;
  lines.forEach((ln, li) => {
    const ws = ln.map(([b, w, c]) => ({ w, c: c || 'w', p: clamp((beat - b) * BEAT / .15), wd: g.measureText(w).width })).filter(w => w.p > 0); if (!ws.length) return;
    const tot = ws.reduce((a, w, i) => a + (w.wd + (i ? sp : 0)) * (i ? smooth(w.p) : 1), 0); let x = W / 2 - tot / 2; const y = y0 + li * lh;
    for (const w of ws) { const e = outCubic(w.p), off = (1 - e) * W * .10, n = w.p < 1 ? 12 : 1, spread = (1 - e) * W * .055;
      const gr = g.createLinearGradient(0, y - px * .88, 0, y); gr.addColorStop(.2, COL[w.c][0]); gr.addColorStop(1, COL[w.c][1]);
      g.save(); g.fillStyle = gr;
      if (n === 1) { g.globalAlpha = fade; g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = H * .016; g.shadowOffsetY = H * .005; g.lineJoin = 'round'; g.lineWidth = px * .075; g.strokeStyle = 'rgba(24,8,14,.80)'; g.strokeText(w.w, x, y); g.shadowColor = 'transparent'; g.fillText(w.w, x, y); }
      else for (let k = 0; k < n; k++) { g.globalAlpha = fade * clamp(w.p * 1.6) * 1.7 / n; g.fillText(w.w, x + off + (k / (n - 1) - .5) * 2 * spread, y); }
      g.restore(); x += (w.wd + sp) * (ws.indexOf(w) === ws.length - 1 ? 1 : 1); }
  });
  if (s.pill) { const [b, fn] = s.pill, p = clamp((beat - b) * BEAT / .2); if (p > 0) { const parts = fn(beat), f = H * .034; g.save(); g.globalAlpha = p * fade; g.font = `800 ${f}px Inter`; const ws = parts.map(([t]) => g.measureText(t).width), pad = f * .9, wd = ws.reduce((a, b) => a + b, 0) + (parts.length - 1) * f * .5 + pad * 2, h = f * 2, x = W / 2 - wd / 2, y = H * .925 - h / 2 + (1 - outCubic(p)) * 26;
    g.fillStyle = 'rgba(12,10,18,.86)'; g.beginPath(); g.roundRect(x, y, wd, h, h / 2); g.fill(); g.textBaseline = 'middle'; let cx = x + pad; parts.forEach(([t, c], i) => { g.fillStyle = c; g.fillText(t, cx, y + h * .53); cx += ws[i] + f * .5; }); g.restore(); } }
}
