// Colour world of "Benzin". ?cut=benzin: petrol colours. ?cut=benzinrot: red and black, nothing in between.
import { MAT, HUE, std, THREE } from './yy-kit.js'; import { clamp } from './util.js';
// ?cut=benzinsw: black, white and red. Same scenes as the red and black cut, but the light is white, people keep the colour of their skin and red is only an accent.
const CUT = new URLSearchParams(location.search).get('cut');
export const SW = ['benzinsw', 'swlook', 'benzinmix', 'benzinlicht'].includes(CUT), ROT = SW || ['benzinrot', 'brlook'].includes(CUT);
/** a in the coloured film, b in the red and black one, c in the black, white and red one (without c: b) */
export const pick = (a, b, c = b) => SW ? c : ROT ? b : a;
if (SW) {
  Object.assign(HUE, { night: ['#010102', '#26262c', '#0c0c10', '#9a9aa4'], red: ['#010102', '#3a3a42', '#141418', '#c8c8d0'], gold: ['#010102', '#2c2c32', '#0e0e12', '#b0b0b8'], rose: ['#020103', '#34343c', '#141418', '#d0d0d8'], ice: ['#010102', '#3a3a44', '#16161c', '#d8d8e2'], mono: ['#010102', '#2a2a30', '#101014', '#a8a8b0'] });
  const gloss = (c, e, k, r) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 1, envMapIntensity: 1.3, emissive: e, emissiveIntensity: k });
  Object.assign(MAT, { gold: () => gloss('#f6f4f4', '#ffffff', .22, .16), white: () => gloss('#f6f4f4', '#ffffff', .24, .18), red: (e = .5) => gloss('#e00c22', '#ff0c26', .10 + .5 * e, .14), chrome: () => std('#f4f4f6', .10, 1, { envMapIntensity: 3.4, emissive: '#8a8a92', emissiveIntensity: .12 }) });
} else if (ROT) {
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
/** black, white and red: skin, hair and wood stay as they are, reds become one clear red, every other colour turns grey */
export function schwarzWeissRot(g, w, h) {
  const im = g.getImageData(0, 0, w, h), d = im.data, n = d.length; let z = 7654321;
  for (let i = 0; i < n; i += 4) { z = Math.imul(z, 1664525) + 1013904223 | 0; const nz = ((z >>> 24) / 255 - .5) * 1.4, r = d[i], a = d[i + 1], b = d[i + 2], mx = r > a ? (r > b ? r : b) : (a > b ? a : b), mn = r < a ? (r < b ? r : b) : (a < b ? a : b), c = mx - mn; if (!c) { d[i] += nz; d[i + 1] += nz; d[i + 2] += nz; continue; }
    const s = c / mx; let hu = (mx === r ? ((a - b) / c + 6) % 6 : mx === a ? (b - r) / c + 2 : (r - a) / c + 4) * 60; if (hu > 180) hu -= 360;
    const sk = (hu < 3 ? 0 : hu < 11 ? (hu - 3) / 8 : hu < 32 ? 1 : hu < 41 ? (41 - hu) / 9 : 0) * (s < .82 ? 1 : s < .94 ? (.94 - s) / .12 : 0), near = hu < -34 ? 0 : hu < -18 ? (hu + 34) / 16 : hu < 16 ? 1 : hu < 34 ? (34 - hu) / 18 : 0, rd = near * (s < .38 ? 0 : s < .62 ? (s - .38) / .24 : 1) * (1 - sk);
    const y = .30 * r + .52 * a + .18 * b, G = y + (mx - y) * .35, k = 1 - sk - rd > 0 ? 1 - sk - rd : 0, lo = mn * .5; // grey, red
    d[i] = G * k + r * sk + Math.min(255, mx * 1.02) * rd + nz; d[i + 1] = G * k + a * sk + (lo + mx * .045) * rd + nz; d[i + 2] = G * k + b * sk + (lo + mx * .13) * rd + nz; } g.putImageData(im, 0, 0);
}
