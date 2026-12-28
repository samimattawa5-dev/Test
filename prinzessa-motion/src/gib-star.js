// The singer of "pink night" (?cut=gib) as a vinyl figure: long platinum hair with a middle parting and darker roots, slim oval glasses, white shirt, black tie, pinstripe vest and trousers, big hoops.
import { THREE, V, mesh, std, canvasTex, lerp, clamp, prog, taper } from './util.js';
import { makeFigure, headZ } from './rig.js';
import { cloth, satin, strand, tip, hairMat, skin } from './cloth.js';
import { grid, pipe, rng, step, noise, singing } from './profile.js';
import { collar } from './tox-hero.js';
const SKIN = '#e9b492', INK = '#15131c', TAU = Math.PI * 2;
// ---- clothes ----------------------------------------------------------------------------------------------------------------
const PROF = new THREE.SplineCurve([[0, .112], [.07, .112], [.15, .120], [.27, .150], [.345, .163], [.42, .150], [.475, .108], [.50, .052]].map(p => new THREE.Vector2(...p))).getPoints(200);
const RX = y => { let i = 1; while (i < PROF.length - 1 && PROF[i].x < y) i++; const a = PROF[i - 1], b = PROF[i]; return .86 * lerp(a.y, b.y, clamp((y - a.x) / (b.x - a.x || 1))); };
const on = (a, y, off = 0) => (off += y < 0 ? -y * .56 : 0, V(Math.sin(a) * (RX(y) + off), y, Math.cos(a) * (RX(y) * .74 + off * (y < 0 ? .8 : 1))));
export const pin = (rep = 1, base = INK, line = 'rgba(214,206,226,.50)', n = 26) => { const t = canvasTex(1024, 256, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); const R = rng(3); for (let i = 0; i < 5000; i++) { g.fillStyle = R() < .5 ? 'rgba(255,255,255,.022)' : 'rgba(0,0,0,.10)'; g.fillRect(R() * W, R() * H, 2, 5); } g.fillStyle = line; for (let i = 0; i < n; i++) g.fillRect((i + .5) * W / n, 0, 3, H); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, 1); return t; };
const shirtTex = (g, W, H) => { const R = rng(5); g.fillStyle = '#f6f2f4'; g.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(120,110,150,${.04 + .08 * R()})`; g.lineWidth = 6 + 12 * R(); const x = R() * W, y = H * (.3 + .7 * R()); for (const q of [-W, 0, W]) { g.beginPath(); g.moveTo(x + q, y); g.quadraticCurveTo(x + q + 60, y + 40 * (R() - .5), x + q + 130, y + 70 * (R() - .5)); g.stroke(); } } };
function vest() {
  const J = new THREE.Group(), L = cloth('#ffffff', { map: pin(1), rough: .85 }), edge = std('#08070c', .6), st = std('#d8c8a0', .25, 1, { envMapIntensity: 1.6 }), op = y => y < .205 ? .012 : Math.asin(clamp(lerp(.0, .098, Math.pow(prog(y, .205, .455), .85)) / RX(y), 0, .9)), hem = a => .004 - .012 * Math.exp(-Math.pow(a / .5, 2)), up = a => lerp(.462, .405, step(.9, 1.35, Math.abs(a))) - .0 * a;
  const f = (u, v) => { const o0 = .012, a0 = lerp(o0, TAU - o0, u), s = a0 > Math.PI ? a0 - TAU : a0, y = lerp(hem(s), up(s), v), o = op(Math.max(0, y)), a = Math.sign(s) * lerp(o, Math.PI, (Math.abs(s) - o0) / (Math.PI - o0)); return on(a, y, .0125 + .006 * step(.03, -.06, y) + .0022 * noise(Math.sin(a) * 4, y * 16, Math.cos(a) * 4)); };
  J.add(grid(160, 90, f, L)); for (const u of [0, 1]) { const e = []; for (let i = 0; i <= 40; i++) e.push(f(u, i / 40).add(V(0, 0, .0015))); J.add(pipe(e, .0042, edge)); } for (const v of [0, 1]) { const e = []; for (let i = 0; i <= 90; i++) e.push(f(i / 90, v)); J.add(pipe(e, .0038, edge)); }
  for (const y of [.175, .115, .055]) { const p = on(.085, y, .0165); J.add(mesh(new THREE.SphereGeometry(.0078, 20, 14).scale(1, 1, .55), st, [p.x, p.y, p.z])); }
  for (const s of [-1, 1]) { const e = []; for (let i = 0; i <= 10; i++) e.push(on(s * lerp(.62, 1.08, i / 10), .125 + .010 * i / 10, .0165)); J.add(pipe(e, .0055, L), pipe(e.map(p => p.clone().add(V(0, .005, .002))), .0016, edge)); } return J;
}
function tie() { const g = new THREE.Group(), m = satin('#17131d', { rough: .30, side: THREE.DoubleSide }), w = v => v < .06 ? .020 : lerp(.017, .036, Math.pow(v, 1.1)), f = (u, v) => { const y = lerp(.452, .165, v), x = (u * 2 - 1) * w(v), z = on(Math.asin(clamp(x / RX(y), -.9, .9)), y, .0110).z; return V(x, y, z + .006 * Math.cos((u * 2 - 1) * 1.5)); }; g.add(grid(14, 50, f, m)); const k = mesh(new THREE.CylinderGeometry(.031, .019, .046, 24).scale(1, 1, .66), m, [0, .462, .104], [-.30, 0, 0]); g.add(k); return g; }
// ---- hair ---------------------------------------------------------------------------------------------------------------------
/** a lock whose colour runs from the darker root to the light tip */
function lock(pts, r, flat, a, c, n = 46, m = 12) { const g = strand(pts, tip(r), flat, n, m), k = g.attributes.position.count, C = new Float32Array(k * 3), A = new THREE.Color(a), B = new THREE.Color(c), q = new THREE.Color(); for (let i = 0; i <= n; i++) { q.copy(A).lerp(B, Math.pow(clamp(i / n * 2.6), .8)); for (let j = 0; j <= m; j++) q.toArray(C, (i * (m + 1) + j) * 3); } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g; }
const matHair = () => { const m = hairMat('#ffffff', true, 2); m.vertexColors = true; m.color.setScalar(1.32); m.roughness = .36; return m; };
const ROOT = '#a8834f', LIGHT = ['#f9ebcb', '#f1dcae', '#fff5e0', '#ead09c'];
export function platinum(f, { len = 1, wind = 0 } = {}) {
  const h = f.head, G = new THREE.Group(), back = new THREE.Group(), M = matHair(), R = rng(11); h.add(G); G.add(back); back.position.set(0, .06, -.03); f.root.userData.hairBack = back;
  const cap = mesh(new THREE.SphereGeometry(.2205, 60, 34, 0, TAU, 0, Math.PI * .47), hairMat('#d9b679', false, 3), [0, .028, -.020], [-.44, 0, 0]); G.add(cap);
  const sp = (pts, n = 50) => new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(n), hp = sp([[.02, -.62 * len], [.12, -.61 * len], [.178, -.55 * len], [.200, -.42], [.208, -.25], [.214, -.08], [.212, .04], [.16, .14], [.02, .165]], 60), hg = new THREE.LatheGeometry([new THREE.Vector2(0, -.62 * len), ...hp.map(p => new THREE.Vector2(Math.max(0, p.x), p.y))], 80).scale(1, 1, .84), P = hg.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), e = Math.pow(clamp(Math.abs(x) / .2), 3), fr = lerp(-.075, y > -.2 ? .075 : .040, e); let z = P.getZ(i); if (z > fr) z = fr; P.setZ(i, z - .055 * clamp((-.14 - y) / .3)); } hg.computeVertexNormals(); back.add(mesh(hg, hairMat('#dcbd86', false, 3)));
  const add = (g, pts, r, fl, i, n) => g.add(mesh(lock(pts, r, fl, ROOT, LIGHT[i % 4], n), M));
  for (const s of [-1, 1]) {
    // over the skull: from the parting to the side
    for (let i = 0; i < 9; i++) { const u = i / 8, z = lerp(.112, -.175, u), y0 = .252 - .9 * Math.pow(z + .02, 2) * (z > 0 ? 1.9 : 2.2), sx = lerp(.196, .214, Math.sin(u * 3)), zz = lerp(.108, -.150, u); add(G, [[s * .003, y0, z], [s * .070, y0 - .012, z + .022], [s * .150, lerp(.160, .165, u), zz + .012], [s * sx, .050, zz], [s * (sx + .010), -.080, zz - .010]], .034 + .006 * R(), .72, i + (s > 0 ? 1 : 0)); }
    // beside the face, in long soft waves
    const wave = (x0, z0, y1, amp, ph, r, k, i) => { const zs = z0 + .03, p = [[s * .006, .184 - 1.7 * Math.pow(zs + .02, 2), zs * .9 + .03], [s * .085, .172, zs * .95 + .03], [s * (x0 - .035), .125, z0 + .012]]; for (let j = 1; j <= 9; j++) { const v = j / 9, y = lerp(.105, y1, v); p.push([s * (x0 + .018 * Math.sin(v * 3.1) + 1.35 * amp * v * Math.sin(ph + v * 8.5) - .030 * v * v), y, z0 + k * v + .5 * amp * v * Math.cos(ph + v * 8.5)]); } add(back, p, r, .74, i, 64); };
    wave(.202, .098, -.50 * len, .026, 0, .036, .050, 0); wave(.180, .110, -.40 * len, .022, 1.2, .022, .055, 2); wave(.222, .060, -.60 * len, .030, .6, .042, .040, 1); wave(.196, .085, -.58 * len, .030, 2.4, .030, .070, 3); wave(.234, .010, -.62 * len, .030, 1.8, .044, .015, 0); wave(.214, .040, -.66 * len, .034, 3.0, .034, .050, 2); wave(.232, -.050, -.64 * len, .028, 2.6, .046, 0, 3); wave(.216, -.100, -.66 * len, .030, .4, .046, -.02, 1);
    for (let i = 0; i < 4; i++) wave(.170 - .046 * i, -.150 - .012 * i, (-.66 - .02 * (i % 2)) * len, .022, i * 1.3, .046, -.015, i);
    // two loose strands in front of the ear
    add(G, [[s * .010, .236, .105], [s * .085, .200, .158], [s * .150, .115, .160], [s * .186, .020, .130], [s * .180, -.090, .140], [s * .196, -.200, .150]], .012, .9, 2); add(G, [[s * .012, .240, .080], [s * .100, .214, .128], [s * .178, .110, .128], [s * .212, .000, .098], [s * .204, -.130, .110]], .017, .85, 0);
  }
  // darker line of the parting
  G.add(mesh(strand([[0, .226, .128], [0, .254, .06], [0, .254, -.05], [0, .215, -.14]], () => .0048, .5, 30, 8), std('#8d6838', .8)));
  return G;
}
/** slim oval glasses; o.lift(u) pushes them up */
function specs(f) { const g = new THREE.Group(), fr = new THREE.MeshPhysicalMaterial({ color: '#120d10', roughness: .08, clearcoat: 1, envMapIntensity: 2.2 }), ln = new THREE.MeshPhysicalMaterial({ color: '#f4eaff', transparent: true, opacity: .045, roughness: .02, clearcoat: 1, envMapIntensity: 2.2, depthWrite: false }), z = headZ(.026) + .034;
  for (const s of [-1, 1]) { const q = new THREE.Group(); q.position.set(s * .083, 0, 0); q.rotation.y = s * .22; const o = new THREE.TorusGeometry(.052, .0052, 14, 60).scale(1.38, .84, 1.1); q.add(mesh(o, fr), mesh(new THREE.CircleGeometry(.052, 48).scale(1.38, .84, 1), ln, undefined, undefined, false)); g.add(q, mesh(strand([[s * .150, .006, -.012], [s * .172, .010, -.050], [s * .200, .008, -.120], [s * .206, -.006, -.170]], () => .0046, 1, 24, 10), fr)); }
  g.add(mesh(new THREE.CapsuleGeometry(.0045, .018, 6, 12), fr, [0, .008, .008], [0, 0, Math.PI / 2])); g.position.set(0, .024, z); f.head.add(g); f.glasses = g; return g; }
function hoops(f) { const m = std('#f4f0ff', .08, 1, { envMapIntensity: 2.6 }), b = std('#ffffff', .04, .2, { envMapIntensity: 3 }); return [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .200, -.062, .122); g.add(mesh(new THREE.TorusGeometry(.044, .0062, 12, 50), m, [0, -.044, 0], [0, .9 * s, 0])); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; g.add(mesh(new THREE.SphereGeometry(.0062, 10, 8), b, [Math.sin(a) * .048 * Math.cos(.9), -.044 + Math.cos(a) * .048, -s * Math.sin(a) * .048 * Math.sin(.9)], undefined, false)); } f.head.add(g); return g; }); }
/** smooth hips that run into the trouser legs */
export const yoke = f => { f.hips.children[0].geometry = new THREE.LatheGeometry(new THREE.SplineCurve([[.0, -.170], [.100, -.168], [.170, -.150], [.196, -.105], [.186, -.045], [.150, .015], [.114, .060], [.098, .100], [0, .112]].map(p => new THREE.Vector2(...p))).getPoints(50).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)), 60).scale(1, 1, .66); };
/** the star. o.glasses = false: without; o.len: length of the hair */
export function star(o = {}) {
  const f = makeFigure({ female: true, lash: true, bodice: false, skin: SKIN, hair: '#8a6540', top: '#f6f2f4', trim: '#e9e3ea', pants: INK, shoe: '#0d0b12', shoeStripe: '#0d0b12', sole: '#1c1a22', iris: '#5a3820', lips: '#c4766a', shade: '#a2546c', blush: 'rgba(232,96,96,.26)', paint: shirtTex, ...o });
  // pearls, sash and bow of the ready-made bodice go away; the shirt gets a collar, a tie and the vest
  f.torso.children.filter(c => (c.isMesh && (c.geometry.parameters?.radius === .0088 || c.geometry.parameters?.radius === .1085)) || c.isGroup && !f.arms.some(a => a.up === c || a.lo === c || a.hand === c) && !c.children.includes(f.head)).forEach(c => f.torso.remove(c));
  f.torso.add(vest(), tie(), collar(cloth('#fbf8fb', { rough: .8, side: THREE.DoubleSide }), { a0: .40, r: .066, out: .030, y0: .470, top: .536, drop: .052, tip: .046, w: .09, th: .0024 }));
  const pm = cloth('#ffffff', { map: pin(1, INK, 'rgba(214,206,226,.42)', 18), rough: .88 }), hp = cloth('#ffffff', { map: pin(1), rough: .88 }); f.hips.children[0].material = hp; yoke(f);
  f.legs.forEach(l => { l.up.children[0].geometry = taper(.090, .074, .42); l.up.children[0].material = pm; l.lo.children[0].geometry = taper(.074, .080, .325); l.lo.children[0].material = pm; });
  const gd = std('#ffc23a', .2, 1, { envMapIntensity: 1.7 }); f.hips.add(mesh(new THREE.TorusGeometry(.116, .010, 12, 60).scale(1, .80, 1.3), std('#0a080e', .35), [0, .036, 0], [Math.PI / 2, 0, 0]));
  f.arms.forEach(a => a.lo.add(mesh(new THREE.TorusGeometry(.047, .0052, 10, 40), gd, [0, -.236, 0], [Math.PI / 2, .1, 0])));
  const nails = std('#ff4f9a', .12, 0, { envMapIntensity: 1.8 }); f.arms.forEach(a => a.hand.children[0].children.slice(1, 6).forEach((q, i) => { const b = q.children[1], l = [.031, .034, .032, .026, .026][i]; b.add(mesh(new THREE.SphereGeometry(1, 16, 12).scale(.0050, .0195, .0082), nails, [a.s * .0030, -l - .0110, 0])); }));
  platinum(f, o); if (o.glasses !== false) specs(f); f.hoops = hoops(f);
  // fuller lips and a singing mouth
  const mo = singing(o.lips || '#c4766a'), p0 = f.pose; mo.position.set(0, -.116, headZ(-.116) + .004); mo.rotation.x = .20; f.head.add(mo); const mg = f.head.children.find(c => c.isGroup && Math.abs(c.position.y + .112) < 1e-6 && Math.abs(c.rotation.x - .22) < 1e-6); if (mg) mg.scale.set(1.14, 1.34, 1.1);
  f.pose = (P = {}) => { const op = P.mouth === 'open', v = P.mo ?? 1; p0(op ? { ...P, mouth: 'none' } : P); mo.visible = op; if (op) mo.scale.set(.82 + .18 * v, .22 + .72 * v, 1); f.hoops.forEach((q, i) => { q.rotation.z = -(P.head?.[2] || 0) - 1.6 * (P.hairLag?.[1] || 0) + (i ? .02 : -.02); }); }; f.pose({}); f.mood = { mouth: 'smirk', brow: .42, browA: .18, lid: .30 }; return f;
}
