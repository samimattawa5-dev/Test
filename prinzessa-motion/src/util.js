import * as THREE from 'three';
export { THREE };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerpA = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = t => t * t * (3 - 2 * t);
export const outExpo = t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
export const outCubic = t => 1 - Math.pow(1 - t, 3);
export const inCubic = t => t * t * t;
export const inOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const outBack = (t, s = 1.7) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
/** keyed value: [[t, v], ...] with smooth easing; v is a number or an array */
export function keys(t, ks, ease = smooth) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) {
    const [a, va] = ks[i - 1], [b, vb] = ks[i], k = (ks[i][2] ?? ease)((t - a) / (b - a));
    return Array.isArray(va) ? lerpA(va, vb, k) : lerp(va, vb, k);
  }
  return ks[ks.length - 1][1];
}
export function mesh(geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot);
  m.castShadow = shadow; m.receiveShadow = shadow; return m;
}
export const std = (color, roughness = .4, metalness = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
export const glow = (color, k = 2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });
export function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, g }; return t;
}
/** capsule from the origin down -Y, radius r1 at the top and r2 at the bottom */
export function taper(r1, r2, len, seg = 28) {
  const p = [];
  for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI / 2; p.push(new THREE.Vector2(Math.max(0, Math.cos(a) * r2), -len + Math.sin(a) * r2)); }
  for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; p.push(new THREE.Vector2(Math.max(0, Math.cos(a) * r1), Math.sin(a) * r1)); }
  return new THREE.LatheGeometry(p, seg);
}
export const lathe = (pts, seg = 48, a = 0, l = Math.PI * 2) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg, a, l);
export function blob(r = .5, op = .55) {
  const t = blob.t ??= canvasTex(128, 128, (g, w) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(.45, 'rgba(0,0,0,.55)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * r, 2 * r), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: op }));
  m.rotation.x = -Math.PI / 2; m.position.y = .006; return m;
}
