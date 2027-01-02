// "Beautiful Girl" (?cut=dinner): a dinner for two. A penguin lifts the silver lid, and the table travels through a whole night.
import { part1 } from './dn-1.js'; import { part2 } from './dn-2.js'; import { part3 } from './dn-3.js'; import { part4 } from './dn-4.js'; import { Sun, lounge, makeFrame } from './dn-fx.js'; import { BEAT, T0 } from './dn-kit.js';
export { BEAT, T0, makeFrame };
export const LINEAR = true, FX = { studio: lounge }, PASS = Sun, BLOOM = { threshold: .98, strength: .45, radius: .6 };
export const list = [...part1, ...part2, ...part3, ...part4];
