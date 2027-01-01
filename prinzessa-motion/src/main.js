import { THREE } from './util.js';
import * as STORY from './shots.js';
import * as SONG from './song.js';
import * as CAST from './cast.js';
import * as PROFILE from './profile.js';
import { createPostStack } from '../lib/post-stack.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BlendFunction, Effect, DepthOfFieldEffect, EffectPass, HueSaturationEffect, BrightnessContrastEffect } from 'postprocessing';
import { drawText } from './text.js';
const Q = new URLSearchParams(location.search), XMAS = Q.get('cut') === 'xmas' ? await import('./xmas.js') : Q.get('cut') === 'toxic' ? await import('./toxic.js') : Q.get('cut') === 'toxic60' ? await import('./toxic60.js') : Q.get('cut') === 'gib' ? await import('./gib.js') : Q.get('cut') === 'yy' ? await import('./yy.js') : Q.get('cut') === 'zeit' ? await import('./zeit.js') : Q.get('cut') === 'benzin' ? await import('./bz.js') : Q.get('cut') === 'benzinrot' ? await import('./br.js') : Q.get('cut') === 'benzinsw' ? await import('./bs.js') : Q.get('cut') === 'benzinwort' ? await import('./bt.js') : Q.get('cut') === 'benzinmix' ? await import('./bm.js') : Q.get('cut') === 'benzinlicht' ? await import('./bl.js') : Q.get('cut') === 'glaub' ? await import('./gd.js') : Q.get('cut') === 'dinner' ? await import('./dn.js') : Q.get('cut') === 'dnlook' ? await import('./dn-look.js') : Q.get('cut') === 'marmor' ? await import('./mm.js') : Q.get('cut') === 'mmlook' ? await import('./mm-look.js') : Q.get('cut') === 'gdlook' ? await import('./gd-look.js') : Q.get('cut') === 'brlook' ? await import('./br-look.js') : ['bzlook', 'swlook'].includes(Q.get('cut')) ? await import('./bz-look.js') : Q.get('cut') === 'yylook' ? await import('./yy-look.js') : Q.get('cut') === 'giblook' ? await import('./gib-look.js') : Q.get('cut') === 'toxlook' ? await import('./tox-look.js') : null, SHOTS = XMAS || { story: STORY, cast: CAST, profile: PROFILE }[Q.get('cut')] || SONG, CINE = SHOTS === SONG || SHOTS.CINE, W = +(Q.get('w') || 1440), H = Math.round(W * (SHOTS.RATIO || 3 / 4));
await Promise.all([document.fonts.load('80px Anton'), document.fonts.load('700 40px Inter'), document.fonts.load('500 40px Inter')]);
const R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
R.localClippingEnabled = true;
R.setPixelRatio(1); R.setSize(W, H); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const FX = SHOTS.FX, env = FX ? FX.studio(R) : new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
const post = createPostStack({ renderer: R, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(), bloom: SHOTS.BLOOM || { threshold: 1.0, strength: .55, radius: .7 }, toneMapping: SHOTS.LINEAR ? null : { mode: 'ACESFilmic', exposure: 1.05 } });
const dof = new DepthOfFieldEffect(new THREE.PerspectiveCamera(), { focusDistance: 4, focusRange: 11, bokehScale: 2.6, resolutionScale: .5 }), dofPass = new EffectPass(new THREE.PerspectiveCamera(), dof), grade = new EffectPass(new THREE.PerspectiveCamera(), new HueSaturationEffect({ saturation: .03 }), new BrightnessContrastEffect({ contrast: .05, brightness: .008 }));
// one broken pixel (NaN) would spread through the lens blur and turn the whole frame black
class Clean extends Effect { constructor() { super('Clean', 'float ok(const in float v) { return v >= 0.0 && v < 400.0 ? v : 0.0; } void mainImage(const in vec4 i, const in vec2 uv, out vec4 o) { o = vec4(ok(i.r), ok(i.g), ok(i.b), 1.0); }', { blendFunction: BlendFunction.SRC }); } }
if (CINE && !Q.has('nodof')) { post.composer.addPass(dofPass, 1); post.composer.addPass(new EffectPass(new THREE.PerspectiveCamera(), new Clean()), 1); }
if (CINE) post.composer.addPass(grade);
// tiny highlights on hair would burst into huge glows
if (SHOTS.CAP) { class Cap extends Effect { constructor() { super('Cap', `float cp(const in float v) { return v >= 0.0 ? min(v, ${SHOTS.CAP.toFixed(2)}) : 0.0; } void mainImage(const in vec4 i, const in vec2 uv, out vec4 o) { o = vec4(cp(i.r), cp(i.g), cp(i.b), 1.0); }`, { blendFunction: BlendFunction.SRC }); } } post.composer.addPass(new EffectPass(new THREE.PerspectiveCamera(), new Cap()), 1); }
if (SHOTS.PASS) post.composer.addPass(new SHOTS.PASS(W, H), 1);
post.composer.multisampling = +(Q.get('aa') || 4); post.setSize(W, H);
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.append(out); const g = out.getContext('2d');
const vig = g.createRadialGradient(W / 2, H * .52, H * .42, W / 2, H * .52, H * .95); vig.addColorStop(0, 'rgba(4,6,16,0)'); vig.addColorStop(1, 'rgba(4,6,16,.62)');
const top = g.createLinearGradient(0, 0, 0, H * .3); top.addColorStop(0, 'rgba(4,6,16,.55)'); top.addColorStop(1, 'rgba(4,6,16,0)');
const cache = new Map(); const BEAT = SHOTS.BEAT, T0 = SHOTS.T0 || 0, bt = t => (t - T0) / BEAT;
function shotAt(t) { let i = SHOTS.list.findIndex(s => t < s.b * BEAT + T0 - 1e-6); return i < 0 ? SHOTS.list.length - 1 : i; }
function view(i) { if (!cache.has(i)) { const s = SHOTS.list[i].build({ env, aspect: W / H, R }); s.scene.environment = env; s.scene.environmentIntensity ??= .3; if (FX?.both) { for (const k of cache.keys()) if (Math.abs(k - i) > 1) cache.delete(k); while (cache.size > 1) cache.delete(cache.keys().next().value); } else cache.clear(); cache.set(i, s); } return cache.get(i); }
function paint(i, t) { const v = view(i); v.update(bt(t), t); v.camera.aspect = W / H; v.camera.updateProjectionMatrix(); v.camera.updateMatrixWorld(); post.composer.setMainScene(v.scene); post.composer.setMainCamera(v.camera); dof.cocMaterial.focusDistance = v.camera.userData.focus || 4; dof.cocMaterial.focusRange = v.focusRange || 11; dofPass.enabled = (v.focusRange || 11) < 200; if (v.scene.userData.soft != null) post.effects.bloom.intensity = v.scene.userData.soft ? .10 : .42; post.render(1 / 30); }
window.TOTAL = SHOTS.list.at(-1).b * BEAT + T0;
window.frame = (t, q = .93) => {
  const i = shotAt(t), s = SHOTS.list[i], d = Math.min(i ? t - T0 - s.a * BEAT : 9, i < SHOTS.list.length - 1 ? s.b * BEAT + T0 - t : 9);
  const n = Q.has('fast') ? 1 : d < .14 ? 7 : 1;                         // 180-degree shutter only around the whip cuts
  for (let k = 0; k < n; k++) { const tk = Math.min(t + k / n * (.55 / 30), s.b * BEAT + T0 - 1e-4); paint(i, tk); g.globalAlpha = 1 / (k + 1); g.drawImage(R.domElement, 0, 0); }
  g.globalAlpha = 1; if (FX) FX.finish(g, W, H, { s, b: bt(t), BEAT, cam: view(i).camera }); if (FX) FX.edge(g, W, H); else if (!SHOTS.PLAIN) { g.fillStyle = vig; g.fillRect(0, 0, W, H); g.fillStyle = top; g.fillRect(0, 0, W, H); }
  // CARRY: a title stays readable over the cut until the next scene's first word (at most CARRY beats)
  const C = SHOTS.CARRY, first = q => (q.text || []).find(w => w !== '/')?.[0] ?? 1e9, till = j => Math.min(SHOTS.list[j].b + C, first(SHOTS.list[j + 1]) + .04);
  const say = FX ? FX.title : drawText; if (C && i && bt(t) < till(i - 1)) say(g, W, H, { ...SHOTS.list[i - 1], end: till(i - 1) }, bt(t), BEAT);
  say(g, W, H, C && i < SHOTS.list.length - 1 ? { ...s, end: till(i) } : s, bt(t), BEAT); if (s.fade) { g.fillStyle = `rgba(0,0,0,${s.fade})`; g.fillRect(0, 0, W, H); } if (FX) { const n = SHOTS.list[i + 1]; if (s.cut) FX.wipe(g, W, H, s.cut, t - T0 - s.a * BEAT); if (n?.cut) FX.wipe(g, W, H, n.cut, t - T0 - s.b * BEAT); } if (FX?.final) FX.final(g, W, H); return out.toDataURL('image/jpeg', q);
};
// cuts that show both scenes: the finished pictures of the old and the new one are laid into each other
if (FX?.both) { const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d', { willReadFrequently: false }); }, A = mk(), B = mk(), full = (i, t, x) => { const s = SHOTS.list[i]; paint(i, t); x.globalAlpha = 1; x.drawImage(R.domElement, 0, 0); FX.finish(x, W, H, { s, b: bt(t), BEAT, cam: view(i).camera }); FX.edge(x, W, H); FX.title(x, W, H, s, bt(t), BEAT); };
  window.frame = (t, q = .93) => { const i = shotAt(t), L = SHOTS.list, d0 = t - T0 - L[i].a * BEAT, d1 = t - T0 - L[i].b * BEAT, j = i && L[i].cut && d0 < FX.IN ? i : i < L.length - 1 && L[i + 1].cut && d1 > -FX.OUT ? i + 1 : 0; if (j) { full(j - 1, t, A); full(j, t, B); FX.both(g, W, H, L[j].cut, ((j === i ? d0 : d1) + FX.OUT) / (FX.OUT + FX.IN), A.canvas, B.canvas, j); } else full(i, t, g); FX.final(g, W, H); return out.toDataURL('image/jpeg', q); }; }
// what is where: world position behind a picture point (u, v in 0..1 from the top left)
window.probe = (t, pts) => { const i = shotAt(t), v = view(i); v.update(bt(t), t); const c = v.camera; c.aspect = W / H; c.updateProjectionMatrix(); c.updateMatrixWorld(); v.scene.updateMatrixWorld(true); const r = new THREE.Raycaster(); r.far = 200;
  return { cam: c.position.toArray(), fov: c.fov, hits: pts.map(([x, y]) => { r.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), c); const h = r.intersectObjects(v.scene.children, true).find(q => q.object.isMesh && q.object.visible && !q.object.material.depthWrite === false); return h ? h.point.toArray() : null; }) }; };
if (SHOTS.makeFrame) window.frame = SHOTS.makeFrame({ Rd: R, W, H, out, g, post, env, SHOTS, Q });
window.READY = true;
