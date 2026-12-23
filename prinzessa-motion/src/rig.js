// Original vinyl-toy figures. Gait maths (footCycle) comes from the 3dviz-pro-max kit library;
// limbs are solved every frame from hand/foot targets, so any frame can be rendered on its own.
import { THREE, V, mesh, std, taper, lathe, canvasTex, blob, lerp, clamp } from './util.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { footCycle } from '../lib/kits/kit-walk.js';
import { seeded } from '../lib/kits/kit-core.js';
import { cloth, satin, skin, hairMat, sleeve, setV, rib, pleats, strand, tip, spindle, irisTex, makeHand } from './cloth.js';

const box3 = (w, h, d) => new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * .42);
const spl = (pts, n = 40) => new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(n).map(p => [Math.max(0, p.x), p.y]);
const TORSO = { // radius over height
  her: [[.12, 0], [.112, .07], [.120, .15], [.150, .27], [.163, .345], [.150, .42], [.108, .475], [.052, .50]],
  jacket: [[.150, -.035], [.166, .01], [.170, .07], [.164, .16], [.168, .28], [.176, .36], [.164, .43], [.118, .482], [.064, .505]],
  belly: [[.168, -.03], [.200, .02], [.222, .10], [.216, .19], [.192, .29], [.180, .37], [.162, .435], [.114, .482], [.06, .50]] };
/** painted jacket, shirt, suit or bodice; u = 0 is the front seam, the wearer's left side is u > 0 */
function topTex(o) { return canvasTex(2048, 1024, (g, W, H) => { const X = u => ((u % 1) + 1) % 1 * W, Y = v => H * (1 - v), c0 = new THREE.Color(o.top), hx = k => '#' + c0.clone().multiplyScalar(k).getHexString(); g.fillStyle = o.top; g.fillRect(0, 0, W, H);
  const both = f => { for (const q of [0, W]) { g.save(); g.translate(q, 0); f(); g.restore(); } };
  if (o.jacket) { for (const u of [.25, .75]) { g.fillStyle = o.panel || o.trim; g.beginPath(); g.moveTo(X(u) - 50, H); g.quadraticCurveTo(X(u) - 40, H * .5, X(u) - 74, H * .30); g.lineTo(X(u) + 74, H * .30); g.quadraticCurveTo(X(u) + 40, H * .5, X(u) + 50, H); g.fill(); g.strokeStyle = hx(.6); g.lineWidth = 5; g.stroke(); }
    const band = (y, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(-10, Y(y - .10)); g.lineTo(W * .25, Y(y)); g.lineTo(W * .75, Y(y)); g.lineTo(W + 10, Y(y - .10)); g.stroke(); }; band(.70, 74, o.trim); band(.70, 30, o.band || '#1d2a4d');
    both(() => { for (const q of [-1, 1]) { g.strokeStyle = hx(.55); g.lineWidth = 9; g.beginPath(); g.moveTo(q * 118, Y(.36)); g.lineTo(q * 190, Y(.13)); g.stroke(); g.strokeStyle = o.trim; g.lineWidth = 4; g.beginPath(); g.moveTo(q * 126, Y(.36)); g.lineTo(q * 198, Y(.13)); g.stroke(); }
      g.save(); g.translate(150, Y(.80)); g.fillStyle = '#ffc83d'; g.beginPath(); g.moveTo(-34, 20); g.lineTo(-42, -20); g.lineTo(-18, 0); g.lineTo(0, -32); g.lineTo(18, 0); g.lineTo(42, -20); g.lineTo(34, 20); g.closePath(); g.fill(); g.restore(); }); }
  if (o.suit) both(() => { g.fillStyle = '#fbf7ee'; g.beginPath(); g.moveTo(-150, 0); g.lineTo(0, Y(.30)); g.lineTo(150, 0); g.fill(); g.fillStyle = '#0c0f1c'; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * 150, -4); g.lineTo(q * 235, Y(.86)); g.lineTo(q * 190, Y(.74)); g.lineTo(q * 222, Y(.70)); g.lineTo(q * 4, Y(.26)); g.closePath(); g.fill(); } g.strokeStyle = '#0a0c16'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, Y(.28)); g.lineTo(0, H); g.stroke(); g.fillStyle = '#0a0c16'; for (const v of [.20, .09]) { g.beginPath(); g.arc(16, Y(v), 11, 0, 7); g.fill(); } g.fillStyle = '#e2262e'; g.beginPath(); g.arc(250, Y(.72), 26, 0, 7); g.fill(); g.fillStyle = '#a8141c'; g.beginPath(); g.arc(250, Y(.72), 12, 0, 7); g.fill(); });
  if (o.shirt) { for (let i = 0; i < 44; i++) { g.fillStyle = i % 2 ? hx(.72) : hx(1.25); g.fillRect(i * W / 44, 0, W / 88, H); } both(() => { g.fillStyle = o.top; g.fillRect(-30, 0, 60, H); g.strokeStyle = hx(.5); g.lineWidth = 4; g.strokeRect(-30, -10, 60, H + 20); g.fillStyle = '#fff6e0'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(0, Y(.10 + i * .165), 11, 0, 7); g.fill(); } }); }
  if (o.bodice) { g.strokeStyle = hx(.70); g.lineWidth = 6; for (let i = 0; i < 10; i++) { const u = (i + .5) / 10; g.beginPath(); g.moveTo(X(u) + (u < .5 ? -14 : 14), H); g.quadraticCurveTo(X(u), H * .6, X(u) + (u < .5 ? 24 : -24), H * .2); g.stroke(); }
    g.fillStyle = o.skin; both(() => { g.beginPath(); g.moveTo(-W * .30, -10); g.lineTo(-W * .235, Y(.80)); g.bezierCurveTo(-W * .16, Y(.86), -W * .04, Y(.88), 0, Y(.71)); g.bezierCurveTo(W * .04, Y(.88), W * .16, Y(.86), W * .235, Y(.80)); g.lineTo(W * .30, -10); g.fill(); g.strokeStyle = o.trim; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(-W * .235, Y(.80)); g.bezierCurveTo(-W * .16, Y(.86), -W * .04, Y(.88), 0, Y(.71)); g.bezierCurveTo(W * .04, Y(.88), W * .16, Y(.86), W * .235, Y(.80)); g.stroke(); }); g.fillStyle = o.skin; g.fillRect(W * .28, 0, W * .44, Y(.86)); }
}); }
/** sleeve or trouser leg with a stripe down the outside */
const stripeTex = (base, col, s) => canvasTex(512, 64, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); const x = W * (s > 0 ? .25 : .75); g.fillStyle = col; g.fillRect(x - 27, 0, 34, H); g.fillRect(x + 15, 0, 11, H); });

