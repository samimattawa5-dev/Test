// Original vinyl-toy figures. Gait maths (footCycle) comes from the 3dviz-pro-max kit library;
// limbs are solved every frame from hand/foot targets, so any frame can be rendered on its own.
import { THREE, V, mesh, std, taper, lathe, canvasTex, blob, lerp, clamp } from './util.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { footCycle } from '../lib/kits/kit-walk.js';

const spl = (pts, n = 40) => new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(n).map(p => [Math.max(0, p.x), p.y]);
const torR = [[.12, 0], [.124, .08], [.136, .18], [.162, .30], [.172, .37], [.158, .435], [.112, .482], [.06, .50]];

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
    for (const s of [-1, 1]) { const x = W * (.5 + s * .135), y = H * .575, q = g.createRadialGradient(x, y, 0, x, y, 85); q.addColorStop(0, o.blush || 'rgba(230,90,80,.28)'); q.addColorStop(1, 'rgba(230,90,80,0)'); g.fillStyle = q; g.fillRect(x - 90, y - 90, 180, 180); }
    if (o.beard) {
      const X = u => W * u, Y = v => H * v;
      g.save(); g.filter = 'blur(10px)'; g.fillStyle = o.hair; g.globalAlpha = .95;      // short fade: everything around the face window
      g.beginPath(); g.rect(-60, -60, W + 120, Y(.60) + 60);
      g.moveTo(X(.30), Y(.27)); g.lineTo(X(.70), Y(.27)); g.lineTo(X(.715), Y(.42)); g.lineTo(X(.725), Y(.60)); g.lineTo(X(.275), Y(.60)); g.lineTo(X(.285), Y(.42)); g.closePath(); g.fill('evenodd');
      const q = g.createLinearGradient(0, Y(.52), 0, Y(.66)); g.filter = 'none'; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      q.addColorStop(0, 'rgba(0,0,0,0)'); g.filter = 'blur(12px)'; g.globalAlpha = .82; g.fillStyle = o.hair;   // beard along the jaw
      g.beginPath(); g.moveTo(X(.285), Y(.50)); g.bezierCurveTo(X(.305), Y(.66), X(.36), Y(.715), X(.425), Y(.705)); g.quadraticCurveTo(X(.5), Y(.735), X(.575), Y(.705));
      g.bezierCurveTo(X(.64), Y(.715), X(.695), Y(.66), X(.715), Y(.50)); g.lineTo(X(.74), Y(.50)); g.lineTo(X(.735), Y(.90)); g.lineTo(X(.265), Y(.90)); g.lineTo(X(.26), Y(.50)); g.closePath(); g.fill();
      g.filter = 'blur(6px)'; g.globalAlpha = .6; g.lineWidth = 15; g.lineCap = 'round'; g.strokeStyle = o.hair;   // moustache
      g.beginPath(); g.moveTo(X(.428), Y(.70)); g.quadraticCurveTo(X(.445), Y(.625), X(.5), Y(.618)); g.quadraticCurveTo(X(.555), Y(.625), X(.572), Y(.70)); g.stroke(); g.restore();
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
  const skinM = std(o.skin, .42), topM = std(o.top, .5), pantM = std(o.pants, .5), hairM = std(o.hair, .32), dark = std('#17110f', .35);
  const root = new THREE.Group(), body = new THREE.Group(), hips = new THREE.Group(), torso = new THREE.Group(), neck = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(hips); hips.add(torso); torso.add(neck); neck.add(head);
  const HIP = .86, L1 = .42, L2 = .36, ANK = .085, A1 = .26, A2 = .25;
  // pelvis + torso
  const w = o.female ? .86 : 1;
  hips.add(mesh(lathe([[0, -.10], [.10, -.095], [.155, -.04], [.16, .03], [.135, .10], [0, .11]], 40).scale(1, 1, .8), pantM));
  torso.add(mesh(lathe([[0, 0], ...spl(torR).map(([x, y]) => [x * w, y]), [0, .50]], 56).scale(1, 1, .74), topM));
  torso.add(mesh(new THREE.TorusGeometry(.128 * (o.female ? .93 : 1.03), .018, 12, 40).scale(1, .76, 1), topM, [0, .012, 0], [Math.PI / 2, 0, 0]));
  torso.add(mesh(taper(.052, .056, .10), skinM, [0, .56, 0]));
  const chest = (x, y) => { let R = .12; for (let i = 1; i < torR.length; i++) if (y <= torR[i][1]) { const [r0, y0] = torR[i - 1], [r1, y1] = torR[i]; R = lerp(r0, r1, (y - y0) / (y1 - y0)); break; } return .74 * Math.sqrt(Math.max(0, R * R * w * w - x * x)); };
  if (o.zip) { const zp = []; for (let i = 0; i <= 12; i++) { const y = .015 + i / 12 * .455; zp.push(V(0, y, chest(0, y) + .001)); }
    torso.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(zp), 40, .006, 8), std(o.trim, .4))); torso.add(mesh(new THREE.TorusGeometry(.066, .024, 12, 30), topM, [0, .505, .004], [Math.PI / 2 - .12, 0, 0])); }
  if (o.chain) { const gm = std('#ffc23a', .22, 1, { envMapIntensity: 1.5 });
    for (let i = 0; i <= 30; i++) { const u = i / 30 * 2 - 1, x = u * .085, y = .475 - .135 * Math.pow(1 - u * u, .62); torso.add(mesh(new THREE.SphereGeometry(.0098, 10, 8), gm, [x, y, chest(x, y) + .010])); }
    torso.add(mesh(new THREE.CylinderGeometry(.027, .027, .012, 26), gm, [0, .315, chest(0, .315) + .012], [Math.PI / 2 - .12, 0, 0])); }
  if (o.belly) torso.add(mesh(new THREE.SphereGeometry(.185, 36, 26).scale(1.05, 1, .95), topM, [0, .15, .045]));
  if (o.bow) { const rm = std(o.bow, .4); torso.add(mesh(new THREE.SphereGeometry(.075, 24, 18).scale(.72, 1.75, .3), std('#fbf7ee', .5), [0, .335, .098], [-.10, 0, 0])); for (const q of [-1, 1]) torso.add(mesh(new THREE.ConeGeometry(.036, .068, 18).scale(1, 1, .5), rm, [q * .034, .462, .118], [0, 0, q * Math.PI / 2])); torso.add(mesh(new THREE.SphereGeometry(.017, 14, 12), rm, [0, .462, .125])); }
  if (o.gown) { const gm = std(o.gown, .5, 0, { side: THREE.DoubleSide }); hips.add(mesh(lathe([[.395, -.800], [.390, -.815], [.375, -.80], [.300, -.52], [.225, -.20], [.176, -.02], [.140, .07], [.12, .09]], 64), gm)); hips.add(mesh(new THREE.TorusGeometry(.388, .014, 10, 60), std(o.trim, .5), [0, -.805, 0], [Math.PI / 2, 0, 0])); }
  if (o.skirt) hips.add(mesh(lathe([[.285, -.285], [.280, -.30], [.268, -.29], [.232, -.12], [.196, 0], [.150, .06], [.13, .085]], 60).scale(1, 1, .86), std(o.skirt, .55, 0, { side: THREE.DoubleSide })));
  // head
  neck.position.set(0, .53, 0); head.position.set(0, .235, .012);
  head.add(mesh(headGeo(), std('#ffffff', .42, 0, { map: faceTex(o) })));
  for (const s of [-1, 1]) head.add(mesh(new THREE.SphereGeometry(.043, 20, 16).scale(.55, 1, .8), skinM, [s * .196, .01, -.005]));
  head.add(mesh(new THREE.SphereGeometry(.024, 20, 16).scale(1, .9, 1), skinM, [0, -.035, headZ(-.035) + .006]));
  const eyes = [], lids = [], brows = [];
  const white = std('#fdfbf6', .12), iris = std(o.iris || '#5b3417', .15), pup = std('#0a0708', .1), hl = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const lidM = std(new THREE.Color(o.skin).multiplyScalar(.93), .45);
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * .079, .035, headZ(.035) * .935 - .036); e.rotation.y = s * .2; head.add(e);
    e.add(mesh(new THREE.SphereGeometry(.063, 36, 28), white));
    const ball = new THREE.Group(); e.add(ball);
    ball.add(mesh(new THREE.SphereGeometry(.0640, 36, 14, 0, 7, 0, .60).rotateX(Math.PI / 2), iris, undefined, undefined, false));
    ball.add(mesh(new THREE.SphereGeometry(.0647, 30, 12, 0, 7, 0, .33).rotateX(Math.PI / 2), pup, undefined, undefined, false));
    ball.add(mesh(new THREE.SphereGeometry(.0095, 12, 10), hl, [.016, .02, .0605], undefined, false));
    const lid = new THREE.Group(); e.add(lid); lids.push(lid);
    lid.add(mesh(new THREE.SphereGeometry(.0675, 36, 18, 0, 7, 0, Math.PI / 2), lidM, undefined, undefined, false));
    if (o.female) { lid.add(mesh(new THREE.TorusGeometry(.0672, .0042, 8, 30, Math.PI), pup, [0, 0, 0], [Math.PI / 2, 0, 0], false));
      for (let k = 0; k < 3; k++) { const a = Math.PI / 2 - s * (.75 + k * .27); const l = mesh(new THREE.ConeGeometry(.0045, .034, 6), pup, [Math.cos(a) * .078, .008, Math.sin(a) * .078], undefined, false); l.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.cos(a), .45, Math.sin(a)).normalize()); lid.add(l); } }
    const bg = new THREE.Group(); bg.position.set(s * .082, .135, headZ(.135) + .004); bg.rotation.y = s * .38; head.add(bg); brows.push(bg);
    const curve = new THREE.QuadraticBezierCurve3(V(-.042, -.004 * 1, 0), V(0, o.female ? .018 : .010, .008), V(.042, -.004, 0));
    bg.add(mesh(new THREE.TubeGeometry(curve, 14, o.female ? .0055 : .0095, 8), std(o.hair, .5), undefined, undefined, false));
    eyes.push(ball);
  }
  // mouth set
  const mY = -.112, mouth = new THREE.Group(); mouth.position.set(0, mY, headZ(mY) + .001); mouth.rotation.x = .22; head.add(mouth);
  const lipM = std(o.lips || '#7c2f2a', .4), mouths = {};
  const arc = (d, wd) => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(-wd, d, -.007), V(0, -d, .006), V(wd, d, -.007)), 18, o.female ? .0078 : .006, 8);
  mouths.flat = mesh(arc(0, .040), lipM, undefined, undefined, false); mouths.smile = mesh(arc(.016, .050), lipM, undefined, undefined, false);
  mouths.sad = mesh(arc(-.011, .036), lipM, undefined, undefined, false); mouths.smirk = mesh(arc(.012, .040), lipM, [.012, 0, 0], [0, 0, .22], false);
  const op = mouths.open = new THREE.Group(); op.add(mesh(new THREE.SphereGeometry(.034, 26, 18).scale(1, 1, .28), std('#3d0a10', .5), undefined, undefined, false));
  op.add(mesh(new THREE.TorusGeometry(.034, .006, 8, 30), lipM, [0, 0, .003], undefined, false)); op.add(mesh(new THREE.SphereGeometry(.02, 16, 10).scale(1, .55, .3), std('#c8444c', .4), [0, -.017, .006], undefined, false));
  const gr = mouths.grin = new THREE.Group(); const gs = new THREE.Shape(); gs.moveTo(-.056, .012); gs.quadraticCurveTo(0, .002, .056, .012); gs.quadraticCurveTo(.036, -.042, 0, -.042); gs.quadraticCurveTo(-.036, -.042, -.056, .012);
  gr.add(mesh(new THREE.ExtrudeGeometry(gs, { depth: .006, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 2 }), std('#3d0a10', .5), [0, 0, -.006], undefined, false));
  gr.add(mesh(new RoundedBoxGeometry(.084, .013, .008, 2, .004), std('#ffffff', .2), [0, .0, .005], undefined, false));
  Object.values(mouths).forEach(m => mouth.add(m));
  // hair and headwear
  const hairG = new THREE.Group(); head.add(hairG);
  if (o.cap) {
    const cm = std(o.cap, .5), tm = std(o.capTrim || o.trim, .5), c = new THREE.Group(); c.position.set(0, .125, -.010); c.rotation.x = -.13; head.add(c);
    c.add(mesh(new THREE.SphereGeometry(.213, 48, 24, 0, 7, 0, Math.PI * .5).scale(1, .86, 1), cm)); c.add(mesh(new THREE.TorusGeometry(.212, .0095, 10, 60), tm, [0, .004, 0], [Math.PI / 2, 0, 0]));
    c.add(mesh(new THREE.SphereGeometry(.017, 14, 10), tm, [0, .184, 0]));
    const bs = new THREE.Shape(); bs.absellipse(0, 0, .175, .19, 0, Math.PI); bs.closePath();
    const brim = mesh(new THREE.ExtrudeGeometry(bs, { depth: .008, bevelEnabled: true, bevelSize: .008, bevelThickness: .006, bevelSegments: 3, curveSegments: 30 }), cm, [0, .012, o.capBack ? -.165 : .165], [Math.PI / 2 + (o.capBack ? .18 : -.12), 0, 0]);
    if (o.capBack) brim.rotation.set(-Math.PI / 2 - .18, 0, 0); c.add(brim);
    if (o.capBack) { const ar = mesh(new THREE.TorusGeometry(.055, .008, 8, 24, Math.PI), tm, [0, .012, .211], [-.30, 0, 0]); c.add(ar); }
    root.userData.cap = c;
  }
  if (o.longHair) {
    hairG.add(mesh(new THREE.SphereGeometry(.221, 56, 30, 0, 7, 0, Math.PI * .47), hairM, [0, .030, -.020], [-.46, 0, 0]));
    const back = new THREE.Group(); hairG.add(back); root.userData.hairBack = back; back.position.set(0, .06, -.03);
    // one closed mass behind the face, hollowed at the front so it hangs like a curtain
    const hp = spl([[.02, -.60], [.105, -.595], [.165, -.55], [.196, -.42], [.206, -.25], [.214, -.08], [.212, .04], [.16, .14], [.02, .165]], 60), hg = lathe([[0, -.60], ...hp, [0, .165]], 80).scale(1, 1, .86), pa = hg.attributes.position;
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i); let z = pa.getZ(i); const e = Math.pow(clamp(Math.abs(x) / .2), 3), front = lerp(-.075, y > -.2 ? .085 : .045, e); if (z > front) z = front; pa.setZ(i, z - .055 * clamp((-.14 - y) / .3)); }
    hg.computeVertexNormals(); back.add(mesh(hg, hairM));
    const lock = (pts, r, flat = .62) => { const cv = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), n = 40, tg = new THREE.TubeGeometry(cv, n, 1, 16), P = tg.attributes.position; for (let i = 0; i <= n; i++) { const c = cv.getPointAt(i / n), k = r(i / n); for (let j = 0; j <= 16; j++) { const q = i * 17 + j; P.setXYZ(q, c.x + (P.getX(q) - c.x) * k, c.y + (P.getY(q) - c.y) * k, c.z + (P.getZ(q) - c.z) * k * flat); } } tg.computeVertexNormals(); return tg; };
    const tip = (r) => u => r * Math.pow(Math.sin(Math.PI * lerp(.12, .985, u)), .55);
    for (const s of [-1, 1]) { back.add(mesh(lock([[s * .175, .10, .085], [s * .212, -.04, .095], [s * .216, -.18, .100], [s * .196, -.34, .125], [s * .165, -.46, .130]], tip(.043)), hairM));
      hairG.add(mesh(lock([[s * .004, .243, .070], [s * .075, .222, .128], [s * .150, .150, .130], [s * .195, .040, .085], [s * .204, -.06, .060]], tip(.036), .8), hairM)); }
    for (const s of [-1, 1]) head.add(mesh(new THREE.TorusGeometry(.030, .0055, 10, 28), std('#ffc23a', .22, 1, { envMapIntensity: 1.5 }), [s * .203, -.075, .03], [0, .6 * s, 0]));
  }
  if (o.curls) { const cm = std(o.hair, .38), n = 70; for (let i = 0; i < n; i++) { const u = (i + .5) / n, ph = Math.acos(1 - 1.52 * u), th = i * 2.39996, x = Math.sin(ph) * Math.sin(th), y = Math.cos(ph), z = Math.sin(ph) * Math.cos(th); if (z > .40 && y < .70) continue;
      const R = .205 + (y < .1 ? .035 : 0), q = mesh(new THREE.SphereGeometry(.062 + .012 * (i % 3), 18, 14), cm, [x * R, .055 + y * .19, z * R - .012]); hairG.add(q); }
    for (const q of [-1, 1]) for (let i = 0; i < 4; i++) hairG.add(mesh(new THREE.SphereGeometry(.058, 18, 14), cm, [q * (.198 + .012 * (i % 2)), .06 - i * .070, .060 + .01 * i])); head.add(mesh(new THREE.SphereGeometry(.0075, 10, 8), dark, [.088, -.092, headZ(-.092) * .90 + .003])); }
  if (o.hairShell) hairG.add(mesh(new THREE.SphereGeometry(.212, 48, 24, 0, 7, 0, Math.PI * .5).scale(1, .72, 1), hairM, [0, .105, -.022], [-.30, 0, 0]));
  if (o.moustache) for (const q of [-1, 1]) head.add(mesh(new THREE.SphereGeometry(.040, 22, 16).scale(1.35, .55, .6), hairM, [q * .042, -.074, headZ(-.074) + .004], [0, q * .3, -q * .28]));
  if (o.glasses) { const gm = std('#0c0d12', .12, .2, { envMapIntensity: 2 }); for (const q of [-1, 1]) head.add(mesh(new RoundedBoxGeometry(.135, .088, .022, 4, .03), gm, [q * .078, .036, headZ(.036) + .030], [0, q * .22, 0])); head.add(mesh(new THREE.CapsuleGeometry(.007, .05, 4, 8), gm, [0, .052, headZ(.036) + .036], [0, 0, Math.PI / 2])); }
  if (o.veil) { const vm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .7, transparent: true, opacity: .50, side: THREE.DoubleSide, depthWrite: false }); const v = new THREE.Group(); v.position.set(0, .10, -.03); head.add(v); v.add(mesh(lathe([[.40, -.95], [.345, -.62], [.285, -.28], [.248, -.02], [.205, .09], [.11, .165], [0, .185]], 60, Math.PI * .36, Math.PI * 1.28), vm, undefined, undefined, false)); root.userData.veil = v;
    for (let i = 0; i < 11; i++) { const a = -1.75 + i * .35; head.add(mesh(new THREE.SphereGeometry(.026, 14, 12), std(i % 2 ? '#ffffff' : '#f9a9c4', .5), [Math.sin(a) * .222, .158, Math.cos(a) * .205 - .01])); } }
  const crownG = crown(); crownG.position.set(0, .218, -.01); crownG.rotation.x = -.10; crownG.visible = !!o.crown; head.add(crownG);
  // limbs
  const arms = [], legs = [];
  for (const s of [1, -1]) {
    const a = { up: new THREE.Group(), lo: new THREE.Group(), hand: new THREE.Group() }; torso.add(a.up, a.lo, a.hand);
    a.up.add(mesh(taper(.068 * (o.female ? .88 : 1), .052, A1), topM));
    const sleeve = o.shortSleeve ? skinM : topM; a.lo.add(mesh(taper(.051, .041, A2 - .02), sleeve));
    if (!o.shortSleeve) a.lo.add(mesh(new THREE.TorusGeometry(.043, .012, 10, 24), std(o.trim, .5), [0, -A2 + .035, 0], [Math.PI / 2, 0, 0]));
    if (o.stripe) { const st = std(o.stripe, .5); a.up.add(mesh(taper(.066, .051, A1).scale(1, 1, .24), st, [s * .006, 0, 0])); a.lo.add(mesh(taper(.050, .040, A2 - .05).scale(1, 1, .24), st, [s * .005, 0, 0])); }
    a.hand.add(mesh(new THREE.SphereGeometry(.058, 26, 20).scale(.92, 1.08, .82), skinM)); a.hand.add(mesh(taper(.021, .018, .036), skinM, [-s * .035, .012, .022], [-.4, 0, -s * .9]));
    a.s = s; a.sh = V(s * (.168 * w + .012), .405, 0); arms.push(a);
    const l = { up: new THREE.Group(), lo: new THREE.Group(), foot: new THREE.Group() }; body.add(l.up, l.lo, l.foot);
    const legM = o.bareLegs ? std(o.tights || o.skin, .45) : pantM;
    l.up.add(mesh(taper(o.female ? .076 : .088, o.female ? .058 : .066, L1), legM)); l.lo.add(mesh(taper(o.female ? .058 : .066, o.female ? .044 : .050, L2), legM));
    if (o.stripe && !o.bareLegs) { const st = std(o.stripe, .5); l.up.add(mesh(taper(.086, .065, L1).scale(1, 1, .2), st, [s * .006, 0, 0])); l.lo.add(mesh(taper(.065, .049, L2).scale(1, 1, .2), st, [s * .005, 0, 0])); }
    const sm = std(o.shoe, .3), so = std(o.sole || '#f4efe4', .4), sr = std(o.shoeStripe || o.top, .4);
    l.foot.add(mesh(new THREE.SphereGeometry(.078, 32, 22).scale(.88, .78, 1.62), sm, [0, -.028, .045])); l.foot.add(mesh(lathe([[0, 0], [.94, 0], [1, .010], [1, .024], [.95, .033], [0, .033]], 44).scale(.073, 1, .130), so, [0, -.085, .045]));
    l.foot.add(mesh(new THREE.TorusGeometry(.0645, .010, 10, 30, Math.PI).scale(1, .92, 1), sr, [0, -.045, .062], [-.25, 0, 0])); l.foot.add(mesh(new THREE.CylinderGeometry(.056, .064, .06, 24), sm, [0, .018, -.005]));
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
    fl: [.105, 0, 0, 0, .18], fr: [-.105, 0, 0, 0, -.18], look: [0, 0], lid: 0, lid2: null, brow: 0, browA: 0, mouth: 'flat', mo: 1, squash: 1, hairLag: [0, 0], knee: [0, 0, 1] };
  function pose(P = {}) {
    const p = { ...D, ...P };
    body.scale.set(1 / Math.sqrt(p.squash), p.squash, 1 / Math.sqrt(p.squash));
    hips.position.set(p.hip[0], HIP + p.hip[1], p.hip[2]); hips.rotation.set(...p.hipR); hips.updateMatrix();
    torso.position.set(0, .06, 0); torso.rotation.set(...p.tor); neck.rotation.set(p.head[0] * .4, p.head[1] * .4, p.head[2] * .5); head.rotation.set(p.head[0] * .6, p.head[1] * .6, p.head[2] * .5);
    const HT = [p.hl, p.hr], PT = [p.pl, p.pr];
    arms.forEach((a, i) => { let c = V(...HT[i]); if (HT[i].world) { root.updateWorldMatrix(true, false); body.updateMatrix(); hips.updateMatrix(); torso.updateMatrix(); const M = root.matrixWorld.clone().multiply(body.matrix).multiply(hips.matrix).multiply(torso.matrix).invert(); c.applyMatrix4(M); }
      const r = solve(a, a.sh, c, A1, A2, V(...PT[i])); a.hand.position.copy(r.end); a.hand.quaternion.copy(r.q); });
    const FT = [p.fl, p.fr];
    legs.forEach((l, i) => { const f = FT[i]; const hp = l.hip.clone().applyMatrix4(hips.matrix); const r = solve(l, hp, V(f[0], ANK + f[1], f[2]), L1, L2, V(p.knee[0] + l.s * .12, p.knee[1], p.knee[2])); l.foot.position.copy(r.end); l.foot.rotation.set(f[3] || 0, f[4] || 0, 0); });
    eyes.forEach(e => e.rotation.set(-p.look[1] * .42, p.look[0] * .5, 0));
    lids.forEach((l, i) => { const v = i === 1 && p.lid2 !== null ? p.lid2 : p.lid; l.rotation.x = lerp(-.62, 1.0, v); });
    brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = .135 + p.brow * .03; b.rotation.z = s * p.browA; });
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
export const HERO = { skin: '#c08a63', hair: '#231a18', beard: true, top: '#e2262e', trim: '#fff1dc', stripe: '#fff1dc', pants: '#1c1e27', shoe: '#efe5d6', shoeStripe: '#e2262e', cap: '#1d2a4d', capTrim: '#fff1dc', capBack: true, chain: true, zip: true, iris: '#4a2b16', lips: '#7a352b' };
export const PRIN = { female: true, skin: '#eeb48f', hair: '#4a2414', longHair: true, crown: true, top: '#f27aa2', trim: '#fff1dc', pants: '#f27aa2', skirt: '#eadcc8', bareLegs: true, tights: '#2a2333', shoe: '#efe5d6', shoeStripe: '#f27aa2', iris: '#3f6b3a', lips: '#c22a45', blush: 'rgba(240,80,100,.38)' };
