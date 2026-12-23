// Helpers and outfits shared by the shot files of the song cut.
import { THREE, V, canvasTex, clamp, lerp } from './util.js';
import { HERO, PRIN, PAPA } from './rig.js';
import { pulse, BEAT } from './shots.js';
import { VOICE } from './voice.js';
export { BEAT };
export const vox = b => { const f = clamp(b * 18, 0, VOICE.length - 1), i = Math.floor(f); return lerp(+VOICE[i], +VOICE[Math.min(VOICE.length - 1, i + 1)], f - i) / 9; };
/** the singer's mouth follows the recording */
export const lips = (b, rest = 'flat') => { const v = vox(b); return v > .17 ? { mouth: 'open', mo: .38 + .85 * v } : { mouth: rest }; };
export const A = [[-.27, 0, .05], [.27, 0, .05]];                                          // relaxed hands: right, left
export const groove = b => ({ hip: [.016 * Math.sin(b * Math.PI / 2), -.03 * pulse(b), 0], tor: [.02, 0, .035 * Math.sin(b * Math.PI / 2)] });
export const wobble = (b, at, f = 14, k = 2.4) => b < at ? 0 : Math.exp(-(b - at) * k) * Math.sin((b - at) * f);
export const ru = (at, a, de) => [at, a, de];
/** small caption under the picture: the Russian word and what it means */
export const gloss = (...l) => [l[0][0], b => { const c = [...l].reverse().find(q => b >= q[0]) || l[0]; return [[c[1], '#ffc83d'], ['= ' + c[2], '#fff6e6']]; }];
export const swap = (figs, i) => figs.forEach((f, k) => { f.root.visible = k === i; });
export const put = (scene, o, x, y, z, ry = 0, k = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(k); scene.add(o); return o; };
export const tex = (w, h, d) => canvasTex(w, h, d);
/** world position of a hand (0 = left, 1 = right) after updateMatrixWorld */
export const handAt = (f, i, dx = 0, dy = 0, dz = 0) => f.arms[i].hand.getWorldPosition(V()).add(V(dx, dy, dz));
/** turn an object whose long axis is +Y so that it points from a to b, standing at a */
export const point = (o, a, b) => { o.position.copy(a); o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); };
export const CURLS = { ...PRIN, crown: false, longHair: false, curls: true, hair: '#f6dc8a', top: '#f7f1e6', trim: '#ffffff', skirt: '#f7f1e6', petti: '#ffffff', sash: '#ffd56b', iris: '#3c74a8', lips: '#d3122c', shoeStripe: '#fbf8f0' };
export const BRIDE = { ...PRIN, top: '#fbf5ec', skirt: null, gown: '#fbf5ec', trim: '#ffffff', sash: '#f9c4d6', veil: true, shoeStripe: '#ffffff' };
export const GROOM = { ...HERO, top: '#1b2036', trim: '#fbf7ee', zip: false, chain: false, bow: '#e2262e', stripe: null, cap: '#1b2036' };
export { HERO, PRIN, PAPA };
