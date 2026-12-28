// "Pink night" (?cut=gib): 98 beats per minute, built for a one minute sound (60.46 s). A self-confident star, her poodle and the doorman who gets everything.
import { tune } from './tox-kit.js'; import { VOICE } from './gib-voice.js';
import { part1 } from './gib-1.js';
import { part2 } from './gib-2.js';
import { part3 } from './gib-3.js';
import { part4 } from './gib-4.js';
export { FX } from './gib-fx.js';
export const BEAT = 60 / 98, T0 = -.4751, CINE = true, CARRY = .42;
tune(T0, VOICE, BEAT);
export const list = [...part1, ...part2, ...part3, ...part4];
// how each scene opens; no entry = whip pan
const CUTS = { 1: 'flash', 3: 'heart', 5: 'stripes', 6: 'star', 7: 'dots', 9: 'curtain', 11: 'heart', 13: 'stripes', 14: 'flash', 15: 'star', 16: 'dots', 18: 'curtain', 20: 'heart', 22: 'dots', 24: 'stripes', 25: 'star', 27: 'heart' };
for (const [i, k] of Object.entries(CUTS)) { list[i].cut = k; list[i].whip = [0, 0]; list[i - 1].whipOut = [0, 0]; }
