// "Benzin" (?cut=benzin): a night trip through space, from the sleeping house to the petrol station between the stars and back. 136 BPM, 46.5 s.
import { tune } from './tox-kit.js'; import { VOICE } from './bz-voice.js';
import { part1 } from './bz-1.js'; import { part2 } from './bz-2.js'; import { part3 } from './bz-3.js'; import { part4 } from './bz-4.js';
export { FX } from './bz-fx.js';
export const BEAT = 60 / 136, T0 = .075, CINE = true, CARRY = 0;
tune(T0, VOICE, BEAT);
export const list = [...part1, ...part2, ...part3, ...part4];
list[0].first = true; list.at(-1).last = true;
