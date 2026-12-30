// "Benzin", the mix (?cut=benzinmix): people and words in one world, black, white and red. Same sound and beats as ?cut=benzin.
import { part1 } from './bm-1.js'; import { part2 } from './bm-2.js'; import { part3 } from './bm-3.js'; import { part4 } from './bm-4.js'; import { studio, makeFrame } from './bt-fx.js'; import { BEAT, T0 } from './bt-kit.js';
export { BEAT, T0, makeFrame };
export const LINEAR = true, CAP = 1.9, FX = { studio }, BLOOM = { threshold: 1.02, strength: .5, radius: .6 };
export const list = [...part1, ...part2, ...part3, ...part4];
