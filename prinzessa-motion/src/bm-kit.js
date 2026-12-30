// "Benzin", the mix (?cut=benzinmix): the figures of ?cut=benzinsw live in the world of letters of ?cut=benzinwort. They climb, push, throw and ride the words.
import { THREE, V, mesh, clamp, lerp, prog, smooth, outCubic, outBack, inCubic, inOut, canvasTex, S, col, BEAT, T0, K, R, W, PXW } from './bt-kit.js';
import { tune, play, hold, walk, W as at3 } from './tox-kit.js'; import { VOICE } from './bz-voice.js'; import { mucco, lady, mum, small, wear, specs } from './bz-cast.js'; import { SUITS, clean } from './bs-kit.js'; import { pelt, cat } from './life.js'; import { schwarzWeissRot } from './bz-pal.js';
export * from './bt-kit.js'; export { play, hold, walk, at3, mucco, lady, mum, small, wear, specs, cat };
tune(T0, VOICE, BEAT);
/** mouth follows the voice of the recording */
export const say = (o = {}) => ({ sing: true, ...o });
export const FLOAT = { fl: [.10, .10, -.10, .5, .10], fr: [-.10, .02, -.16, .7, -.10], knee: [0, 0, 1] };
/** sits on an edge at the height of the root, legs hang down */
export const SIT = (o = {}) => ({ hip: [0, .07 - .86, 0], fl: [.10, -.44, .36, .35, .10], fr: [-.10, -.44, .36, .35, -.10], ...o });
const CATS = { white: ['#f1efee', '#1a1a20', '#ffffff'], black: ['#202026', '#3c3c45', '#f6f5f6'] };
/** place a figure: [x, y, z], turn, size */
export const put = (f, p, ry = 0, k = 1) => { const g = f.root || f.g || f; g.position.set(...p); g.rotation.set(0, ry, 0); g.scale.setScalar(k * (g.userData.k0 ??= 1)); return f; };
const mute = f => { if (f.shadow) f.shadow.visible = false; return f; };
/** the singer in one of three suits: white (his own), black, red */
export const him = (scene, suit = null, o = {}) => { wear(suit ? SUITS[suit] : null); const f = mute(mucco(scene, { calm: true, ...o })); wear(null); scene.add(f.root); return f; };
const HS = {}, grey = o => o.traverse(q => { for (const m of [].concat(q.material || [])) { if (m.userData.skin || m.map && !m.color) continue; for (const c of [m.color, m.sheenColor, m.specularColor]) if (c) { c.getHSL(HS, THREE.SRGBColorSpace); if (HS.h > .5 && HS.h < .8 && HS.s > .12) c.setHSL(0, 0, HS.l * .8, THREE.SRGBColorSpace); } } });
export const her = (scene, o = {}) => { const f = mute(lady(o)); f.arms.forEach(a => [a.up, a.lo].forEach(grey)); f.legs.forEach(l => [l.up, l.lo].forEach(grey)); f.torso.children.concat(f.hips.children).filter(q => q.isMesh).forEach(grey); f.root.traverse(q => { for (const m of [].concat(q.material || [])) if (m.isMeshStandardMaterial && !m.userData.skin) { m.roughness = Math.max(.34, m.roughness); if (m.clearcoat) { m.clearcoatRoughness = Math.max(.24, m.clearcoatRoughness); m.clearcoat = Math.min(.7, m.clearcoat); } } }); scene.add(f.root); return f; };
export const mama = scene => { const f = mute(mum()); f.root.userData.k0 = .95; scene.add(f.root); return f; };
export const extra = (scene, o) => { const f = mute(small(o)); scene.add(f.root); return f; };
export const kitty = (scene, c = 'white', o = {}) => { pelt(...CATS[c]); const k = cat(o); scene.add(k.g); return k; };
/** the letters of the n-letter word in a finished scene */
const isLetter = q => q.geometry?.type === 'TextGeometry' && !q.isInstancedMesh;
export const letters = (scene, n) => { let g; scene.traverse(o => { if (!g && o.children.filter(isLetter).length === n) g = o; }); return g.children.filter(isLetter); };
/** first mesh that fits */
export const find = (scene, fn) => { let g; scene.traverse(o => { if (!g && o.isMesh && fn(o)) g = o; }); return g; };
export const lathed = o => o.geometry.type === 'LatheGeometry', ballOf = r => o => o.geometry.type === 'SphereGeometry' && Math.abs(o.geometry.parameters.radius - r) < 1e-4;
/** flat drawing becomes the wall behind the figures */
const wall = v => { const scene = new THREE.Scene(), c = new THREE.PerspectiveCamera(32, 4 / 3, .05, 400), w = PXW, h = Math.round(PXW * .75), k = document.createElement('canvas'); k.width = w; k.height = h; const g = k.getContext('2d'), t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; scene.background = t; c.position.set(0, 0, Z1); return { scene, camera: c, update: b => { g.save(); v.draw(g, w, h, b); g.restore(); t.needsUpdate = true; } }; };
/** distance at which one unit is half the height of the picture: x and y of a shader scene are x and y in space */
export const Z1 = 1 / Math.tan(16 * Math.PI / 180);
/** light for scenes that had none: white, from the front, white edge */
export const lit = (scene, { ki = 2.2, amb = 1.5, rk = 2.2, at = [0, 0, 0], key = [-1.6, 3.2, 4.2], size = 2.4, env = .55, rim = [2.6, 2.6, -3] } = {}) => { const l = new THREE.DirectionalLight('#ffffff', ki), r = new THREE.DirectionalLight('#ffffff', rk); l.position.set(...key).add(V(...at)); l.target.position.set(...at); l.castShadow = true; Object.assign(l.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: .1, far: 20 }); l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 5; l.shadow.bias = -.0006; l.shadow.normalBias = .02; r.position.set(...rim); scene.add(l, l.target, r, new THREE.HemisphereLight('#ffffff', '#b9b7ba', amb)); scene.environmentIntensity = env; };
/** nothing red may shine on a face: coloured lamps turn white, the ground glows grey */
const pure = scene => scene.traverse(o => { if (o.isDirectionalLight) o.color.set('#ffffff'); if (o.isHemisphereLight && o.groundColor.r > o.groundColor.g * 1.15) o.groundColor.set('#4a4a50'); });
/** badges and stripes that are painted on clothes lose every colour but red; polished metal stops glaring */
const tidy = scene => scene.traverse(o => { for (const m of [].concat(o.material || [])) { const t = m.map; if (t && !m.userData.skin && !t.userData.swr && t.image instanceof HTMLCanvasElement && !(t instanceof THREE.CanvasTexture && t === scene.background)) { t.userData.swr = true; const g = t.image.getContext('2d'); if (g && o.geometry?.type !== 'PlaneGeometry') { schwarzWeissRot(g, t.image.width, t.image.height); t.needsUpdate = true; } } if (!m.isMeshPhysicalMaterial && !m.isMeshStandardMaterial || m.userData.calm || o.geometry?.type === 'TextGeometry') continue; if (m.metalness > .5) { m.userData.calm = true; m.roughness = Math.max(.42, m.roughness); m.envMapIntensity = Math.min(1, m.envMapIntensity); m.clearcoat = 0; } } });
/** moves (x, y) and scales (k) the picture of a shader scene: returns the numbers to set */
export const shift = q => { const u = q.u.of = { value: new THREE.Vector3(0, 0, 1) }; q.material.uniforms.of = u; q.material.fragmentShader = q.material.fragmentShader.replace('void main(){ vec2 p=(vU*2.-1.)*vec2(asp,1.);', 'uniform vec3 of;\nvoid main(){ vec2 p=((vU*2.-1.)*vec2(asp,1.)-of.xy)/of.z;'); return u.value; };
export const quad = scene => find(scene, o => o.geometry.type === 'PlaneGeometry' && o.u);
/** puts a figure in front of the lens: x -1.33..1.33 and y -1..1 on the picture (feet), at distance d, k: size when the half height of the picture is 1 */
export const front = (c, f, [x, y], d, ry = 0, k = 1) => { c.updateMatrixWorld(); const h = d * Math.tan(c.fov * Math.PI / 360), g = f.root || f.g || f; g.position.copy(c.localToWorld(V(x * h, y * h, -d))); g.quaternion.copy(c.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry)); g.scale.setScalar(k * h * (g.userData.k0 ??= 1)); return f; };
/** small flying things shrink while they pass in front of a face */
export const free = (scene, c, figs) => { const L = [], m = new THREE.Matrix4(), p = V(), q = new THREE.Quaternion(), z = V(), h = V(), e = V(); scene.traverse(o => { if (o.isInstancedMesh) { o.geometry.computeBoundingSphere(); L.push(o); } }); return () => { e.copy(c.position); figs.forEach(f => { if (!f.root.visible) return; f.root.updateMatrixWorld(true); f.head.localToWorld(h.set(0, .10, 0)).sub(e); const D = h.length(), r = .25 * f.root.scale.x / D; h.normalize(); L.forEach(o => { let ch = false; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); m.decompose(p, q, z); if (z.x < 1e-4) continue; p.sub(e); const d = p.length(); if (d > D + .15) continue; const a = p.normalize().angleTo(h), R0 = o.geometry.boundingSphere.radius * z.x / d, k = smooth(clamp((a - r) / (R0 + r * .8))); if (k < 1) { p.multiplyScalar(d).add(e); m.compose(p, q, z.multiplyScalar(Math.max(1e-5, k))); o.setMatrixAt(i, m); ch = true; } } if (ch) o.instanceMatrix.needsUpdate = true; }); }); }; };
/** only the upper half: somebody leans out of a window */
export const bust = f => { f.legs.forEach(l => [l.up, l.lo, l.foot].forEach(q => { q.visible = false; })); f.hips.children.forEach(q => { if (q !== f.torso) q.visible = false; }); return f; };
/** a finished scene of letters gets people. add(scene, camera, v) builds them and returns what runs after the letters */
export const plus = (s, add, o = {}) => ({ ...s, ...o, build(ctx) { let v = s.build(ctx); if (!v.scene) v = wall(v); v.scene.environment = ctx.env; const up = add(v.scene, v.camera, v, ctx), u0 = v.update; clean(v.scene); tidy(v.scene); if (o.pure !== false) pure(v.scene); return { ...v, update(b, t) { u0?.(b, t); up(b, t); } }; } });
/** own scene on the same stage */
export const fresh = (a, z, build, o) => S(a, z, build, o);
