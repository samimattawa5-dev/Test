// "Benzin", red and black (?cut=benzinrot): one night in a chat. The telephone hangs in the sky like a moon, messages turn into solid things, and in the end she climbs out of the screen. Same sound, same beats as ?cut=benzin.
import { list as BZ } from './bz.js'; import { ext, finder, live, shutter } from './br-kit.js'; import { prog, smooth } from './util.js';
import { night, homeEnd, porch, awake, game, hearts, rope, read, quarrel, call, taken, fine, rec, crowd } from './br-1.js'; import { draft, tear, grown, sorry, pin, charge, keyboard, open } from './br-2.js';
export { FX, BEAT, T0, CINE, CARRY } from './bz.js';
const at = a => BZ.find(s => s.a === a), E = (a, add, o) => ext(at(a), add, o);
export const list = [
  E(0, night), E(4.6, porch, { cut: 'msg' }), E(7.55, awake), E(9.75, game, { cut: 'swipeU' }), E(13.35, null, { cut: 'rush' }), E(16.7, hearts, { cut: 'heart' }), E(20.75, rope, { cut: 'swipe' }), E(24.4, null, { cut: 'drop' }), E(28.4, null, { cut: 'rush', hud: rec(28.9, 31.6) }),
  E(32.3, read, { cut: 'swipeU' }), E(36.35, quarrel, { cut: 'msg' }), E(40.6, call, { cut: 'swipe' }), E(42.75, taken, { cut: 'swipeR' }), E(44.8, fine, { cut: 'film' }), E(48.45, null, { cut: 'rush' }), E(50.8, null), E(52.95, null, { cut: 'rush', hud: (g, W, H, b) => { finder(g, W, H, b, { txt: 'GRUPPENBILD', t0: 52.95, focus: [.5, .60, .15, smooth(prog(b, 53.2, 53.7))] }); shutter(g, W, H, b, 54.42); } }),
  E(54.95, crowd, { cut: 'swipe', hud: (g, W, H, b) => live(g, W, H, b, { n: 8140, up: 1200, t0: 54.95 }) }), E(57.1, draft, { cut: 'msg' }), E(60.65, null, { cut: 'swipeU' }), ext(tear(64.35, 66.9, { cut: 'film', kicks: [65.62] })), E(64.35, grown, { a: 66.9, cut: 'drop' }), ext(sorry(72.3, 76.6, at(72.3).text, { cut: 'heart', kicks: [74.15, 75.42], ty: .135 })), E(76.6, null, { cut: 'swipeR' }), E(81.45, null, { cut: 'rush' }), E(85.3, pin, { cut: 'swipeU' }), E(89.05, null, { cut: 'filmL' }), E(91.2, charge, { cut: 'drop' }),
  ext(keyboard(94.85, 97.25, { cut: 'msg', kicks: [95.05, 96.15] })), ext(open(97.25, 101.0, at(97.25).text, { cut: 'swipe', kicks: [97.45, 99.55], ty: .125 })), E(101.0, homeEnd, { cut: 'heart' }),
];