const HR = .205, HH = .245;                        // head radius / half height
const headR = th => HR * Math.sin(th) * (1 + .13 * Math.cos(th));
export const headZ = y => { const th = Math.acos(clamp(y / HH, -1, 1)); return headR(th) * .97; };
function headGeo() {
  const p = []; for (let i = 0; i <= 60; i++) { const th = Math.PI * (1 - i / 60); p.push([Math.max(1e-4, headR(th)), HH * Math.cos(th)]); }
  const g = lathe(p, 72, Math.PI); g.scale(1, 1, .97); return g;
}
function faceTex(o) {
  return canvasTex(1024, 1024, (g, W, H) => {
    g.fillStyle = o.skin; g.fillRect(0, 0, W, H);
    for (const s of [-1, 1]) { const x = W * (.5 + s * .135), y = H * .588, q = g.createRadialGradient(x, y, 0, x, y, 85); q.addColorStop(0, o.blush || 'rgba(230,90,80,.28)'); q.addColorStop(1, 'rgba(230,90,80,0)'); g.fillStyle = q; g.fillRect(x - 90, y - 90, 180, 180); }
    { const q = g.createRadialGradient(W * .5, H * .555, 0, W * .5, H * .555, 60); q.addColorStop(0, 'rgba(225,95,80,.22)'); q.addColorStop(1, 'rgba(225,95,80,0)'); g.fillStyle = q; g.fillRect(W * .5 - 60, H * .555 - 60, 120, 120); }
    if (o.beard) {
      const X = u => W * u, Y = v => H * v;
      g.save(); g.filter = 'blur(10px)'; g.fillStyle = o.hair; if (o.dense) { const q = g.createLinearGradient(0, Y(.40), 0, Y(.66)); q.addColorStop(0, o.hair); q.addColorStop(.45, o.hair + 'b0'); q.addColorStop(1, o.hair + '00'); g.fillStyle = q; } g.globalAlpha = .95;      // short fade: everything around the face window
      if (o.dense) { g.save(); g.filter = 'blur(15px)'; g.globalAlpha = .80; g.beginPath(); for (const q of [-1, 1]) { const u = d => X(.5 + q * d); g.moveTo(u(.30), Y(.20)); g.lineTo(u(.182), Y(.20)); g.lineTo(u(.186), Y(.36)); g.lineTo(u(.206), Y(.43)); g.lineTo(u(.202), Y(.56)); g.lineTo(u(.30), Y(.56)); g.closePath(); } g.fill(); g.restore(); }
      g.beginPath(); g.rect(-60, -60, W + 120, Y(o.dense ? .68 : .60) + 60);
      g.moveTo(X(.30), Y(.27)); g.lineTo(X(.70), Y(.27)); g.lineTo(X(.715), Y(.42)); g.lineTo(X(.725), Y(.60)); g.lineTo(X(.275), Y(.60)); g.lineTo(X(.285), Y(.42)); g.closePath(); g.fill('evenodd');
      const q = g.createLinearGradient(0, Y(.52), 0, Y(.66)); g.filter = 'none'; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      q.addColorStop(0, 'rgba(0,0,0,0)'); g.filter = 'blur(12px)'; g.globalAlpha = .82; g.fillStyle = o.hair;   // beard along the jaw
      g.beginPath(); g.moveTo(X(.285), Y(.50)); g.bezierCurveTo(X(.305), Y(.66), X(.36), Y(.715), X(.425), Y(.705)); g.quadraticCurveTo(X(.5), Y(.735), X(.575), Y(.705));
      g.bezierCurveTo(X(.64), Y(.715), X(.695), Y(.66), X(.715), Y(.50)); g.lineTo(X(.74), Y(.50)); g.lineTo(X(.735), Y(.90)); g.lineTo(X(.265), Y(.90)); g.lineTo(X(.26), Y(.50)); g.closePath(); g.fill();
      if (o.dense) { g.globalAlpha = .9; g.fill(); } g.filter = 'blur(6px)'; g.globalAlpha = o.dense ? .95 : .6; g.lineWidth = o.dense ? 25 : 15; g.lineCap = 'round'; g.strokeStyle = o.hair;   // moustache
      g.beginPath(); g.moveTo(X(.428), Y(.70)); g.quadraticCurveTo(X(.445), Y(.625), X(.5), Y(.618)); g.quadraticCurveTo(X(.555), Y(.625), X(.572), Y(.70)); g.stroke(); g.filter = 'none';
      const r = seeded(21); g.lineCap = 'butt'; for (let i = 0; i < 5200; i++) { const u = .262 + r() * .476, v = .47 + r() * .38, side = Math.abs(u - .5), edge = side > .20 ? .50 : side > .135 ? .50 + (.20 - side) * 2.6 : .685 - .02 * Math.cos((u - .5) * 24); if (v < edge - .012 + r() * .03) continue; const k = 18 + r() * 34 | 0; g.globalAlpha = .28 + r() * .4; g.strokeStyle = r() < .82 ? o.hair : `rgb(${k + 44},${k + 24},${k + 12})`; g.lineWidth = 1.4 + r() * 1.4; const x = X(u), y = Y(v), l = 7 + r() * 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (u - .5) * -14 + (r() - .5) * 4, y + l); g.stroke(); } g.restore();
    }
  });
}
export function crown(gold = '#ffc23a') {
  const g = new THREE.Group(), m = std(gold, .22, 1, { envMapIntensity: 1.6 }), r = .125;
  g.add(mesh(new THREE.CylinderGeometry(r * 1.04, r, .05, 40, 1, true), Object.assign(m.clone(), { side: THREE.DoubleSide }), [0, .025, 0]));
  g.add(mesh(new THREE.TorusGeometry(r, .012, 10, 40), m, [0, .004, 0], [Math.PI / 2, 0, 0]));
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, x = Math.sin(a) * r * 1.04, z = Math.cos(a) * r * 1.04;
    const c = mesh(new THREE.ConeGeometry(.05, .10, 14), m, [x, .085, z]); c.scale.z = .35; c.rotation.y = a; g.add(c);
    g.add(mesh(new THREE.SphereGeometry(.017, 14, 10), i % 2 ? std('#e8262f', .15, .1) : m, [x * 1.02, .145, z * 1.02])); }
  return g;
}
export function makeFigure(o) {
  const fem = !!o.female, skinM = skin(o.skin), topM = fem ? satin(o.top) : cloth(o.top), pantM = cloth(o.pants, { rough: .88 }), hairM = hairMat(o.hair, false, 3), lockM = hairMat(o.hair, true, 2), trimM = cloth(o.trim, { rough: .8 }), gold = std('#ffc23a', .22, 1, { envMapIntensity: 1.6 }), dark = std('#17110f', .35);
  const root = new THREE.Group(), body = new THREE.Group(), hips = new THREE.Group(), torso = new THREE.Group(), neck = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(hips); hips.add(torso); torso.add(neck); neck.add(head);
  const HIP = .86, L1 = .42, L2 = .36, ANK = .085, A1 = .26, A2 = .25;
  o = { jacket: !fem && !o.bow && !o.belly, suit: !!o.bow, shirt: !!o.belly, bodice: fem, ...o };
  // pelvis + torso
  const w = fem ? .86 : 1, torR = TORSO[o.belly ? 'belly' : fem ? 'her' : 'jacket'], dz = o.belly ? .88 : fem ? .74 : .80;
  hips.add(mesh(lathe([[0, -.115], [.09, -.110], [.150, -.06], [.166, .01], [.150, .08], [0, .11]], 40).scale(fem ? .66 : 1, 1, fem ? .56 : .80), pantM));
  torso.add(mesh(setV(lathe([[0, torR[0][1]], ...spl(torR, 60).map(([x, y]) => [x * w, y]), [0, .502]], 72).scale(1, 1, dz)), (fem ? satin : cloth)(o.top, { map: o.paint ? canvasTex(2048, 1024, o.paint) : topTex(o) })));
  torso.add(mesh(taper(.050, .058, .10), skinM, [0, .57, 0]));
  const chest = (x, y) => { let R = .12; for (let i = 1; i < torR.length; i++) if (y <= torR[i][1]) { const [r0, y0] = torR[i - 1], [r1, y1] = torR[i]; R = lerp(r0, r1, clamp((y - y0) / (y1 - y0))); break; } return dz * Math.sqrt(Math.max(0, R * R * w * w - x * x)); };
  if (o.jacket) { torso.add(mesh(rib(.166, .070, 40, .012, .05).scale(1, 1, .82), trimM, [0, -.085, 0])); torso.add(mesh(rib(.082, .060, 30, .02, .05).scale(1, 1, .96), topM, [0, .478, .002], [-.10, 0, 0])); torso.add(mesh(new THREE.TorusGeometry(.079, .007, 8, 40).scale(1, .96, 1), trimM, [0, .536, -.004], [Math.PI / 2 - .10, 0, 0]));
    const zp = []; for (let i = 0; i <= 16; i++) { const y = -.03 + i / 16 * .485; zp.push(V(0, y, chest(0, y) + .002)); } const zc = new THREE.CatmullRomCurve3(zp); torso.add(mesh(new THREE.TubeGeometry(zc, 40, .0085, 8).scale(1, 1, 1), trimM)); for (let i = 0; i < 40; i++) { const q = zc.getPointAt((i + .5) / 40); torso.add(mesh(new THREE.SphereGeometry(.0042, 6, 5).scale(1.6, .55, 1), gold, [q.x, q.y, q.z + .0075], undefined, false)); } torso.add(mesh(box3(.014, .032, .008), gold, [0, .425, chest(0, .425) + .017], [-.25, 0, 0])); }
  if (o.suit) { torso.add(mesh(rib(.070, .040, 4, 0, .02), std('#fbf7ee', .55), [0, .478, .004], [-.10, 0, 0])); const rm = satin(o.bow); for (const q of [-1, 1]) { torso.add(mesh(new THREE.ConeGeometry(.034, .066, 20).scale(1, 1, .5), rm, [q * .034, .488, .098], [0, 0, q * Math.PI / 2])); } torso.add(mesh(new THREE.SphereGeometry(.016, 14, 12), rm, [0, .488, .104])); }
  if (o.shirt) for (const q of [-1, 1]) torso.add(mesh(box3(.070, .046, .010), topM, [q * .040, .490, .068], [-.65, q * .35, q * -.55]));
  if (o.chain) { const lk = new THREE.TorusGeometry(.0105, .0040, 7, 14); const cp = new THREE.CatmullRomCurve3([[-.088, .478], [-.082, .440], [-.066, .385], [-.040, .335], [0, .318], [.040, .335], [.066, .385], [.082, .440], [.088, .478]].map(([x, y]) => V(x, y, chest(x, y) + .013))); for (let i = 0; i <= 36; i++) { const q = cp.getPointAt(i / 36), u = i / 18 - 1; torso.add(mesh(lk, gold, [q.x, q.y, q.z], [i % 2 ? 1.1 : .1, i % 2 ? .5 : 0, u * 1.2])); }
    const pc = new THREE.Group(); pc.position.set(0, .290, chest(0, .290) + .013); pc.rotation.x = -.05; pc.add(mesh(new THREE.CylinderGeometry(.031, .031, .010, 32), gold, undefined, [Math.PI / 2, 0, 0]), mesh(new THREE.TorusGeometry(.031, .004, 8, 34), gold, [0, 0, .004])); const cw = new THREE.Shape(); [[-.016, -.012], [-.020, .010], [-.008, .001], [0, .016], [.008, .001], [.020, .010], [.016, -.012]].forEach(([x, y], i) => cw[i ? 'lineTo' : 'moveTo'](x, y)); pc.add(mesh(new THREE.ExtrudeGeometry(cw, { depth: .003, bevelEnabled: false }), std('#c4161f', .3), [0, 0, .005])); torso.add(pc); }
  if (fem) { const pm = std('#fffaf2', .16, 0, { envMapIntensity: 1.6 }); for (let i = 0; i < 19; i++) { const u = i / 18 * 2 - 1, x = u * .066, y = .482 - .036 * Math.pow(1 - u * u, .6); torso.add(mesh(new THREE.SphereGeometry(.0088, 14, 12), pm, [x, y, chest(x, y) + .006])); }
    torso.add(mesh(new THREE.TorusGeometry(.1085, .013, 10, 48).scale(1, dz + .03, 1), satin(o.sash || o.trim), [0, .030, 0], [Math.PI / 2, 0, 0])); const bm = satin(o.sash || o.trim), bw = new THREE.Group(); bw.position.set(0, .032, chest(0, .03) + .018); for (const q of [-1, 1]) { bw.add(mesh(new THREE.SphereGeometry(.030, 18, 14).scale(1.15, .72, .45), bm, [q * .034, .006, 0], [0, 0, q * .25])); bw.add(mesh(box3(.018, .075, .006), bm, [q * .016, -.045, .004], [-.10, 0, q * .22])); } bw.add(mesh(new THREE.SphereGeometry(.013, 14, 12), bm, [0, .004, .008])); torso.add(bw); }
  if (o.gown) { hips.add(mesh(pleats([[.420, -.800], [.330, -.55], [.235, -.22], [.176, -.02], [.128, .09]], 22, .070, 220, .012), satin(o.gown, { side: THREE.DoubleSide }))); hips.add(mesh(pleats([[.452, -.812], [.405, -.66], [.310, -.48]], 34, .05, 240, .010), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .8, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false }), undefined, undefined, false)); const pm = std('#ffffff', .15, 0, { envMapIntensity: 1.6 }); for (let i = 0; i < 46; i++) { const a = i * 2.39996, y = -.10 - .62 * ((i * 17) % 46) / 46, R = lerp(.205, .392, clamp((-y - .10) / .62)); hips.add(mesh(new THREE.SphereGeometry(.0075, 10, 8), pm, [Math.sin(a) * R, y, Math.cos(a) * R], undefined, false)); } }
  if (o.skirt) { hips.add(mesh(pleats([[.300, -.330], [.268, -.20], [.208, -.05], [.150, .036], [.110, .082], [.094, .106]], 20, .060, 200, .012).scale(1, 1, .90), satin(o.skirt, { side: THREE.DoubleSide }))); hips.add(mesh(pleats([[.284, -.362], [.262, -.28], [.200, -.16]], 32, .035, 220, .008).scale(1, 1, .90), cloth(o.petti || o.trim, { rough: .75, side: THREE.DoubleSide }))); }
  // head
  neck.position.set(0, .53, 0); head.position.set(0, .235, .012);
  head.add(mesh(headGeo(), skin('#ffffff', faceTex(o))));
  const inner = skin(new THREE.Color(o.skin).multiplyScalar(.72)); for (const s of [-1, 1]) { head.add(mesh(new THREE.SphereGeometry(.043, 24, 18).scale(.50, 1.08, .8), skinM, [s * .197, .010, -.005], [0, 0, -s * .10])); head.add(mesh(new THREE.TorusGeometry(.028, .0075, 8, 24, 4.4).scale(.8, 1.05, 1), skinM, [s * .212, .012, 0], [0, s * 1.35, .6])); head.add(mesh(new THREE.SphereGeometry(.018, 14, 10).scale(.4, 1.1, .8), inner, [s * .211, .008, .002], undefined, false)); if (!fem) head.add(mesh(new THREE.SphereGeometry(.0075, 12, 10), gold, [s * .214, -.034, .010])); }
  { const nz = headZ(-.035); head.add(mesh(new THREE.SphereGeometry(fem ? .020 : .025, 22, 16).scale(1, .88, 1), skinM, [0, -.037, nz + .008])); head.add(mesh(new THREE.SphereGeometry(1, 20, 16).scale(fem ? .010 : .014, .042, .014), skinM, [0, -.010, nz + .001], [-.20, 0, 0])); for (const s of [-1, 1]) { head.add(mesh(new THREE.SphereGeometry(fem ? .0095 : .0135, 16, 12).scale(1, .85, 1), skinM, [s * (fem ? .015 : .020), -.042, nz - .001])); } }
  const eyes = [], lids = [], brows = [];
  const white = std('#fbf8f2', .10, 0, { envMapIntensity: 1.3 }), iris = std('#ffffff', .08, 0, { map: irisTex(o.iris || '#5b3417'), envMapIntensity: 1.6 }), pup = std('#0a0708', .25), hl = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const lidM = skin(fem ? new THREE.Color(o.skin).lerp(new THREE.Color(o.shade || '#d0568a'), .38) : new THREE.Color(o.skin).multiplyScalar(.88)), rimM = skin(new THREE.Color(o.skin).multiplyScalar(.80)); const lowM = skin(o.skin); lowM.emissive = new THREE.Color(o.skin); lowM.emissiveIntensity = .34;
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * .079, .024, headZ(.024) * .935 - .036); e.rotation.y = s * .2; head.add(e);
    e.add(mesh(new THREE.SphereGeometry(.063, 36, 28), white));
    const ball = new THREE.Group(); e.add(ball);
    ball.add(mesh(new THREE.SphereGeometry(.0640, 48, 18, 0, Math.PI * 2, 0, .60).rotateX(Math.PI / 2), iris, undefined, undefined, false));
    e.add(mesh(new THREE.SphereGeometry(.0092, 12, 10).scale(1, 1.15, .4), hl, [.018, .022, .0585], undefined, false)); e.add(mesh(new THREE.SphereGeometry(.0042, 10, 8).scale(1, 1, .5), hl, [-.016, -.014, .0610], undefined, false));
    { const lo = mesh(new THREE.SphereGeometry(.0652, 36, 12, 0, 7, Math.PI * .5, Math.PI / 2), lowM, undefined, [.72, 0, 0], false); e.add(lo); e.userData.lo = lo; e.userData.hl = e.children.filter(q => q.material === hl); }
    const lid = new THREE.Group(); e.add(lid); lids.push(lid);
    lid.add(mesh(new THREE.SphereGeometry(.0675, 36, 18, 0, 7, 0, Math.PI / 2), lidM, undefined, undefined, false));
    lid.add(mesh(new THREE.TorusGeometry(.0674, fem ? .0052 : o.lash ? .0046 : .0036, 8, 36, Math.PI), fem ? pup : o.lash ? std('#2a1712', .6) : rimM, [0, 0, 0], [Math.PI / 2, 0, 0], false));
    if (o.female) { lid.add(mesh(new THREE.TorusGeometry(.0672, .0042, 8, 30, Math.PI), pup, [0, 0, 0], [Math.PI / 2, 0, 0], false));
      for (let k = 0; k < 6; k++) { const a = Math.PI / 2 - s * (.25 + k * .21); const l = mesh(new THREE.ConeGeometry(.0042, .024 + .004 * k, 6), pup, [Math.cos(a) * .078, .008, Math.sin(a) * .078], undefined, false); l.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.cos(a), .45, Math.sin(a)).normalize()); lid.add(l); } }
    const bg = new THREE.Group(); bg.position.set(s * .080, .108, headZ(.108) + .002); bg.rotation.y = s * .38; head.add(bg); brows.push(bg);
    { const wB = fem ? .046 : .050, h0 = fem ? .016 : .011; bg.add(mesh(strand([[-s * wB * .92, .001, -.002], [-s * wB * .2, h0 * .55, .006], [s * wB * .45, h0, .004], [s * wB * 1.1, -.004, -.010]], u => (fem ? .0078 : .0125) * (.35 + .9 * Math.sin(Math.PI * Math.min(1, .22 + u * .74))) , .55, 26, 10), hairMat(o.hair, true, 1), undefined, undefined, false)); }
    eyes.push(ball);
  }
  // mouth set
  const mY = -.112, mouth = new THREE.Group(); mouth.position.set(0, mY, headZ(mY) + .001); mouth.rotation.x = .22; head.add(mouth);
  const lipM = std(o.lips || '#7c2f2a', .4), mouths = {};
  const mk = (d, wd, ps = [0, 0, 0], rz = 0) => { const g = new THREE.Group(); g.position.set(...ps); g.rotation.z = rz; const z = x => -.0085 * (x / wd) * (x / wd) * (wd / .045);
    if (fem) { g.add(mesh(strand([[-wd, d, z(wd)], [-wd * .5, d * .25 + .0052, z(wd * .5) + .004], [-wd * .16, -d * .32 + .0078, .005], [0, -d * .36 + .0052, .005], [wd * .16, -d * .32 + .0078, .005], [wd * .5, d * .25 + .0052, z(wd * .5) + .004], [wd, d, z(wd)]], spindle(.0072), .8, 40, 10), lipM, undefined, undefined, false)); g.add(mesh(strand([[-wd * .92, d * .85 - .001, z(wd)], [-wd * .45, d * .1 - .0066, z(wd * .45) + .004], [0, -d * .45 - .0086, .006], [wd * .45, d * .1 - .0066, z(wd * .45) + .004], [wd * .92, d * .85 - .001, z(wd)]], spindle(.0095), .8, 36, 10), lipM, undefined, undefined, false)); }
    g.add(mesh(strand([[-wd * 1.02, d, z(wd) + .003], [-wd * .4, d * .15 - .0006, .008], [0, -d * .40 - .001, fem ? .0118 : .004], [wd * .4, d * .15 - .0006, .008], [wd * 1.02, d, z(wd) + .003]], spindle(fem ? .0022 : .0062), 1, 30, 8), fem ? std('#6d1024', .5) : lipM, undefined, undefined, false)); if (!fem) g.add(mesh(strand([[-wd * .55, d * .2 - .012, -.002], [0, -d * .4 - .015, .003], [wd * .55, d * .2 - .012, -.002]], spindle(.0068), .8, 24, 8), skin(new THREE.Color(o.skin).lerp(new THREE.Color('#a03c34'), .45)), undefined, undefined, false)); return g; };
  mouths.flat = mk(0, .038); mouths.smile = mk(.015, .048); mouths.sad = mk(-.011, .036); mouths.smirk = mk(.011, .042, [.010, 0, 0], .20);
  const op = mouths.open = new THREE.Group(); op.add(mesh(new THREE.SphereGeometry(.034, 26, 18).scale(1, 1, .28), std('#3d0a10', .5), undefined, undefined, false));
  op.add(mesh(new THREE.TorusGeometry(.034, fem ? .0088 : .0064, 10, 36), lipM, [0, 0, .003], undefined, false)); op.add(mesh(new RoundedBoxGeometry(.042, .013, .008, 3, .004), std('#ffffff', .2), [0, .023, .005], undefined, false)); op.add(mesh(new THREE.SphereGeometry(.02, 16, 10).scale(1, .55, .3), std('#c8444c', .4), [0, -.017, .006], undefined, false));
  const gr = mouths.grin = new THREE.Group(); const gs = new THREE.Shape(); gs.moveTo(-.056, .012); gs.quadraticCurveTo(0, .002, .056, .012); gs.quadraticCurveTo(.036, -.042, 0, -.042); gs.quadraticCurveTo(-.036, -.042, -.056, .012);
  gr.add(mesh(new THREE.ExtrudeGeometry(gs, { depth: .006, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 2 }), std('#3d0a10', .5), [0, 0, -.006], undefined, false));
  gr.add(mesh(new RoundedBoxGeometry(.084, .013, .008, 2, .004), std('#ffffff', .2), [0, .0, .005], undefined, false));
  Object.values(mouths).forEach(m => mouth.add(m));
  // hair and headwear
  const hairG = new THREE.Group(); head.add(hairG);
  if (o.cap) {
    const cm = cloth(o.cap, { rough: .78 }), tm = cloth(o.capTrim || o.trim, { rough: .7 }), sm = cloth(new THREE.Color(o.cap).multiplyScalar(.45)), c = new THREE.Group(); c.position.set(0, .125, -.010); c.rotation.x = -.13; head.add(c);
    c.add(mesh(new THREE.SphereGeometry(.213, 48, 24, 0, 7, 0, Math.PI * .5).scale(1, .86, 1), cm)); c.add(mesh(new THREE.TorusGeometry(.212, .0095, 10, 60), tm, [0, .004, 0], [Math.PI / 2, 0, 0]));
    c.add(mesh(new THREE.SphereGeometry(.015, 14, 10).scale(1, .6, 1), tm, [0, .186, 0])); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6, ps = []; for (let k = 0; k <= 12; k++) { const q = k / 12 * Math.PI / 2; ps.push(V(Math.sin(a) * Math.sin(q) * .2140, Math.cos(q) * .2140 * .86, Math.cos(a) * Math.sin(q) * .2140)); } c.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps), 24, .0022, 6), sm, undefined, undefined, false)); const h = a + Math.PI / 6, qh = .72; const ey = mesh(new THREE.TorusGeometry(.0075, .0026, 6, 16), tm, [Math.sin(h) * Math.sin(qh) * .213, Math.cos(qh) * .183, Math.cos(h) * Math.sin(qh) * .213], undefined, false); ey.quaternion.setFromUnitVectors(V(0, 0, 1), V(Math.sin(h) * Math.sin(qh), Math.cos(qh), Math.cos(h) * Math.sin(qh)).normalize()); c.add(ey); }
    const bs = new THREE.Shape(); bs.absellipse(0, 0, .175, .19, 0, Math.PI); bs.closePath();
    const brim = mesh(new THREE.ExtrudeGeometry(bs, { depth: .008, bevelEnabled: true, bevelSize: .008, bevelThickness: .006, bevelSegments: 3, curveSegments: 30 }), cm, [0, .008, o.capBack ? -.165 : .165], [Math.PI / 2 + (o.capBack ? .18 : -.12), 0, 0]);
    if (o.capBack) brim.rotation.set(-Math.PI / 2 - .18, 0, 0); c.add(brim);
    if (o.capBack) { const ar = mesh(new THREE.TorusGeometry(.055, .008, 8, 24, Math.PI), tm, [0, .012, .211], [-.30, 0, 0]); c.add(ar); }
    root.userData.cap = c;
  }
  if (o.longHair) {
    hairG.add(mesh(new THREE.SphereGeometry(.221, 56, 30, 0, Math.PI * 2, 0, Math.PI * .47), hairM, [0, .030, -.020], [-.46, 0, 0]));
    const back = new THREE.Group(); hairG.add(back); root.userData.hairBack = back; back.position.set(0, .06, -.03);
    // one closed mass behind the face, hollowed at the front so it hangs like a curtain
    const hp = spl([[.02, -.60], [.105, -.595], [.165, -.55], [.196, -.42], [.206, -.25], [.214, -.08], [.212, .04], [.16, .14], [.02, .165]], 60), hg = lathe([[0, -.60], ...hp, [0, .165]], 80).scale(1, 1, .86), pa = hg.attributes.position;
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i); let z = pa.getZ(i); const e = Math.pow(clamp(Math.abs(x) / .2), 3), front = lerp(-.075, y > -.2 ? .085 : .045, e); if (z > front) z = front; pa.setZ(i, z - .055 * clamp((-.14 - y) / .3)); }
    for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); if (y < -.42) pa.setY(i, y + .045 * clamp((-.42 - y) / .14) * Math.cos(Math.atan2(pa.getX(i), -pa.getZ(i)) * 8)); } hg.computeVertexNormals(); back.add(mesh(hg, hairM));
    for (const s of [-1, 1]) { const L = (pts, r, f = .62) => mesh(strand(pts.map(([x, y, z]) => [s * x, y, z]), tip(r), f), lockM);
      back.add(L([[.175, .10, .085], [.214, -.04, .098], [.222, -.18, .098], [.190, -.33, .128], [.196, -.46, .135], [.158, -.555, .150]], .043)); back.add(L([[.190, .08, .040], [.232, -.08, .045], [.236, -.24, .040], [.212, -.40, .062], [.226, -.53, .070], [.190, -.630, .085]], .040, .8)); back.add(L([[.170, .06, .10], [.196, -.10, .118], [.184, -.24, .134], [.212, -.36, .128], [.178, -.48, .150]], .024, .8));
      back.add(L([[.16, .05, -.09], [.222, -.12, -.075], [.216, -.30, -.070], [.236, -.46, -.05], [.190, -.625, -.03]], .046, .9)); back.add(L([[.07, .02, -.17], [.105, -.18, -.185], [.090, -.38, -.175], [.120, -.52, -.150], [.085, -.655, -.12]], .050, .7));
      hairG.add(L([[.004, .243, .070], [.075, .222, .128], [.150, .150, .130], [.195, .040, .085], [.204, -.06, .060]], .036, .8)); hairG.add(L([[.010, .236, .092], [.070, .206, .150], [.132, .140, .152], [.176, .055, .116], [.196, -.020, .092]], .020, .8)); hairG.add(L([[.006, .250, .030], [.090, .236, .080], [.172, .165, .092], [.214, .040, .050], [.216, -.07, .030]], .030, .9)); }
    for (const s of [-1, 1]) head.add(mesh(new THREE.TorusGeometry(.030, .0055, 10, 28), std('#ffc23a', .22, 1, { envMapIntensity: 1.5 }), [s * .203, -.075, .03], [0, .6 * s, 0]));
  }
  if (o.curls) { const cm = std(o.hair, .40), n = 70; for (let i = 0; i < n; i++) { const u = (i + .5) / n, ph = Math.acos(1 - 1.52 * u), th = i * 2.39996, x = Math.sin(ph) * Math.sin(th), y = Math.cos(ph), z = Math.sin(ph) * Math.cos(th); if (z > .40 && y < .70) continue;
      const R = .205 + (y < .1 ? .035 : 0), q = mesh(new THREE.SphereGeometry(.062 + .012 * (i % 3), 18, 14), cm, [x * R, .055 + y * .19, z * R - .012]); hairG.add(q); }
    for (const q of [-1, 1]) for (let i = 0; i < 4; i++) hairG.add(mesh(new THREE.SphereGeometry(.058, 18, 14), cm, [q * (.198 + .012 * (i % 2)), .06 - i * .070, .060 + .01 * i])); head.add(mesh(new THREE.SphereGeometry(.0075, 10, 8), dark, [.088, -.092, headZ(-.092) * .90 + .003])); }
  if (o.hairShell) hairG.add(mesh(new THREE.SphereGeometry(.212, 48, 24, 0, 7, 0, Math.PI * .5).scale(1, .72, 1), hairM, [0, .105, -.022], [-.30, 0, 0]));
  if (o.moustache) for (const q of [-1, 1]) head.add(mesh(new THREE.SphereGeometry(.040, 22, 16).scale(1.35, .55, .6), hairM, [q * .042, -.074, headZ(-.074) + .004], [0, q * .3, -q * .28]));
  if (o.glasses) { const gm = std('#0c0d12', .12, .2, { envMapIntensity: 2 }); for (const q of [-1, 1]) head.add(mesh(new RoundedBoxGeometry(.135, .088, .022, 4, .03), gm, [q * .078, .036, headZ(.036) + .030], [0, q * .22, 0])); head.add(mesh(new THREE.CapsuleGeometry(.007, .05, 4, 8), gm, [0, .052, headZ(.036) + .036], [0, 0, Math.PI / 2])); }
  if (o.veil) { const vm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .7, transparent: true, opacity: .50, side: THREE.DoubleSide, depthWrite: false }); const v = new THREE.Group(); v.position.set(0, .10, -.03); head.add(v); v.add(mesh(lathe([[.40, -.95], [.345, -.62], [.285, -.28], [.248, -.02], [.205, .09], [.11, .165], [0, .185]], 60, Math.PI * .36, Math.PI * 1.28), vm, undefined, undefined, false)); root.userData.veil = v;
    for (let i = 0; i < 11; i++) { const a = -1.75 + i * .35; head.add(mesh(new THREE.SphereGeometry(.026, 14, 12), std(i % 2 ? '#ffffff' : '#f9a9c4', .5), [Math.sin(a) * .222, .158, Math.cos(a) * .205 - .01])); } }
  if (o.hairShell) for (const q of [-1, 1]) { hairG.add(mesh(new THREE.SphereGeometry(.05, 22, 16).scale(.55, 1.2, 1.1), hairM, [q * .196, .055, -.02])); }
  const crownG = crown(); crownG.position.set(0, .218, -.01); crownG.rotation.x = -.10; crownG.visible = !!o.crown; head.add(crownG);
  // limbs
  const arms = [], legs = [];
  for (const s of [1, -1]) {
    const a = { up: new THREE.Group(), lo: new THREE.Group(), hand: new THREE.Group() }; torso.add(a.up, a.lo, a.hand);
    const armM = o.sleeveMap ? cloth(o.top, { map: o.sleeveMap }) : o.shortSleeve ? skinM : o.stripe ? cloth(o.top, { map: stripeTex(o.top, o.stripe, s) }) : topM;
    if (o.shortSleeve) { a.up.add(mesh(taper(.050, .041, A1), skinM)); a.lo.add(mesh(o.inkMap ? setV(taper(.041, .032, A2 - .012).clone()) : taper(.041, .032, A2 - .012), o.inkMap ? skin('#ffffff', o.inkMap) : skinM)); }
    else { a.up.add(mesh(sleeve(.078 * (fem ? .86 : 1), .062, A1, { seed: 1 + s, top: .35, amp: .0062 }), armM)); a.lo.add(mesh(sleeve(.062, .052, A2 - .045, { seed: 4 + s, top: .8, bot: 1.1, amp: .0060 }), armM)); a.lo.add(mesh(rib(.044, .044, 22), trimM, [0, -A2 + .006, 0])); }
    if (o.puff) { a.up.add(mesh(pleats([[.052, -.125], [.088, -.105], [.106, -.055], [.092, .005], [.050, .050], [.0, .062]], 13, .045, 110), topM)); a.up.add(mesh(new THREE.TorusGeometry(.050, .009, 8, 30), trimM, [0, -.127, 0], [Math.PI / 2, 0, 0])); a.lo.add(mesh(new THREE.TorusGeometry(.0365, .0045, 8, 28), gold, [0, -A2 + .055, 0], [Math.PI / 2, .12, 0])); }
    if (o.watch && s > 0) { const wg = new THREE.Group(); wg.position.set(0, -A2 + .030, 0); wg.add(mesh(new THREE.TorusGeometry(.047, .009, 8, 30).scale(1, 1, 1.5), gold, undefined, [Math.PI / 2, 0, 0])); wg.add(mesh(new THREE.CylinderGeometry(.027, .029, .014, 28), gold, [.050, 0, .012], [0, 0, -Math.PI / 2]), mesh(new THREE.CylinderGeometry(.021, .021, .004, 28), std('#101630', .1), [.058, 0, .012], [0, 0, -Math.PI / 2])); a.lo.add(wg); }
    const H = makeHand(s, skinM, fem ? .86 : o.shortSleeve ? .95 : 1); a.hand.add(H.g); a.setHand = H.set;
    a.s = s; a.sh = V(s * ((o.belly ? .172 : .168) * w + (fem ? .004 : .010)), fem ? .388 : .400, 0); arms.push(a);
    const l = { up: new THREE.Group(), lo: new THREE.Group(), foot: new THREE.Group() }; body.add(l.up, l.lo, l.foot);
    const legM = o.bareLegs ? skin(o.tights || o.skin) : o.stripe ? cloth(o.pants, { rough: .88, map: stripeTex(o.pants, o.stripe, s) }) : pantM;
    if (fem) { l.up.add(mesh(taper(.076, .056, L1), legM)); l.lo.add(mesh(taper(.056, .038, L2), legM)); }
    else { l.up.add(mesh(sleeve(.096, .076, L1, { seed: 7 + s, top: .5, bot: .45, amp: .0062, seg: 44 }), legM)); l.lo.add(mesh(sleeve(.076, .068, L2 - .075, { seed: 9 + s, top: .8, bot: 1.6, amp: .0075, seg: 44 }), legM)); l.lo.add(mesh(rib(.055, .050, 26), pantM, [0, -L2 + .022, 0])); }
    const sm = std(o.shoe, .38), so = std(o.sole || '#f7f2e8', .5), sr = std(o.shoeStripe || o.top, .4);
    if (fem) { const pm = satin(o.shoeStripe || o.top); l.foot.add(mesh(new THREE.SphereGeometry(.062, 32, 22).scale(.86, .70, 1.72), legM, [0, -.026, .036])); const sh = new THREE.SphereGeometry(.068, 72, 48).scale(.88, .74, 1.74), P = sh.attributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i), top = z > .045 ? .040 : -.004 - .010 * Math.cos(z * 22); if (P.getY(i) > top) P.setY(i, top - .003); } sh.computeVertexNormals(); l.foot.add(mesh(sh, pm, [0, -.032, .038])); l.foot.add(mesh(lathe([[0, 0], [.94, 0], [1, .006], [.96, .012], [0, .012]], 40).scale(.049, 1, .104), so, [0, -.085, .038])); l.foot.add(mesh(new THREE.TorusGeometry(.0465, .0058, 8, 30, Math.PI), pm, [0, -.030, .012], [-.15, 0, 0])); for (const q of [-1, 1]) l.foot.add(mesh(new THREE.SphereGeometry(.014, 12, 10).scale(1.2, .8, .6), trimM, [q * .014, .012, .098], [-.5, 0, q * .3])); l.foot.add(mesh(new THREE.SphereGeometry(.007, 10, 8), gold, [0, .013, .104])); }
    else { const up = new THREE.SphereGeometry(.078, 44, 28).scale(.86, .80, 1.58), P = up.attributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i), y = P.getY(i); if (z > .02 && y > 0) P.setY(i, y * (1 - .34 * clamp((z - .02) / .07))); if (z < -.03) P.setZ(i, lerp(z, -.085, .35)); } up.computeVertexNormals(); l.foot.add(mesh(up, sm, [0, -.026, .045]));
      l.foot.add(mesh(lathe([[0, 0], [.93, 0], [1, .008], [1.02, .022], [.97, .038], [0, .038]], 48).scale(.071, 1, .129), so, [0, -.086, .043])); l.foot.add(mesh(new THREE.TorusGeometry(1, .035, 8, 60).scale(.0725, .131, .06), sr, [0, -.058, .043], [Math.PI / 2, 0, 0], false)); l.foot.add(mesh(new THREE.SphereGeometry(.050, 26, 16, 0, Math.PI * 2, 0, 1.2).scale(1.0, .62, .9), so, [0, -.046, .128], [.35, 0, 0]));
      for (const q of [-1, 1]) l.foot.add(mesh(strand([[q * .058, -.050, .078], [q * .062, -.024, .044], [q * .054, .010, .006]], u => .0085, .8, 12, 8), sr, undefined, undefined, false)); for (let i = 0; i < 4; i++) l.foot.add(mesh(new THREE.CapsuleGeometry(.0048, .038 - .003 * i, 4, 8), sr, [0, [.044, .038, .029, .019][i], .050 + .018 * i], [0, 0, Math.PI / 2 + (i % 2 ? .12 : -.12)], false)); l.foot.add(mesh(new THREE.SphereGeometry(.040, 20, 14).scale(.8, 1.1, .5), sm, [0, .030, .036], [-.5, 0, 0])); l.foot.add(mesh(rib(.052, .040, 20), so, [0, .012, -.008])); }
    if (o.boots) l.lo.add(mesh(lathe([[.060, -.38], [.066, -.28], [.074, -.14], [.079, -.11], [.074, -.10]], 30), sm));
    l.s = s; l.hip = V(s * .092, -.03, 0); legs.push(l);
  }
  const shadow = blob(.42, .6); root.add(shadow);
  const q = new THREE.Quaternion(), m4 = new THREE.Matrix4();
  function solve(limb, a, c, l1, l2, pole) {
    const d = c.clone().sub(a); let L = d.length(); const mx = (l1 + l2) * .999; if (L > mx) { d.multiplyScalar(mx / L); L = mx; } if (L < .06) L = .06;
    const end = a.clone().add(d), dir = d.clone().normalize(); const x = (L * L + l1 * l1 - l2 * l2) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    const pp = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize(); const e = a.clone().addScaledVector(dir, x).addScaledVector(pp, h);
    const set = (g, from, to) => { g.position.copy(from); const y = from.clone().sub(to).normalize(); const xz = V(1, 0, 0); let z = xz.clone().cross(y); if (z.lengthSq() < 1e-4) z = V(0, 0, 1); z.normalize(); const xx = y.clone().cross(z).normalize(); m4.makeBasis(xx, y, z); g.quaternion.setFromRotationMatrix(m4); };
    set(limb.up, a, e); set(limb.lo, e, end); return { end, q: limb.lo.quaternion };
  }
  const D = { hip: [0, 0, 0], hipR: [0, 0, 0], tor: [0, 0, 0], head: [0, 0, 0], hl: [.27, -.02, .06], hr: [-.27, -.02, .06], pl: [.6, -.1, -1], pr: [-.6, -.1, -1],
    fl: [.105, 0, 0, 0, .18], fr: [-.105, 0, 0, 0, -.18], look: [0, 0], lid: 0, lid2: null, brow: 0, browA: 0, mouth: 'flat', mo: 1, squash: 1, hairLag: [0, 0], knee: [0, 0, 1], hands: ['relax', 'relax'], wr: null };
  function pose(P = {}) {
    const p = { ...D, ...P };
    body.scale.set(1 / Math.sqrt(p.squash), p.squash, 1 / Math.sqrt(p.squash));
    hips.position.set(p.hip[0], HIP + p.hip[1], p.hip[2]); hips.rotation.set(...p.hipR); hips.updateMatrix();
    torso.position.set(0, .06, 0); torso.rotation.set(...p.tor); neck.rotation.set(p.head[0] * .4, p.head[1] * .4, p.head[2] * .5); head.rotation.set(p.head[0] * .6, p.head[1] * .6, p.head[2] * .5);
    const HT = [p.hl, p.hr], PT = [p.pl, p.pr];
    arms.forEach((a, i) => { let c = V(...HT[i]); if (HT[i].world) { root.updateWorldMatrix(true, false); body.updateMatrix(); hips.updateMatrix(); torso.updateMatrix(); const M = root.matrixWorld.clone().multiply(body.matrix).multiply(hips.matrix).multiply(torso.matrix).invert(); c.applyMatrix4(M); }
      const r = solve(a, a.sh, c, A1, A2, V(...PT[i])); a.hand.position.copy(r.end); a.hand.quaternion.copy(r.q); if (p.wr && p.wr[i]) a.hand.quaternion.multiply(q.setFromEuler(new THREE.Euler(...p.wr[i]))); a.setHand(p.hands[i]); });
    const FT = [p.fl, p.fr];
    legs.forEach((l, i) => { const f = FT[i]; const hp = l.hip.clone().applyMatrix4(hips.matrix); const r = solve(l, hp, V(f[0], ANK + f[1], f[2]), L1, L2, V(p.knee[0] + l.s * .12, p.knee[1], p.knee[2])); l.foot.position.copy(r.end); l.foot.rotation.set(f[3] || 0, f[4] || 0, 0); });
    eyes.forEach(e => e.rotation.set(-p.look[1] * .42, p.look[0] * .5, 0));
    lids.forEach((l, i) => { const v = i === 1 && p.lid2 !== null ? p.lid2 : p.lid; l.rotation.x = lerp(-.74, o.lash ? .56 : 1.0, v); if (o.lash) { const c = clamp((v - .45) / .55), e = l.parent; e.userData.lo.rotation.x = lerp(.72, .50, c); e.scale.z = 1 - .40 * c; e.userData.hl.forEach(q => { q.visible = v < .5; }); } });
    brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = (fem ? .104 : .100) + p.brow * .022; b.rotation.z = -s * (p.browA + (fem ? .20 : .06)); });
    for (const k in mouths) mouths[k].visible = k === p.mouth; mouths.open.scale.set(.8 + .3 * p.mo, p.mo, 1);
    if (root.userData.hairBack) root.userData.hairBack.rotation.set(p.hairLag[0], 0, p.hairLag[1]);
  }
  /** walking/running foot targets from the library gait: phase in strides */
  const gait = (ph, span, lift, duty = .6) => { const A = footCycle(ph, span, duty, lift), B = footCycle(ph + .5, span, duty, lift);
    return { fl: [.09, A[1], A[0], A[1] / lift * .5, .05], fr: [-.09, B[1], B[0], B[1] / lift * .5, -.05] }; };
  pose();
  return { root, body, hips, torso, head, arms, legs, crown: crownG, shadow, pose, gait };
}
/** a hand target given in world space */
export const W = (x, y, z) => Object.assign([x, y, z], { world: true });
export const PAPA = { skin: '#c99872', hair: '#a7abb8', hairShell: true, moustache: true, glasses: true, belly: true, top: '#1f7a5a', trim: '#fff1dc', pants: '#2a2733', shoe: '#5a3322', shoeStripe: '#5a3322', chain: true, iris: '#4a2b16', lips: '#7a352b' };
export const HERO = { skin: '#c08a63', hair: '#231a18', beard: true, top: '#d8202b', trim: '#fff1dc', stripe: '#fff1dc', pants: '#1b2036', shoe: '#fbf6ec', shoeStripe: '#d8202b', cap: '#1d2a4d', capTrim: '#fff1dc', capBack: true, chain: true, zip: true, watch: true, iris: '#5a3218', lips: '#7a352b' };
export const PRIN = { female: true, skin: '#eeb48f', hair: '#4a2414', longHair: true, crown: true, top: '#f0709c', trim: '#fff1dc', pants: '#f0709c', skirt: '#f27fa8', petti: '#fff1dc', sash: '#ffd56b', shortSleeve: true, puff: true, bareLegs: true, tights: '#f0cdb8', shoe: '#efe5d6', shoeStripe: '#e8588a', iris: '#3f7a3a', lips: '#cf2a4c', blush: 'rgba(240,80,100,.38)' };
