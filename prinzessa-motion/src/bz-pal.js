// Colour world of "Benzin". ?cut=benzin: petrol colours. ?cut=benzinrot: red and black, nothing in between.
import { MAT, HUE, std, THREE } from './yy-kit.js'; import { clamp } from './util.js';
export const ROT = ['benzinrot', 'brlook'].includes(new URLSearchParams(location.search).get('cut'));
/** a in the coloured film, b in the red and black one */
export const pick = (a, b) => ROT ? b : a;
if (ROT) {
  Object.assign(HUE, { night: ['#030102', '#5a0610', '#2a0408', '#c8323a'], red: ['#040102', '#9a0c1a', '#4a0610', '#ff5a50'], gold: ['#030102', '#7a0c12', '#1c0306', '#ff6a58'], rose: ['#050102', '#b40e1e', '#5a0812', '#ff6058'], ice: ['#020102', '#34060c', '#16040a', '#a83038'], mono: ['#020102', '#26060a', '#120306', '#a04a4a'] });
  const red = (c, e, k, r = .10) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 1, envMapIntensity: 1.8, emissive: e, emissiveIntensity: k });
  Object.assign(MAT, { gold: () => red('#d8101e', '#ff1420', .34, .16), white: () => red('#e01424', '#ff1626', .42, .18), chrome: () => std('#f4f0f0', .10, 1, { envMapIntensity: 3.2, emissive: '#8a1a20', emissiveIntensity: .16 }) }); const st = MAT.stone; MAT.stone = () => { const m = st(); m.color.set('#ff2a30'); m.emissive.set('#c00c18'); m.emissiveIntensity = .16; return m; };
}
// ---- last step of every picture: only red, black and the light in between -------------------------------------------------------------------
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, N = 1024; let T;
/** tables: how red a hue is, how dark a cold colour gets, tone curves */
function tables() { if (T) return T; const HR = new Float32Array(361), HS = new Float32Array(361); for (let h = 0; h <= 360; h++) { const d = Math.abs((h + 180) % 360 - 180), o = h > 6 && h < 58 ? ss(6, 16, h) * (1 - ss(46, 58, h)) : 0; HR[h] = 1 - ss(66, 112, d); HS[h] = o; } const C = new Float32Array(N + 1), G = new Float32Array(N + 1), W = new Float32Array(N + 1), B = new Float32Array(N + 1); for (let i = 0; i <= N; i++) { const v = i / N; B[i] = Math.min(1, (v + .62 * v * (1 - v) * ss(.16, .55, v)) * 1.05); C[i] = v < .5 ? .5 * Math.pow(v * 2, 1.20) : v; W[i] = Math.pow(clamp((v - .80) / .20), 1.3); G[i] = v * (.70 + .28 * v); } return T = { HR, HS, C, G, W, B }; }
/** red stays red, skin and white stay light, everything cold turns black */
export function rotSchwarz(g, w, h) {
  const { HR, HS, C, G, W, B } = tables(), im = g.getImageData(0, 0, w, h), d = im.data, n = d.length; let z = 1234567; for (let i = 0; i < n; i += 4) { z = Math.imul(z, 1664525) + 1013904223 | 0; const nz = (z >>> 24) / 255 - .5;
    const r = d[i], a = d[i + 1], b = d[i + 2], mx = r > a ? (r > b ? r : b) : (a > b ? a : b), mn = r < a ? (r < b ? r : b) : (a < b ? a : b), c = mx - mn; if (!mx) continue; const s = c / mx; let hu = 0; if (c) { hu = mx === r ? ((a - b) / c + 6) % 6 : mx === a ? (b - r) / c + 2 : (r - a) / c + 4; hu *= 60; }
    const q = hu | 0, warm = HR[q], sk = HS[q], lo = .12 + .40 * sk, hi = .40 + .44 * sk; let e = (s - lo) / (hi - lo); e = e < 0 ? 0 : e > 1 ? 1 : e; e = e * e * (3 - 2 * e); let f = (s - .10) / .30; f = f < 0 ? 0 : f > 1 ? 1 : f; const cold = f * (1 - warm);
    let v = (.15 * r + .295 * a + .055 * b + .5 * mx) / 255 * (1 - .66 * cold); let q2 = (v - .13 - .41 * (1 - sk)) / .28; q2 = q2 < 0 ? 0 : q2 > 1 ? 1 : q2; const k = 1 - (1 - e * warm) * q2 * q2 * (3 - 2 * q2); v = C[v * N | 0]; const vi = v * N | 0, t = W[vi], gr = G[vi], R0 = B[vi], L = v * .07 + .80 * t, M = v * .10 + .76 * t;
    let y = (s - .12) / .20; y = y < 0 ? 0 : y > 1 ? 1 : y; y *= sk; const wv = v * (1 - .10 * y), g2 = gr * (1 - .27 * y), b2 = gr * (.985 - .30 * y); // skin keeps a warm tone, white things stay white
    d[i] = 255 * (wv * (1 - k) + R0 * k) + nz; d[i + 1] = 255 * (g2 * (1 - k) + L * k) + nz * .5; d[i + 2] = 255 * (b2 * (1 - k) + M * k) + nz * .5;
  } g.putImageData(im, 0, 0);
}
